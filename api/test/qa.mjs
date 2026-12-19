#!/usr/bin/env node
/**
 * 필수 QA 4항목 + 보안 점검 자동 테스트
 *
 *   로컬:  npm run dev  (다른 터미널)  →  npm run test:qa
 *   원격:  BASE=https://dend-xmas-api.socareerteam.workers.dev ADMIN_KEY=... npm run test:qa
 *          (⚠️ 원격 실행 시 resetGame 으로 제출·점수가 초기화됩니다. 행사 당일에는 실행 금지)
 *
 * 팀 토큰은 seed/team-urls.generated.txt 에서 읽습니다.
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const BASE = (process.env.BASE || 'http://localhost:8787').replace(/\/$/, '');
const ADMIN = process.env.ADMIN_KEY || 'local-admin-secret';
// 원격 QA 에서 PRESENTER_SECRET 을 안 쓰면 PRESENTER_KEY 를 빈 값으로 → 진행자 키 검사는 건너뜀
const PRESENTER = process.env.PRESENTER_KEY ?? 'local-presenter';
const HAS_PRESENTER = !!PRESENTER;
const RUNS = Number(process.env.RUNS || 15);

const here = dirname(fileURLToPath(import.meta.url));
const tokens = readFileSync(process.env.TOKENS_FILE || join(here, '..', 'seed', 'team-urls.generated.txt'), 'utf8')
  .trim().split('\n').map((l) => l.split('?t=')[1]);
if (tokens.length !== 6) throw new Error('team-urls.generated.txt 에 6팀 토큰이 필요합니다');

let pass = 0; let fail = 0;
const ok = (cond, msg) => { if (cond) { pass++; console.log(`  ✅ ${msg}`); } else { fail++; console.log(`  ❌ ${msg}`); } };

async function call(path, { method = 'GET', body, key, t } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (key) headers['X-Admin-Key'] = key;
  if (t) headers['X-Team-Token'] = t;
  const res = await fetch(BASE + path, { method, headers, body: body ? JSON.stringify(body) : undefined });
  let data = null;
  try { data = await res.json(); } catch { /* */ }
  return { status: res.status, data };
}
const control = (body, key = ADMIN) => call('/api/admin/control', { method: 'POST', body, key });
const reset = () => control({ action: 'resetGame', confirm: 'RESET' });

