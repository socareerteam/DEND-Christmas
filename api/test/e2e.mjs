#!/usr/bin/env node
/**
 * 실서버 화면 E2E QC — 운영 콘솔 조작 → 팀 화면·썰매·라인업·은신처가 실제로 바뀌는지 브라우저로 확인
 *   APP=https://dend-xmas-app.pages.dev BASE=https://dend-xmas-api.socareerteam.workers.dev ADMIN_KEY=... node test/e2e.mjs
 * 팀 토큰은 seed/team-urls.generated.txt (임시 QC 토큰), 정답은 seed/answers.sample.sql 기준.
 * 스크린샷: qc-shots/*.png
 */
import { chromium } from 'playwright';
import { readFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const APP = (process.env.APP || 'https://dend-xmas-app.pages.dev').replace(/\/$/, '');
const BASE = (process.env.BASE || 'https://dend-xmas-api.socareerteam.workers.dev').replace(/\/$/, '');
const ADMIN = process.env.ADMIN_KEY;
if (!ADMIN) { console.error('ADMIN_KEY 필요'); process.exit(1); }
const here = dirname(fileURLToPath(import.meta.url));
const tokens = readFileSync(join(here, '..', 'seed', 'team-urls.generated.txt'), 'utf8').trim().split('\n').map((l) => l.split('?t=')[1]);
const SHOTS = join(here, '..', 'qc-shots');
mkdirSync(SHOTS, { recursive: true });

let pass = 0; let fail = 0; const failures = [];
const ok = (c, m) => { if (c) { pass++; console.log(`  ✅ ${m}`); } else { fail++; failures.push(m); console.log(`  ❌ ${m}`); } };
const step = (t) => console.log(`\n[${t}]`);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function api(path, { method = 'GET', body, key, t, origin } = {}) {
  const h = { 'Content-Type': 'application/json' };
  if (key) h['X-Admin-Key'] = key;
  if (t) h['X-Team-Token'] = t;
  if (origin) h.Origin = origin;
  const r = await fetch(BASE + path, { method, headers: h, body: body ? JSON.stringify(body) : undefined });
  let data = null; try { data = await r.json(); } catch { /* */ }
  return { status: r.status, data, headers: r.headers };
}
const control = (body) => api('/api/admin/control', { method: 'POST', key: ADMIN, body });

/** 조건이 참이 될 때까지 기다림 (폴링 화면용) */
async function waitText(page, selector, text, timeout = 20000) {
  try {
    await page.locator(selector).filter({ hasText: text }).first().waitFor({ state: 'visible', timeout });
    return true;
  } catch { return false; }
}

const consoleErrors = {};
function watch(page, name) {
  consoleErrors[name] = [];
  page.on('pageerror', (e) => consoleErrors[name].push(String(e.message || e)));
  page.on('console', (m) => { if (m.type() === 'error' && !/favicon|Failed to load resource/.test(m.text())) consoleErrors[name].push(m.text()); });
  page.on('dialog', (d) => d.accept(d.type() === 'prompt' ? 'RESET' : undefined));
}

async function main() {
  console.log(`E2E 대상: ${APP} (API ${BASE})`);
  const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH, args: ['--no-sandbox'] } : {});
  const desk = await browser.newContext({ viewport: { width: 1280, height: 900 }, locale: 'ko-KR' });
  const phone = await browser.newContext({ viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true, locale: 'ko-KR' });
  const phone2 = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, locale: 'ko-KR' });

  step('0. 준비 · 보안 헤더 · CORS');
  await control({ action: 'resetGame', confirm: 'RESET' });
  const adminHead = await fetch(`${APP}/admin`);
  ok((adminHead.headers.get('content-security-policy') || '').includes("frame-ancestors 'self'") &&
     !(adminHead.headers.get('content-security-policy') || '').includes('frame-ancestors *'), '/admin: 다른 사이트 iframe 차단 헤더');
  const teamHead = await fetch(`${APP}/team`);
  ok((teamHead.headers.get('x-robots-tag') || '').includes('noindex'), '/team: 검색 노출 차단(noindex)');
  ok((teamHead.headers.get('content-security-policy') || '').includes('frame-ancestors *'), '/team: 노션 임베드 허용 헤더');
  const cfg = await (await fetch(`${APP}/config.js`)).text();
  ok(cfg.includes(BASE) && !/secret|ADMIN/i.test(cfg.replace(/XMAS_CONFIG/g, '')), 'config.js: API 주소만 있고 운영진 키 없음');
  const corsOk = await api('/api/hideout/lineup', { origin: APP });
  ok(corsOk.headers.get('access-control-allow-origin') === APP, `CORS: ${APP} 허용`);
  const corsBad = await api('/api/hideout/lineup', { origin: 'https://evil.example' });
  ok(!corsBad.headers.get('access-control-allow-origin'), 'CORS: 모르는 사이트는 허용 안 함');
  const bigAns = await api('/api/submit/aurora', { method: 'POST', t: tokens[0], body: { answer: 'x'.repeat(5000) } });
  ok(bigAns.status === 403, '라운드 안 열린 상태 제출 → 403 (긴 입력도 안전 처리)');

  step('1. 운영 콘솔 로그인');
  const admin = await desk.newPage(); watch(admin, 'admin');
  await admin.goto(`${APP}/admin`);
  await admin.fill('#keyInput', 'wrong-key');
  await admin.click('#loginBtn');
  ok(await waitText(admin, '#loginErr', '올바르지', 8000), '틀린 키 → 로그인 거부');
  await admin.fill('#keyInput', ADMIN);
  await admin.click('#loginBtn');
  ok(await waitText(admin, '.head h1', '백스테이지 콘솔', 10000), '운영진 키로 로그인');
  await admin.waitForTimeout(1500);
  await admin.screenshot({ path: `${SHOTS}/01-admin.png`, fullPage: true });

  step('2. 팀 화면 대기 상태 (모바일 375px · 390px)');
  const t1 = await phone.newPage(); watch(t1, 'team1');
  const t1b = await phone2.newPage(); watch(t1b, 'team1-second-member');
  const t2 = await desk.newPage(); watch(t2, 'team2');
  await Promise.all([t1.goto(`${APP}/team?t=${tokens[0]}`), t1b.goto(`${APP}/team?t=${tokens[0]}`), t2.goto(`${APP}/team?t=${tokens[1]}`)]);
  ok(await waitText(t1, '#v-lobby', '곧 게임이 시작됩니다'), '팀1 대기 화면');
  const t2name = (await api('/api/team/state', { t: tokens[1] })).data.team.name;
  ok(await waitText(t2, '#teamName', t2name), `팀2 화면에 자기 팀 이름 (${t2name})`);
  const overflow = await t1.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  ok(overflow <= 1, `모바일 375px 가로 넘침 없음 (${overflow}px)`);
  const badPage = await desk.newPage(); watch(badPage, 'bad-token');
  await badPage.goto(`${APP}/team?t=not-a-real-token-123456`);
  ok(await waitText(badPage, '#v-error', '팀 링크를 확인'), '잘못된 팀 링크 → 안내 화면');
  await badPage.close();
  await t1.screenshot({ path: `${SHOTS}/02-team-lobby-mobile.png`, fullPage: true });

  step('3. 1R 순록 — 문항 열기 · 제출 · 마감 · 정답 공개');
  await admin.click('#roundBtns [data-round="reindeer"]');
  await admin.selectOption('#qSel', 'q1');
  await admin.click('#openQ');
  ok(await waitText(t1, '#r-q', 'Q1'), '팀 화면이 1R 문항 Q1으로 자동 전환');
  await t1.fill('#r-input', '정 답 1');
  await t1.click('#r-btn');
  ok(await waitText(t1, '#r-fb', '제출됨'), '1R 제출 → "제출됨" 표시 (정오 비공개)');
  const midState = await api('/api/team/state', { t: tokens[0] });
  ok(midState.data.reindeer.find((q) => q.key === 'q1').correct === null, '마감 전 API에도 정오 없음');
  await t1.fill('#r-input', '정답1');
  await t1.click('#r-btn');
  await sleep(800);
  await t1.screenshot({ path: `${SHOTS}/03-team-1r-submitted.png`, fullPage: true });
  await admin.click('#lockQ');
  ok(await waitText(admin, '#revealBox', '정답1', 8000), '마감 → 운영 콘솔에 정답·정답 팀 공개');
  ok(await waitText(admin, '#revealBox', '미제출', 3000), '마감 → 6팀 답안(미제출 포함) 함께 표시');
  await admin.click('.tab[data-tab="r1"]');
  ok(await waitText(admin, '#r1Matrix', '1/11', 8000), '1R 보드: 팀×문항 정오표와 정답 수 표시');
  ok(await admin.locator('#r1Matrix tr').nth(1).locator('td').nth(1).innerText().then((t) => t.includes('1팀')), '1R 보드: 점수 높은 1팀이 1위');
  ok(await waitText(admin, '#r1Matrix', '2 / 25', 5000), '1R 보드: 1팀 1R 점수 2 / 25 자동 누적');
  ok(await admin.locator('#r1Apply').count() === 0, '1R 별도 점수 부여 버튼 없음');
  await admin.screenshot({ path: `${SHOTS}/04b-admin-r1-board.png`, fullPage: true });
  await admin.click('.tab[data-tab="play"]');
  ok(await waitText(t1, '#r-fb', '🎉'), '팀1 화면: 🎉 정답 표시');
  ok(await waitText(t2, '#r-fb', '정답: 정답1'), '1R 마감 & 정답 공개 → 팀 화면에 정답 표시');
  ok(await waitText(t2, '#r-fb', '제출하지 않았습니다'), '팀2 화면: 미제출 · 마감됨');
  ok(await t1.locator('#r-input').isDisabled(), '마감 후 입력창 잠김');
  const lateApi = await api('/api/submit/reindeer', { method: 'POST', t: tokens[1], body: { item_key: 'q1', answer: '정답1' } });
  ok(lateApi.status === 403, '마감 후 API 직접 제출 → 403');
  await t1.screenshot({ path: `${SHOTS}/04-team-1r-locked.png`, fullPage: true });

  step('4. 2R 오로라 — 오답 재제출 · 선착순');
  await admin.click('#roundBtns [data-round="aurora"]');
  ok(await t1.locator('#a-input').waitFor({ state: 'visible', timeout: 20000 }).then(() => true, () => false), '팀 화면 2R 추리 입력으로 자동 전환');
  await t1.fill('#a-input', '틀린답');
  await t1.click('#a-btn');
  ok(await waitText(t1, '#a-fb', '재분석'), '오답 → "재분석 필요" 즉시 표시');
  await t1.fill('#a-input', '오로라 정답');
  await t1.click('#a-btn');
  ok(await waitText(t1, '#a-fb', '1등'), '정답 → "임무 성공! (1등)"');
  await t2.locator('#a-input').waitFor({ state: 'visible', timeout: 20000 });
  await t2.fill('#a-input', 'ORORA정답'.replace('ORORA', '오로라'));
  await t2.click('#a-btn');
  ok(await waitText(t2, '#a-fb', '2등'), '팀2 → 2등');
  await t1.screenshot({ path: `${SHOTS}/05-team-2r.png`, fullPage: true });
  await admin.click('#lockQ');
  await admin.click('#askYes');
  ok(await waitText(admin, '#revealBox', '오로라', 8000), '2R 마감 & 정답 공개 → 운영 콘솔에 정답·6팀 결과');
  ok(await waitText(t1, '#a-fb', '정답: 오로라정답', 15000), '2R 마감 & 정답 공개 → 팀 화면에 정답 표시');
  const late2 = await api('/api/submit/aurora', { method: 'POST', t: tokens[2], body: { answer: '오로라정답' } });
  ok(late2.status === 403, '2R 마감 후 제출 → 403');

  step('5. 3R 산타 — 단일 정답 · 오답 표기 · 정답 시 은신처 이동');
  await admin.click('#roundBtns [data-round="santa"]');
  ok(await t1.locator('#s-input').waitFor({ state: 'visible', timeout: 20000 }).then(() => true, () => false), '팀 화면 3R 정답 입력란(1개)으로 자동 전환');
  ok(await t1.locator('#house-h1').count() === 0, '5개 집 입력란 없음');
  const early = await api('/api/submit/hideout', { method: 'POST', t: tokens[0], body: { note: '반칙' } });
  ok(early.status === 403, '3R 정답 전 은신처 API 직접 제출 → 403');
  await t1.fill('#s-input', '틀린답');
  await t1.click('#s-btn');
  ok(await waitText(t1, '#s-fb', '오답'), '오답 → "❌ 오답" 즉시 표시');
  ok(await t1.locator('#s-hideout').isHidden(), '오답 상태에서는 은신처 버튼 숨김');
  await t1.screenshot({ path: `${SHOTS}/06a-team-3r-wrong.png`, fullPage: true });
  step('6. 최종 은신처 → 라인업');
  const lineup = await desk.newPage(); watch(lineup, 'lineup');
  await lineup.setViewportSize({ width: 1600, height: 900 });
  await lineup.goto(`${APP}/lineup`);
  await admin.fill('#minInput', '1'); await admin.fill('#secInput', '30');
  await admin.click('#setDl');
  let dl = null;
  for (let i = 0; i < 20 && !dl; i++) { await sleep(300); dl = (await control({ action: 'getState' })).data.state.deadlineAt; }
  ok(!!dl, '운영 콘솔 카운트다운 시작 → 서버 반영');
  { const left = (Date.parse(dl) - Date.now()) / 1000; ok(left > 80 && left <= 90, `카운트다운 1분 30초 입력 → 남은 ${left.toFixed(0)}초`); }
  await t1.fill('#s-input', '산타 정답');
  let popup = false;
  t1.context().once('page', () => { popup = true; });
  await t1.click('#s-btn');
  const moved = await t1.waitForURL(/\/hideout\?t=/, { timeout: 10000 }).then(() => true, () => false);
  ok(moved, '정답 → 같은 창에서 은신처 페이지로 이동');
  ok(!popup, '새 탭은 열리지 않음');
  const hp = t1;
  ok(await waitText(t1b, '#s-fb', '은신처가 열렸습니다', 15000) && await t1b.locator('#s-hideout').isVisible(), '같은 팀 다른 팀원 화면: 은신처 버튼 표시');
  ok(await t1b.locator('#s-hideout').getAttribute('target') === null, '은신처 버튼: 같은 창 열기 (target 없음)');
  await t1b.screenshot({ path: `${SHOTS}/06-team-3r-done.png`, fullPage: true });
  ok(await waitText(hp, '#okLine', '정답 확인', 10000), '은신처 진입 → 3R 정답 자동 확인');
  ok(await waitText(hp, '.final-notice', '선착순 라인업에 등록', 5000), '은신처: "최종 제출하기 버튼을 클릭해야 라인업 등록" 안내 표시');
  await hp.fill('#note', 'QC 한마디 테스트');
  await hp.click('#submitBtn');
  ok(await waitText(hp, '#doneTitle', '1등', 10000), '은신처 제출 → "전체 1등으로 도착"');
  await hp.screenshot({ path: `${SHOTS}/07-hideout-done.png`, fullPage: true });
  ok(await waitText(lineup, '#rows', 'QC 한마디 테스트', 15000), '라인업 보드에 1등·한마디 실시간 반영');
  ok(await lineup.locator('#timer:not(.hidden)').waitFor({ state: 'visible', timeout: 10000 }).then(() => true, () => false), '라인업 카운트다운 표시');
  // 타이머 종료 = 마감과 동일
  await control({ action: 'setDeadline', deadlineAt: new Date(Date.now() - 1000).toISOString() });
  await sleep(2500);
  ok(await waitText(t2, '#s-fb', '시간 종료', 15000) && await t2.locator('#s-input').isDisabled(), '타이머 종료 → 팀 화면 입력 잠김 · "시간 종료"');
  const tu = await api('/api/submit/santa', { method: 'POST', t: tokens[1], body: { answer: '산타정답' } });
  ok(tu.status === 403 && tu.data.error === 'TIME_UP', '타이머 종료 후 제출 → 403 TIME_UP');
  await admin.click('#lockQ');
  await admin.click('#askYes');
  ok(await waitText(t2, '#s-fb', '정답: 산타정답', 15000), '3R 마감 & 정답 공개 → 팀 화면에 정답 표시');
  await t2.screenshot({ path: `${SHOTS}/06b-team-3r-reveal.png`, fullPage: true });
  await control({ action: 'setDeadline', deadlineAt: null });
  await lineup.screenshot({ path: `${SHOTS}/08-lineup.png` });

  step('7. 점수 · 아이스브레이킹 · 썰매 출발 (tv·embed 동시)');
  await admin.click('[data-ice="1"]');
  await sleep(1500);
  const tv = await desk.newPage(); watch(tv, 'sleigh-tv');
  await tv.setViewportSize({ width: 1600, height: 900 });
  const emb = await phone2.newPage(); watch(emb, 'sleigh-embed');
  await Promise.all([tv.goto(`${APP}/sleigh?mode=tv`), emb.goto(`${APP}/sleigh?mode=embed`)]);
  await sleep(3500);
  const board = (await api('/api/admin/score', { key: ADMIN })).data.scores;
  const s1 = board.find((s) => s.id === 1);
  ok(s1.byRound.reindeer === 2 && s1.byRound.aurora === 40 && s1.byRound.hideout === 100 && s1.adjustments === 10,
    `1팀 점수 집계: 1R ${s1.byRound.reindeer} + 2R ${s1.byRound.aurora} + 은신처 ${s1.byRound.hideout} + 아이스 ${s1.adjustments} = ${s1.total}`);
  await admin.fill('#roundLabel', 'QC 라운드 종료');
  const t0 = Date.now();
  await admin.click('#trigger');
  const tvMoved = await waitText(tv, '#label', 'QC 라운드 종료', 15000);
  const tvAt = Date.now() - t0;
  const embMoved = await waitText(emb, '#label', 'QC 라운드 종료', 20000);
  const embAt = Date.now() - t0;
  ok(tvMoved, `TV 화면 썰매 출발 (${(tvAt / 1000).toFixed(1)}초 후)`);
  ok(embMoved, `노션 임베드 화면 썰매 출발 (${(embAt / 1000).toFixed(1)}초 후)`);
  await sleep(5000);
  ok(await waitText(tv, '#chips', String(s1.total), 5000), `썰매 점수 칩 = 서버 총점 ${s1.total}`);
  ok(await tv.evaluate(() => [...document.querySelectorAll('.avatar img')].some((i) => i.src.includes('default-rudolph') && i.naturalWidth > 0)), '아바타 미등록 → 기본 루돌프 SVG 표시');
  await tv.screenshot({ path: `${SHOTS}/09-sleigh-tv.png` });
  await emb.screenshot({ path: `${SHOTS}/10-sleigh-embed-mobile.png` });

  step('8. 운영 콘솔 기능');
  await admin.click('#emBtn');
  ok(await admin.locator('#emergency').isVisible(), '비상 점수표 열림');
  await admin.screenshot({ path: `${SHOTS}/11-admin-emergency.png` });
  await admin.click('#emClose');
  await admin.click('.tab[data-tab="answers"]');
  ok(await waitText(admin, '#ansTable', '산타정답', 10000), '정답지 탭: 정답 목록 조회');
  await admin.click('.tab[data-tab="teams"]');
  ok(await admin.locator('#teamTable tr[data-id="6"]').isVisible(), '팀·아바타 탭: 6팀 표시');
  await admin.fill('#teamTable tr[data-id="2"] [data-f="name"]', 'QC루돌프팀');
  await admin.click('#saveTeams');
  await sleep(1500);
  await admin.click('.tab[data-tab="play"]');
  ok(await waitText(admin, '#adjTeam', 'QC루돌프팀', 6000), '팀 이름 변경 → 보정 드롭다운에 즉시 반영');
  await admin.click('.tab[data-tab="settings"]');
  ok((await admin.inputValue('#scA')).startsWith('40'), '점수 설정 탭: 현재 점수 규칙 표시');
  await admin.click('.tab[data-tab="play"]');
  ok(await waitText(admin, '#subLog', 'QC 한마디 테스트', 8000), '실시간 제출 로그에 은신처 도착 표시');
  await admin.screenshot({ path: `${SHOTS}/12-admin-after.png`, fullPage: true });

  step('9. 리허설 모니터 · 발표 예제 · 종료 처리');
  const mon = await desk.newPage(); watch(mon, 'monitor');
  await mon.setViewportSize({ width: 1400, height: 900 });
  await mon.goto(`${APP}/monitor?t=${tokens[1]}`);
  await sleep(4000);
  ok(mon.frames().length >= 3, '모니터: 팀 화면 + 운영 콘솔 두 칸 로드');
  await mon.screenshot({ path: `${SHOTS}/13-monitor.png` });
  const deck = await desk.newPage(); watch(deck, 'deck-example');
  await deck.goto(`${APP}/deck-example`);
  await deck.fill('#keyInput', ADMIN);
  await deck.click('#keyBtn');
  await deck.click('button[data-xmas="openRound"][data-arg="reindeer"]');
  await sleep(1500);
  ok((await api('/api/admin/control', { method: 'POST', key: ADMIN, body: { action: 'getState' } })).data.state.activeRound === 'reindeer', '발표 예제 버튼(SDK) → 라운드 전환 동작');
  // 발표 예제: 문항 열기 → 마감 시 6팀 답안 카드 동시 표시
  await deck.click('button[data-xmas="openQuestion"][data-arg="q3"]');
  await sleep(1200);
  await deck.click('button[data-xmas="lockAndReveal"][data-arg="q3"]');
  ok(await deck.locator('#board-q3 > div > div').count().then(async () => { await sleep(1500); return (await deck.locator('#board-q3 > div > div').count()) === 6; }), '발표 예제: 마감 → 6팀 답안 카드 표시');
  ok(await waitText(deck, '#board-q3', '미제출', 3000), '발표 예제: 미제출 팀 — 표시');
  await deck.screenshot({ path: `${SHOTS}/14-deck-board.png` });
  // 게임 종료: 브라우저 팝업 대신 인페이지 확인창
  await admin.click('#roundBtns [data-round="ended"]');
  ok(await admin.locator('#askBox.show').waitFor({ timeout: 5000 }).then(() => true, () => false), '종료 버튼 → 인페이지 확인창 표시');
  await admin.screenshot({ path: `${SHOTS}/15-admin-ask.png` });
  await admin.click('#askYes');
  await sleep(2000);
  const endSub = await api('/api/submit/santa', { method: 'POST', t: tokens[2], body: { answer: '산타정답' } });
  ok(endSub.status === 403, '게임 종료 → 모든 제출 403');
  ok(await waitText(t2, '#v-ended', '종료', 20000), '팀 화면 종료 안내로 자동 전환');

  step('10. 페이지 스크립트 오류');
  for (const [name, errs] of Object.entries(consoleErrors)) {
    const real = errs.filter((e) => !/401|403/.test(e));
    ok(real.length === 0, `${name}: 스크립트 오류 ${real.length}건${real.length ? ' — ' + real.slice(0, 2).join(' | ') : ''}`);
  }

  await browser.close();
  await control({ action: 'resetGame', confirm: 'RESET' });
  console.log(`\nE2E 결과: ${pass} 통과 / ${fail} 실패`);
  if (fail) console.log('실패 항목:\n- ' + failures.join('\n- '));
  process.exit(fail ? 1 : 0);
}

main().catch(async (e) => {
  console.error(e);
  try { await control({ action: 'resetGame', confirm: 'RESET' }); } catch { /* */ }
  process.exit(1);
});