async function main() {
  console.log(`\nQA 대상: ${BASE}\n`);

  console.log('[0] 기본 · 보안');
  const h = await call('/api/health');
  ok(h.status === 200, '/api/health 200');
  ok(h.data?.notionBackup === false, 'NOTION_TOKEN 미설정 상태 (노션 백업 비활성)');
  ok((await call('/api/team/state?t=wrong-token-wrong-token')).status === 401, '잘못된 팀 토큰 → 401');
  ok((await call('/api/admin/score')).status === 401, '운영진 키 없이 /admin API → 401');
  if (HAS_PRESENTER) {
    ok((await call('/api/admin/answers', { key: PRESENTER })).status === 403, '진행자 키로 정답지 조회 → 403');
    ok((await control({ action: 'resetGame', confirm: 'RESET' }, PRESENTER)).status === 403, '진행자 키로 초기화 → 403');
  }
  await reset();
  const st = await call('/api/team/state', { t: tokens[0] });
  ok(st.status === 200 && !JSON.stringify(st.data).includes('정답1'), '팀 상태 응답에 정답 문자열 없음');

  console.log(`\n[QA ①] 6팀 동시 제출 원자적 순위 — 오로라·은신처 각 ${RUNS}회 반복 (팀당 동시 3중 제출 포함)`);
  let dupFree = true; let rankOk = true;
  for (let run = 0; run < RUNS; run++) {
    await reset();
    await control({ action: 'setRound', round: 'aurora' });
    const reqs = [];
    for (const t of tokens) for (let k = 0; k < 3; k++) reqs.push(call('/api/submit/aurora', { method: 'POST', t, body: { answer: k === 1 ? '오로라 정답' : '오로라정답' } }));
    await Promise.all(reqs);
    const log = (await call('/api/admin/score', { key: ADMIN })).data.log.filter((r) => r.round === 'aurora' && r.is_correct);
    const ranks = log.map((r) => r.rank).sort((a, b) => a - b);
    if (log.length !== 6) dupFree = false;
    if (ranks.join() !== '1,2,3,4,5,6') rankOk = false;
  }
  ok(dupFree, '오로라: 팀당 정답 1건 (중복 0건)');
  ok(rankOk, '오로라: 등수 1~6 정확히 1번씩');

  let hDup = true; let hRank = true; let gateOk = true;
  for (let run = 0; run < RUNS; run++) {
    await reset();
    await control({ action: 'setRound', round: 'santa' });
    if (run === 0) {
      const early = await call('/api/submit/hideout', { method: 'POST', t: tokens[0], body: { note: 'x' } });
      gateOk = early.status === 403;
    }
    await Promise.all(tokens.map((t) => call('/api/submit/santa', { method: 'POST', t, body: { answer: '산타 정답' } })));
    await Promise.all(tokens.flatMap((t, i) => [0, 1].map(() =>
      call('/api/submit/hideout', { method: 'POST', t, body: { note: `${i + 1}팀 한마디` } }))));
    const lineup = (await call('/api/hideout/lineup')).data.arrivals;
    if (lineup.length !== 6) hDup = false;
    if (lineup.map((a) => a.rank).join() !== '1,2,3,4,5,6') hRank = false;
  }
  ok(gateOk, '은신처: 3R 정답 전 제출 → 403 (서버 재검증)');
  ok(hDup, '은신처: 팀당 도착 1건 (중복 0건)');
  ok(hRank, '은신처: 최종 등수 1~6 정확히 1번씩');

  console.log('\n[QA ②] 순록 문항 마감 후 추가 제출 403');
  await reset();
  await control({ action: 'openQuestion', item_key: 'q1' });
  const before = await call('/api/submit/reindeer', { method: 'POST', t: tokens[0], body: { item_key: 'q1', answer: '정답1' } });
  ok(before.status === 200 && before.data.correct === undefined, '마감 전 제출 200 (정오 비공개)');
  // 마감 요청과 동시에 6팀이 연속 제출 → 마감 시각 이후 저장된 답안이 0건이어야 함
  let stop = false;
  const flood = tokens.map(async (t) => {
    const out = [];
    while (!stop) {
      const r = await call('/api/submit/reindeer', { method: 'POST', t, body: { item_key: 'q1', answer: '정답1' } });
      out.push({ status: r.status, at: r.data?.at });
    }
    return out;
  });
  await new Promise((r) => setTimeout(r, 150));
  const lock = await control({ action: 'lockQuestion', item_key: 'q1' });
  const lockedAt = lock.data.state.updatedAt;
  const t0 = Date.now();
  const after = await call('/api/submit/reindeer', { method: 'POST', t: tokens[1], body: { item_key: 'q1', answer: '정답1' } });
  const dt = Date.now() - t0;
  await new Promise((r) => setTimeout(r, 300));
  stop = true;
  const results = (await Promise.all(flood)).flat();
  const acceptedAfterLock = results.filter((r) => r.status === 200 && r.at && r.at > lockedAt).length;
  ok(lock.data.reveal === '정답1', '마감 응답에 진행자용 정답 공개 값 포함');
  ok(Array.isArray(lock.data.submissions) && lock.data.submissions.length === 6 &&
     lock.data.submissions.every((x) => 'answer' in x && 'correct' in x && x.name && x.color), '마감 응답에 6팀 전체 답안 배열 (큰 화면 동시 공개용)');
  ok(after.status === 403 && after.data.error === 'LOCKED', `마감 직후 제출 403 LOCKED (응답 ${dt}ms)`);
  ok(acceptedAfterLock === 0, `마감 경합 중 ${results.length}건 제출 → 마감 이후 저장 0건`);
  const st2 = await call('/api/team/state', { t: tokens[0] });
  ok(st2.data.reindeer.find((q) => q.key === 'q1')?.correct === true, '마감 후 팀 화면에 정오 공개');
  ok((await call('/api/submit/reindeer', { method: 'POST', t: tokens[0], body: { item_key: 'q2', answer: 'x' } })).status === 403, '열리지 않은 문항 제출 → 403');

  console.log('\n[QA ③] 썰매 출발 트리거 → 스냅샷 version 상승 (tv·embed 공통 소스)');
  await control({ action: 'setRound', round: 'aurora' });
  await call('/api/submit/aurora', { method: 'POST', t: tokens[2], body: { answer: '오로라정답' } });
  await call('/api/admin/score', { method: 'POST', key: ADMIN, body: { team_ids: [1, 2, 3, 4, 5, 6], delta: 10, category: 'icebreaking', reason: '아이스브레이킹' } });
  const s0 = (await call('/api/sleigh/snapshot')).data;
  const trig = await control({ action: 'triggerSleigh', roundLabel: '2R 오로라 언덕 종료' }, HAS_PRESENTER ? PRESENTER : ADMIN);
  ok(trig.status === 200, HAS_PRESENTER ? '진행자 키로 triggerSleigh 허용' : 'triggerSleigh 허용');
  const [tv, embed] = await Promise.all([call('/api/sleigh/snapshot?mode=tv'), call('/api/sleigh/snapshot?mode=embed')]);
  ok(tv.data.version === s0.version + 1 && embed.data.version === tv.data.version, `version ${s0.version} → ${tv.data.version} (두 화면 동일)`);
  const t3 = tv.data.teams.find((x) => x.id === 3);
  // 기대 점수는 서버 집계(1R 마감 경합 결과는 네트워크 지연에 따라 달라질 수 있음)와 비교
  const board = (await call('/api/admin/score', { key: ADMIN })).data.scores;
  const b3 = board.find((x) => x.id === 3);
  const sumOk = tv.data.teams.every((t) => t.score === board.find((x) => x.id === t.id).total);
  ok(sumOk, '스냅샷 점수 = 서버 집계 총점 (6팀 모두)');
  ok(b3.byRound.aurora === 40 && b3.adjustments === 10 && t3.score === b3.byRound.reindeer + 50 && t3.rank === 1,
    `3팀 = 1R ${b3.byRound.reindeer} + 2R 1등 40 + 아이스 10 = ${t3.score}, 1위`);
  const trig2 = await control({ action: 'triggerSleigh', roundLabel: '다음' });
  ok(trig2.data.snapshot.teams.find((x) => x.id === 3).prev === t3.score, '다음 트리거 시 prev = 직전 score');

  console.log('\n[추가] 운영 기능');
  const sc = (await call('/api/admin/score', { key: ADMIN })).data;
  ok(sc.state.scoring.reindeerDefault === 2 && sc.state.scoring.reindeerPoints?.q11 === 5 && sc.state.scoring.aurora.join() === '40,35,30,25,20,15' && sc.state.scoring.hideout[0] === 100, '확정 점수표 적용 (1R 문항당 2 · Q11 5 · 2R 40~15 · 은신처 100~50)');
  ok(sc.state.poll.team === 2000 && sc.state.poll.sleigh === 2000 && sc.state.poll.lineup === 2000, '조회 주기 2초');
  const rb = sc.reindeerBoard;
  ok(rb && rb.totalQuestions === 11 && rb.maxPoints === 25 && rb.questions.find((q) => q.key === 'q11').points === 5 && rb.questions.find((q) => q.key === 'q3').points === 2,
    '1R 문항 점수: Q1~Q10 2점 · Q11 5점 · 만점 25');
  ok(rb.rows.map((r) => r.rank).join() === '1,2,3,4,5,6', '1R 집계판: 공동 순위 없이 1~6위 (참고용)');
  console.log('\n[추가] 3R 산타 마을 단일 정답');
  await reset();
  await control({ action: 'setRound', round: 'santa' });
  const sw = await call('/api/submit/santa', { method: 'POST', t: tokens[0], body: { answer: '틀린답' } });
  ok(sw.status === 200 && sw.data.correct === false, '3R 오답 → correct:false (재제출 가능)');
  const sstate0 = (await call('/api/team/state', { t: tokens[0] })).data.santa;
  ok(sstate0.solved === false && sstate0.unlockHideout === false && sstate0.attempts === 1, '3R 오답 후 은신처 잠김 유지');
  const sc1 = await call('/api/submit/santa', { method: 'POST', t: tokens[0], body: { answer: '산타정답' } });
  ok(sc1.data.correct === true && sc1.data.unlockHideout === true, '3R 정답 → 은신처 해금');
  const sstate1 = (await call('/api/team/state', { t: tokens[0] })).data.santa;
  ok(sstate1.solved === true && !JSON.stringify(sstate1).includes('산타정답'), '3R 상태: 해금됨 · 정답 문자열 노출 없음');
  ok((await call('/api/submit/hideout', { method: 'POST', t: tokens[0], body: { note: '도착' } })).data.rank === 1, '3R 정답 팀 → 은신처 제출 1등');
  ok((await call('/api/submit/hideout', { method: 'POST', t: tokens[1], body: { note: 'x' } })).status === 403, '3R 미해결 팀 → 은신처 403');

  console.log('\n[추가] 마감 & 정답 공개 (2R·3R) · 타이머 종료');
  await reset();
  await control({ action: 'setRound', round: 'aurora' });
  ok((await call('/api/team/state', { t: tokens[0] })).data.aurora.answer === null, '2R 마감 전: 팀 화면 정답 비공개');
  await call('/api/submit/aurora', { method: 'POST', t: tokens[0], body: { answer: '오로라정답' } });
  const lr = await control({ action: 'lockAndReveal' });
  ok(lr.status === 200 && lr.data.reveal === '오로라정답' && lr.data.submissions.length === 6 && lr.data.correctTeams.length === 1, '2R lockAndReveal → 정답·6팀 결과 반환');
  ok((await call('/api/team/state', { t: tokens[1] })).data.aurora.answer === '오로라정답', '2R 마감 후: 모든 팀 화면에 정답 공개');
  await control({ action: 'setRound', round: 'santa' });
  ok((await call('/api/team/state', { t: tokens[0] })).data.santa.answer === null, '3R 마감 전: 정답 비공개');
  await control({ action: 'setDeadline', deadlineAt: new Date(Date.now() - 1000).toISOString() });
  const stTU = (await call('/api/team/state', { t: tokens[0] })).data.state;
  ok(stTU.timeUp === true, '타이머 종료 → state.timeUp');
  const tuQ = await call('/api/submit/santa', { method: 'POST', t: tokens[0], body: { answer: '산타정답' } });
  ok(tuQ.status === 403 && tuQ.data.error === 'TIME_UP', '타이머 종료 후 3R 제출 → 403 TIME_UP');
  ok((await call('/api/submit/hideout', { method: 'POST', t: tokens[0], body: { note: 'x' } })).status === 403, '타이머 종료 후 은신처 제출 → 403');
  const lr3 = await control({ action: 'lockAndReveal', round: 'santa' });
  ok(lr3.data.reveal === '산타정답' && (await call('/api/team/state', { t: tokens[2] })).data.santa.answer === '산타정답', '3R lockAndReveal → 팀 화면에 정답 공개');
  await control({ action: 'setRound', round: 'reindeer' });
  ok((await control({ action: 'getState' })).data.state.deadlineAt === null, '라운드 전환 시 타이머 자동 해제');
  await control({ action: 'openQuestion', item_key: 'q1' });
  const r1L = await control({ action: 'lockAndReveal' });
  ok(r1L.data.item_key === 'q1' && r1L.data.reveal === '정답1', '1R lockAndReveal → 현재 문항 마감·정답 반환');
  ok((await call('/api/team/state', { t: tokens[0] })).data.reindeer.find((q) => q.key === 'q1').answer === '정답1', '1R 마감 후: 팀 화면에 정답 공개');

  console.log('\n[추가] 카운트다운 초 단위');
  const tDl = Date.now();
  const dlr = await control({ action: 'setDeadline', seconds: 90 });
  const diff = (Date.parse(dlr.data.state.deadlineAt) - tDl) / 1000;
  ok(diff > 88 && diff < 93, `setDeadline seconds:90 → 1분 30초 후 마감 (${diff.toFixed(1)}초)`);
  await control({ action: 'setDeadline', deadlineAt: null });

  console.log('\n[추가] 1R 같은 정답 수 → 먼저 제출한 팀 우선');
  await reset();
  await control({ action: 'openQuestion', item_key: 'q1' });
  for (const i of [4, 1, 3]) { // 5팀 → 2팀 → 4팀 순서로 정답 제출
    await call('/api/submit/reindeer', { method: 'POST', t: tokens[i], body: { item_key: 'q1', answer: '정답1' } });
    await new Promise((r) => setTimeout(r, 400));
  }
  await call('/api/submit/reindeer', { method: 'POST', t: tokens[0], body: { item_key: 'q1', answer: '오답' } });
  await control({ action: 'lockQuestion', item_key: 'q1' });
  const tb = (await call('/api/admin/score', { key: ADMIN })).data.reindeerBoard.rows;
  ok(tb.slice(0, 3).map((r) => r.team_id).join() === '5,2,4', `같은 점수 → 먼저 제출한 팀이 앞 순위 (${tb.slice(0, 3).map((r) => r.name).join(' > ')})`);
  // Q11 = 5점
  await control({ action: 'openQuestion', item_key: 'q11' });
  await call('/api/submit/reindeer', { method: 'POST', t: tokens[5], body: { item_key: 'q11', answer: '정답11' } });
  await control({ action: 'lockQuestion', item_key: 'q11' });
  const pts = (await call('/api/admin/score', { key: ADMIN })).data.scores;
  ok(pts.find((t) => t.id === 5).byRound.reindeer === 2 && pts.find((t) => t.id === 6).byRound.reindeer === 5 && pts.find((t) => t.id === 1).byRound.reindeer === 0,
    '1R 점수 자동 누적: Q1 정답 2점 · Q11 정답 5점 · 오답 0점');
  ok((await control({ action: 'setReindeerScores' })).status === 400, '1R 별도 점수 부여 기능 삭제됨');

  console.log('\n[QA ④] NOTION_TOKEN 미설정 상태에서 전체 흐름 무중단');
  ok(fail === 0, '위 모든 흐름이 노션 없이 성공');

  await reset();
  if (process.env.TEST_REVOKE === '1') {
    const rv = await control({ action: 'revokeAllTokens', confirm: 'REVOKE' });
    ok(rv.status === 200, '모든 팀 링크 무효화');
    ok((await call('/api/team/state', { t: tokens[0] })).status === 401, '무효화 후 기존 링크 → 401');
    const rot = await control({ action: 'rotateToken', team_id: 1 });
    ok(rot.status === 200 && (await call('/api/team/state', { t: rot.data.token })).status === 200, '재발급 링크로 다시 접속');
  }
  console.log(`\n결과: ${pass} 통과 / ${fail} 실패\n`);
  process.exit(fail ? 1 : 0);
}

main().catch((e) => { console.error(e); process.exit(1); });
