/**
 * dend-xmas-api — DEND 2026 「노션타클로스의 우당탕탕 크리스마스 선물 대소동」 게임 엔진
 *
 * 원칙
 *  - 정답·제출·점수·순위의 단일 원본은 D1(XMAS_DB). 제출 허용(개방/마감) 판정도 D1에서 한다.
 *  - KV(XMAS_KV)는 2개 키만 사용: game:state(화면 표시용 캐시), sleigh:snapshot(트리거 시 박제).
 *  - 정답은 어떤 응답에도 내려보내지 않는다. (관리자 API 제외)
 *  - 선착순 등수는 "INSERT ... SELECT COUNT(*)+1" 단일 쿼리 + 부분 UNIQUE 인덱스로 원자적으로 확정.
 *  - NOTION_TOKEN 이 없으면 노션 백업은 조용히 건너뛴다. 게임은 D1+KV만으로 동작.
 */

const ROUNDS = ['reindeer', 'aurora', 'santa'];
const STATE_KEY = 'game:state';
const SNAPSHOT_KEY = 'sleigh:snapshot';
const NOTE_MAX = 80;
const ANSWER_MAX = 200;

// 점수 기본값 — /admin 설정 탭에서 수정 (game:state.scoring)
// 확정 점수표 (만점 175 = 1R 25 + 2R 40 + 은신처 100 + 아이스브레이킹 10)
const DEFAULT_SCORING = {
  reindeerDefault: 2,                  // 1R 문항당 2점 (Q1~Q10)
  reindeerPoints: { q11: 5 },          // 1R 문항별 예외 점수 (Q11 = 5점). 정답지의 문항 점수 칸이 있으면 그 값이 우선
  aurora: [40, 35, 30, 25, 20, 15],    // 2R 1~6등
  santaDefault: 0,                     // 3R 집당 (answers.points 가 있으면 그 값)
  hideout: [100, 90, 80, 70, 60, 50],  // 최종 은신처 1~6등
};

// 조회 주기 2초 (Workers Paid 결제로 요청 한도 해소)
const DEFAULT_POLL = { team: 2000, sleigh: 2000, lineup: 2000 };
const POLL_MIN = 1000;
// 기본값 판 번호: KV 에 예전 기본값이 저장돼 있으면(이 번호가 다르면) 새 기본값을 쓴다
const DEFAULTS_VERSION = 3;

const DEFAULT_STATE = {
  activeRound: 'lobby',     // lobby | reindeer | aurora | santa | ended
  activeQuestion: null,     // 1R 현재 문항 (q1~q11)
  reindeerLocked: [],       // 표시용 사본. 판정은 D1 answers.locked_at
  submissionsOpen: true,    // 전체 제출 일시정지 스위치
  deadlineAt: null,         // 3R/라인업 카운트다운 종료 시각 (ISO)
  scoring: DEFAULT_SCORING,
  poll: DEFAULT_POLL,
  defaultsVersion: DEFAULTS_VERSION,
  updatedAt: null,
};

// 진행자(발표 슬라이드) 키로 허용되는 control 액션
const PRESENTER_ACTIONS = new Set([
  'setRound', 'openQuestion', 'lockQuestion', 'lockRound', 'lockAndReveal', 'triggerSleigh', 'setDeadline',
]);

const DEFAULT_HIDDEN_MISSIONS = [
  { id: 'hm1', badge: 'HIDDEN 01', title: '가장 먼저 사전 미션을 제출한 루돌프', winner: '', note: '사전 미션 최속 등록' },
  { id: 'hm2', badge: 'HIDDEN 02', title: '가장 먼저 행사장에 도착한 루돌프', winner: '', note: '오프라인 1등 체크인' },
  { id: 'hm3', badge: 'HIDDEN 03', title: '가장 열정적으로 참여한 루돌프', winner: '', note: '운영진 선정 MVP' },
  { id: 'hm4', badge: 'HIDDEN 04', title: '숨겨진 선물을 찾은 루돌프 ①', winner: '', note: '현장 히든 선물 1호' },
  { id: 'hm5', badge: 'HIDDEN 05', title: '숨겨진 선물을 찾은 루돌프 ②', winner: '', note: '현장 히든 선물 2호' },
  { id: 'hm6', badge: 'HIDDEN 06', title: '숨겨진 선물을 찾은 루돌프 ③', winner: '', note: '현장 히든 선물 3호' },
];

const STRICT_SPACE_KEYS = new Set(['q9', 'q10', 'q11']);

/* ------------------------------------------------------------------ utils */

const now = () => new Date().toISOString();

class HttpError extends Error {
  constructor(status, code, message, extra) {
    super(message);
    this.status = status;
    this.code = code;
    this.extra = extra;
  }
}

function corsHeaders(request, env) {
  const origin = request.headers.get('Origin');
  const allowed = (env.CORS_ORIGINS || '')
    .split(',').map((s) => s.trim()).filter(Boolean);
  let allow = '';
  if (allowed.includes('*')) allow = '*';
  else if (origin && (allowed.includes(origin) ||
    /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin) ||
    (origin === 'null' && allowed.includes('null')) ||
    allowed.some((a) => a.startsWith('*.') && origin.endsWith(a.slice(1))))) {
    allow = origin;
  }
  const h = {
    'Access-Control-Allow-Methods': 'GET,POST,DELETE,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type,X-Admin-Key,X-Team-Token',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
  if (allow) h['Access-Control-Allow-Origin'] = allow;
  return h;
}

function json(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...extraHeaders,
    },
  });
}

async function readBody(request) {
  if (request.method === 'GET' || request.method === 'DELETE') return {};
  try {
    const text = await request.text();
    return text ? JSON.parse(text) : {};
  } catch {
    throw new HttpError(400, 'BAD_JSON', '요청 형식이 올바르지 않습니다.');
  }
}

async function sha256hex(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function safeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  let diff = a.length ^ b.length;
  const len = Math.max(a.length, b.length);
  for (let i = 0; i < len; i++) diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return diff === 0;
}

function parseJsonArray(text) {
  try {
    const v = JSON.parse(text || '[]');
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

/** 채점용 정규화: 유니코드 정규화 → 소문자 → 공백·문장부호 제거 */
export function normalizeAnswer(s) {
  return String(s ?? '')
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[\s\u200b]+/g, '')
    .replace(/[^\p{L}\p{N}]/gu, '');
}

function isCorrect(raw, acceptedJson) {
  const n = normalizeAnswer(raw);
  if (!n) return false;
  return parseJsonArray(acceptedJson).some((a) => normalizeAnswer(a) === n);
}

export function normalizeStrictSpace(s) {
  return String(s ?? '')
    .normalize('NFKC')
    .trim()
    .replace(/\u200b+/g, '')
    .replace(/[ \t]+/g, ' ')
    .toLowerCase();
}

function isCorrectFor(round, itemKey, raw, acceptedJson) {
  const fn = (round === 'reindeer' && STRICT_SPACE_KEYS.has(itemKey))
    ? normalizeStrictSpace
    : normalizeAnswer;
  const n = fn(raw);
  if (!n) return false;
  return parseJsonArray(acceptedJson).some((a) => fn(a) === n);
}

function cleanText(s, max) {
  return String(s ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max);
}

/* ------------------------------------------------------------------ state */

async function getState(env) {
  let stored = null;
  try {
    stored = await env.XMAS_KV.get(STATE_KEY, 'json');
  } catch { /* KV 장애 시 기본값으로 */ }
  const current = stored?.defaultsVersion === DEFAULTS_VERSION;
  const s = { ...DEFAULT_STATE, ...(stored || {}), defaultsVersion: DEFAULTS_VERSION };
  s.scoring = { ...DEFAULT_SCORING, ...(current ? stored?.scoring || {} : {}) };
  s.poll = { ...DEFAULT_POLL, ...(current ? stored?.poll || {} : {}) };
  return s;
}

async function putState(env, state) {
  state.updatedAt = now();
  await env.XMAS_KV.put(STATE_KEY, JSON.stringify(state));
  return state;
}

function publicState(s) {
  // 참가자에게 보여도 되는 값만
  return {
    activeRound: s.activeRound,
    activeQuestion: s.activeQuestion,
    reindeerLocked: s.reindeerLocked,
    submissionsOpen: s.submissionsOpen,
    deadlineAt: s.deadlineAt,
    timeUp: isTimeUp(s),
    poll: s.poll,
    updatedAt: s.updatedAt,
  };
}

/* ------------------------------------------------------------------ auth */

function getTeamToken(request, url, body) {
  return url.searchParams.get('t') || request.headers.get('X-Team-Token') || body?.t || '';
}

async function requireTeam(env, token) {
  if (!token || token.length < 16 || token.length > 128) {
    throw new HttpError(401, 'BAD_TOKEN', '팀 링크가 올바르지 않습니다. 운영진에게 문의하세요.');
  }
  const hash = await sha256hex(token);
  const team = await env.XMAS_DB
    .prepare('SELECT id, name, sleigh_color, avatars_json FROM teams WHERE token_hash = ?')
    .bind(hash).first();
  if (!team) throw new HttpError(401, 'BAD_TOKEN', '팀 링크가 올바르지 않습니다. 운영진에게 문의하세요.');
  return team;
}

/** 'admin' | 'presenter' — 아니면 401 */
function requireAdmin(request, env) {
  const key = request.headers.get('X-Admin-Key') || '';
  if (env.ADMIN_SECRET && safeEqual(key, env.ADMIN_SECRET)) return 'admin';
  if (env.PRESENTER_SECRET && safeEqual(key, env.PRESENTER_SECRET)) return 'presenter';
  throw new HttpError(401, 'UNAUTHORIZED', '운영진 키가 필요합니다.');
}

/* ------------------------------------------------------------------ scoring */

async function computeScores(env, stateArg) {
  const state = stateArg || await getState(env);
  const { results: teams } = await env.XMAS_DB
    .prepare('SELECT id, name, sleigh_color, avatars_json FROM teams ORDER BY id').all();
  // 2R·3R·은신처는 저장된 점수, 1R 은 현재 규칙(문항당 2점 · Q11 5점)으로 다시 계산 → 규칙을 바꾸면 바로 반영
  const { results: subs } = await env.XMAS_DB.prepare(
    `SELECT team_id, round, SUM(points) AS pts FROM submissions
     WHERE is_correct = 1 AND round <> 'reindeer' GROUP BY team_id, round`).all();
  const { results: r1 } = await env.XMAS_DB.prepare(
    `SELECT s.team_id, s.item_key, a.points AS ap FROM submissions s
     LEFT JOIN answers a ON a.round = 'reindeer' AND a.item_key = s.item_key
     WHERE s.round = 'reindeer' AND s.is_correct = 1`).all();
  const { results: adj } = await env.XMAS_DB.prepare(
    'SELECT team_id, SUM(delta) AS d FROM score_adjustments GROUP BY team_id').all();


  return teams.map((t) => {
    const byRound = { reindeer: 0, aurora: 0, santa: 0, hideout: 0 };
    for (const r of subs) if (r.team_id === t.id) byRound[r.round] = r.pts || 0;
    for (const r of r1) if (r.team_id === t.id) byRound.reindeer += reindeerItemPoints(r.item_key, r.ap, state.scoring);
    const adjustments = adj.find((a) => a.team_id === t.id)?.d || 0;
    const total = byRound.reindeer + byRound.aurora + byRound.santa + byRound.hideout + adjustments;
    return {
      id: t.id,
      name: t.name,
      color: t.sleigh_color,
      avatars: parseJsonArray(t.avatars_json),
      byRound,
      adjustments,
      total,
    };
  });
}

/** 1R 문항 점수: 정답지 문항 점수 칸 → 문항별 예외(q11: 5) → 문항당 기본(2) */
function reindeerItemPoints(itemKey, answerPoints, scoring) {
  if (answerPoints != null) return Number(answerPoints) || 0;
  const map = scoring?.reindeerPoints || {};
  if (map[itemKey] != null) return Number(map[itemKey]) || 0;
  return Number(scoring?.reindeerDefault ?? DEFAULT_SCORING.reindeerDefault) || 0;
}

/**
 * 1R 집계판: 문항별 개방/마감·점수, 팀×문항 정오표, 정답 수, 1R 누적 점수(문항당 2점 · Q11 5점),
 * 참고 순위 = ① 1R 점수 ② 같으면 먼저 제출한 팀(맞힌 문항마다 "문항 열림 → 최종 제출" 시간의 합이 작은 팀) ③ 팀 번호
 */
async function computeReindeerBoard(env, state) {
  const db = env.XMAS_DB;
  const scoring = state?.scoring || DEFAULT_SCORING;
  const [{ results: teams }, { results: subs }, { results: qs }] = await Promise.all([
    db.prepare('SELECT id, name, sleigh_color FROM teams ORDER BY id').all(),
    db.prepare(`SELECT team_id, item_key, raw_answer, is_correct, created_at FROM submissions WHERE round = 'reindeer'`).all(),
    db.prepare(`SELECT item_key, opened_at, locked_at, points FROM answers WHERE round = 'reindeer'
                ORDER BY CAST(SUBSTR(item_key, 2) AS INTEGER), item_key`).all(),
  ]);
  const questions = qs.map((q) => ({
    key: q.item_key, opened: !!q.opened_at, locked: !!q.locked_at, openedAt: q.opened_at,
    points: reindeerItemPoints(q.item_key, q.points, scoring),
  }));
  const rows = teams.map((t) => {
    const mine = subs.filter((x) => x.team_id === t.id);
    const cells = {};
    for (const q of questions) {
      const sub = mine.find((x) => x.item_key === q.key);
      cells[q.key] = !sub ? 'none' : sub.is_correct ? 'correct' : 'wrong';
    }
    // 맞힌 문항별 소요 시간(문항 열림 → 최종 제출) 합. 다시 내면 마지막 제출 시각 기준
    let elapsedMs = 0;
    for (const x of mine) {
      if (!x.is_correct) continue;
      const opened = Date.parse(questions.find((q) => q.key === x.item_key)?.openedAt || x.created_at);
      elapsedMs += Math.max(0, Date.parse(x.created_at) - opened);
    }
    return {
      team_id: t.id, name: t.name, color: t.sleigh_color,
      correct: mine.filter((x) => x.is_correct).length,
      points: mine.filter((x) => x.is_correct).reduce((n, x) => n + (questions.find((q) => q.key === x.item_key)?.points || 0), 0),
      elapsedMs,
      cells,
    };
  });
  // 순위(참고용): 1R 점수 → 같으면 먼저 제출한 팀(제출 시간 합) → 팀 번호
  rows.sort((a, b) => b.points - a.points || a.elapsedMs - b.elapsedMs || a.team_id - b.team_id);
  rows.forEach((r, i) => { r.rank = i + 1; });
  return {
    totalQuestions: questions.length,
    lockedQuestions: questions.filter((q) => q.locked).length,
    maxPoints: questions.reduce((n, q) => n + q.points, 0),
    questions,
    rows,
  };
}

/* ------------------------------------------------------------------ notion (optional) */

const NOTION_VERSION = '2022-06-28';

async function notionFetch(env, path, body, attempt = 0) {
  const res = await fetch(`https://api.notion.com/v1${path}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.NOTION_TOKEN}`,
      'Notion-Version': NOTION_VERSION,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });
  if ((res.status === 429 || res.status >= 500) && attempt < 4) {
    const wait = Number(res.headers.get('Retry-After')) * 1000 || 600 * 2 ** attempt;
    await new Promise((r) => setTimeout(r, wait));
    return notionFetch(env, path, body, attempt + 1);
  }
  return res;
}

async function notionPatch(env, path, body) {
  return fetch(`https://api.notion.com/v1${path}`, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${env.NOTION_TOKEN}`,
      'Notion-Version': NOTION_VERSION,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });
}

/** 통합 미션 제출 로그 DB에 1행 추가 (속성: 제목, 팀, 라운드, 문항, 정답여부, 등수, 점수, 제출시각) */
function backupSubmission(ctx, env, row) {
  if (!env.NOTION_TOKEN || !env.NOTION_LOG_DB_ID) return;
  ctx.waitUntil((async () => {
    try {
      await notionFetch(env, '/pages', {
        parent: { database_id: env.NOTION_LOG_DB_ID },
        properties: {
          제목: { title: [{ text: { content: `${row.teamName} · ${row.round} · ${row.item_key}` } }] },
          팀: { rich_text: [{ text: { content: row.teamName } }] },
          라운드: { select: { name: row.round } },
          문항: { rich_text: [{ text: { content: row.item_key } }] },
          정답여부: { checkbox: !!row.is_correct },
          등수: { number: row.rank ?? null },
          점수: { number: row.points ?? 0 },
          제출시각: { date: { start: row.created_at } },
        },
      });
    } catch (e) { console.log('notion log backup failed', e?.message); }
  })());
}

/** 팀 점수 DB 갱신 (속성: 팀(title), 총점, 1R, 2R, 3R, 은신처, 보정, 갱신시각) — 팀명으로 찾아 업데이트/생성 */
function backupScores(ctx, env, scores) {
  if (!env.NOTION_TOKEN || !env.NOTION_SCORE_DB_ID) return;
  ctx.waitUntil((async () => {
    for (const s of scores) {
      try {
        const props = {
          팀: { title: [{ text: { content: s.name } }] },
          총점: { number: s.total },
          '1R': { number: s.byRound.reindeer },
          '2R': { number: s.byRound.aurora },
          '3R': { number: s.byRound.santa },
          은신처: { number: s.byRound.hideout },
          보정: { number: s.adjustments },
          갱신시각: { date: { start: now() } },
        };
        const q = await notionFetch(env, `/databases/${env.NOTION_SCORE_DB_ID}/query`, {
          filter: { property: '팀', title: { equals: s.name } }, page_size: 1,
        });
        const data = q.ok ? await q.json() : { results: [] };
        if (data.results?.[0]) await notionPatch(env, `/pages/${data.results[0].id}`, { properties: props });
        else await notionFetch(env, '/pages', { parent: { database_id: env.NOTION_SCORE_DB_ID }, properties: props });
      } catch (e) { console.log('notion score backup failed', e?.message); }
    }
  })());
}

/* ------------------------------------------------------------------ handlers: team */

async function handleTeamState(request, env, url) {
  const team = await requireTeam(env, getTeamToken(request, url));
  const state = await getState(env);

  const [{ results: answers }, { results: subs }] = await Promise.all([
    env.XMAS_DB.prepare(
      'SELECT round, item_key, accepted_json, piece_text, opened_at, locked_at FROM answers ORDER BY round, id').all(),
    env.XMAS_DB.prepare(
      `SELECT round, item_key, raw_answer, is_correct, rank, points, note, created_at
       FROM submissions WHERE team_id = ? ORDER BY id`).bind(team.id).all(),
  ]);

  // 1R: 문항별 개방/마감 + 우리 팀 최신 답안. 마감된 문항만 정오 공개
  const reindeer = answers.filter((a) => a.round === 'reindeer').map((a) => {
    const mine = subs.filter((s) => s.round === 'reindeer' && s.item_key === a.item_key).pop();
    return {
      key: a.item_key,
      opened: !!a.opened_at,
      locked: !!a.locked_at,
      myAnswer: mine?.raw_answer ?? null,
      correct: a.locked_at && mine ? !!mine.is_correct : null,
      answer: revealOf(a), // 마감 & 정답 공개 후에만 값이 생김
    };
  });

  const auroraRow = answers.find((a) => a.round === 'aurora');
  const auroraSubs = subs.filter((s) => s.round === 'aurora');
  const auroraWin = auroraSubs.find((s) => s.is_correct);
  const aurora = {
    opened: !!auroraRow?.opened_at,
    locked: !!auroraRow?.locked_at,
    solved: !!auroraWin,
    rank: auroraWin?.rank ?? null,
    attempts: auroraSubs.length,
    answer: revealOf(auroraRow),
  };

  // 3R 산타 마을: 최종 정답 1개 (정답이면 은신처 해금)
  const santaRows = answers.filter((a) => a.round === 'santa');
  const santaSubs = subs.filter((s) => s.round === 'santa');
  const santaSolved = santaRows.length > 0 && santaRows.every((a) => santaSubs.some((s) => s.item_key === a.item_key && s.is_correct));

  const hideoutRow = subs.find((s) => s.round === 'hideout' && s.is_correct);

  return json({
    ok: true,
    team: { id: team.id, name: team.name, color: team.sleigh_color },
    state: publicState(state),
    reindeer,
    aurora,
    santa: {
      opened: santaRows.some((a) => a.opened_at),
      locked: santaRows.length > 0 && santaRows.every((a) => a.locked_at),
      solved: santaSolved,
      attempts: santaSubs.length,
      unlockHideout: santaSolved,
      answer: santaRows.length && santaRows.every((a) => a.locked_at) ? revealOf(santaRows[0]) : null,
    },
    hideout: hideoutRow
      ? { done: true, rank: hideoutRow.rank, points: hideoutRow.points, note: hideoutRow.note, at: hideoutRow.created_at }
      : { done: false },
    serverTime: now(),
  });
}

/** 카운트다운이 끝났는가 (끝나면 마감과 동일하게 제출 차단) */
function isTimeUp(state) {
  if (!state.deadlineAt) return false;
  const t = Date.parse(state.deadlineAt);
  return Number.isFinite(t) && Date.now() >= t;
}

function assertSubmissionsOpen(state) {
  if (state.submissionsOpen === false) {
    throw new HttpError(403, 'PAUSED', '운영진이 제출을 잠시 멈췄습니다.');
  }
  if (isTimeUp(state)) {
    throw new HttpError(403, 'TIME_UP', '⏰ 제한 시간이 끝나 제출이 마감되었습니다.');
  }
}

/** 마감된 문항의 공개 정답 (정답지 첫 번째 값) */
const revealOf = (row) => (row && row.locked_at ? (parseJsonArray(row.accepted_json)[0] ?? null) : null);

async function getAnswer(env, round, itemKey) {
  const row = await env.XMAS_DB
    .prepare('SELECT * FROM answers WHERE round = ? AND item_key = ?')
    .bind(round, itemKey).first();
  if (!row) throw new HttpError(404, 'NO_ITEM', '없는 문항입니다.');
  return row;
}

function assertOpen(row) {
  if (!row.opened_at) throw new HttpError(403, 'NOT_OPEN', '아직 열리지 않은 문항입니다.');
  if (row.locked_at) throw new HttpError(403, 'LOCKED', '마감된 문항입니다.');
}

// 개방 & 미마감 조건 (INSERT 시점에 D1 안에서 재확인 → 마감 직후 경합도 차단)
const OPEN_COND = `EXISTS (SELECT 1 FROM answers WHERE round = ?1 AND item_key = ?2
                   AND opened_at IS NOT NULL AND locked_at IS NULL)`;

/** 선착순 정답 삽입 (원자적). 이미 맞힌 팀이면 null, 마감이면 'LOCKED' */
async function insertRankedCorrect(env, { teamId, round, itemKey, raw, rankPointsJson, fixedPoints, note, requireOpenOf }) {
  const ts = now();
  // requireOpenOf: 개방 판정 대상 (hideout 은 santa 라운드 기준)
  const openRound = requireOpenOf?.round ?? round;
  const openItem = requireOpenOf?.itemKey ?? itemKey;
  const openCond = requireOpenOf?.custom ?? OPEN_COND;
  const sql = `
    INSERT INTO submissions (team_id, round, item_key, raw_answer, is_correct, rank, points, note, created_at)
    SELECT ?3, ?4, ?5, ?6, 1, r,
           ${fixedPoints != null ? '?7' : `COALESCE(json_extract(?7, '$[' || (r - 1) || ']'), 0)`},
           ?8, ?9
    FROM (SELECT COUNT(*) + 1 AS r FROM submissions WHERE round = ?4 AND item_key = ?5 AND is_correct = 1)
    WHERE ${openCond}
    RETURNING id, rank, points, created_at`;
  try {
    const row = await env.XMAS_DB.prepare(sql).bind(
      openRound, openItem, teamId, round, itemKey, raw,
      fixedPoints != null ? fixedPoints : rankPointsJson, note ?? null, ts,
    ).first();
    if (!row) return 'LOCKED';
    return row;
  } catch (e) {
    if (String(e?.message || e).includes('UNIQUE')) return null; // 이미 정답 처리됨
    throw e;
  }
}

async function insertWrong(env, { teamId, round, itemKey, raw }) {
  const res = await env.XMAS_DB.prepare(
    `INSERT INTO submissions (team_id, round, item_key, raw_answer, is_correct, points, created_at)
     SELECT ?3, ?1, ?2, ?4, 0, 0, ?5 WHERE ${OPEN_COND}`)
    .bind(round, itemKey, teamId, raw, now()).run();
  return res.meta?.changes > 0;
}

async function handleSubmitReindeer(request, env, ctx, url) {
  const body = await readBody(request);
  const team = await requireTeam(env, getTeamToken(request, url, body));
  const state = await getState(env);
  assertSubmissionsOpen(state);

  const itemKey = cleanText(body.item_key || state.activeQuestion, 10);
  const raw = cleanText(body.answer, ANSWER_MAX);
  if (!raw) throw new HttpError(400, 'EMPTY', '정답을 입력하세요.');

  const row = await getAnswer(env, 'reindeer', itemKey);
  assertOpen(row);

  const correct = isCorrectFor('reindeer', itemKey, raw, row.accepted_json);
  const points = correct ? reindeerItemPoints(itemKey, row.points, state.scoring) : 0;
  const ts = now();

  // 팀당 문항당 최신 답안 1건만 유지 (마감 전까지 수정 가능). 정오는 마감 전 비공개.
  const results = await env.XMAS_DB.batch([
    env.XMAS_DB.prepare(
      `DELETE FROM submissions WHERE team_id = ?3 AND round = ?1 AND item_key = ?2 AND ${OPEN_COND}`)
      .bind('reindeer', itemKey, team.id),
    env.XMAS_DB.prepare(
      `INSERT INTO submissions (team_id, round, item_key, raw_answer, is_correct, points, created_at)
       SELECT ?3, ?1, ?2, ?4, ?5, ?6, ?7 WHERE ${OPEN_COND}`)
      .bind('reindeer', itemKey, team.id, raw, correct ? 1 : 0, points, ts),
  ]);
  if (!(results[1].meta?.changes > 0)) {
    throw new HttpError(403, 'LOCKED', '마감된 문항입니다.');
  }
  backupSubmission(ctx, env, {
    teamName: team.name, round: 'reindeer', item_key: itemKey, is_correct: correct, rank: null, points, created_at: ts,
  });
  return json({ ok: true, received: true, item_key: itemKey, answer: raw, at: ts });
}

async function handleSubmitAurora(request, env, ctx, url) {
  const body = await readBody(request);
  const team = await requireTeam(env, getTeamToken(request, url, body));
  const state = await getState(env);
  assertSubmissionsOpen(state);

  const raw = cleanText(body.answer, ANSWER_MAX);
  if (!raw) throw new HttpError(400, 'EMPTY', '추리 답안을 입력하세요.');
  const row = await getAnswer(env, 'aurora', 'main');
  assertOpen(row);

  const existing = await env.XMAS_DB.prepare(
    `SELECT rank FROM submissions WHERE team_id = ? AND round = 'aurora' AND item_key = 'main' AND is_correct = 1`)
    .bind(team.id).first();
  if (existing) return json({ ok: true, correct: true, already: true, rank: existing.rank });

  if (!isCorrect(raw, row.accepted_json)) {
    const ok = await insertWrong(env, { teamId: team.id, round: 'aurora', itemKey: 'main', raw });
    if (!ok) throw new HttpError(403, 'LOCKED', '마감된 라운드입니다.');
    backupSubmission(ctx, env, { teamName: team.name, round: 'aurora', item_key: 'main', is_correct: false, rank: null, points: 0, created_at: now() });
    return json({ ok: true, correct: false });
  }

  const res = await insertRankedCorrect(env, {
    teamId: team.id, round: 'aurora', itemKey: 'main', raw,
    rankPointsJson: JSON.stringify(state.scoring.aurora || []),
  });
  if (res === 'LOCKED') throw new HttpError(403, 'LOCKED', '마감된 라운드입니다.');
  if (res === null) {
    const again = await env.XMAS_DB.prepare(
      `SELECT rank FROM submissions WHERE team_id = ? AND round = 'aurora' AND item_key = 'main' AND is_correct = 1`)
      .bind(team.id).first();
    return json({ ok: true, correct: true, already: true, rank: again?.rank ?? null });
  }
  backupSubmission(ctx, env, { teamName: team.name, round: 'aurora', item_key: 'main', is_correct: true, rank: res.rank, points: res.points, created_at: res.created_at });
  return json({ ok: true, correct: true, rank: res.rank });
}

async function handleSubmitSanta(request, env, ctx, url) {
  const body = await readBody(request);
  const team = await requireTeam(env, getTeamToken(request, url, body));
  const state = await getState(env);
  assertSubmissionsOpen(state);

  const itemKey = cleanText(body.item_key || 'main', 10);
  const raw = cleanText(body.answer, ANSWER_MAX);
  if (!raw) throw new HttpError(400, 'EMPTY', '정답을 입력하세요.');
  const row = await getAnswer(env, 'santa', itemKey);
  assertOpen(row);

  const already = await env.XMAS_DB.prepare(
    `SELECT 1 FROM submissions WHERE team_id = ? AND round = 'santa' AND item_key = ? AND is_correct = 1`)
    .bind(team.id, itemKey).first();
  if (already) return json({ ok: true, correct: true, already: true, unlockHideout: true });

  if (!isCorrect(raw, row.accepted_json)) {
    const ok = await insertWrong(env, { teamId: team.id, round: 'santa', itemKey, raw });
    if (!ok) throw new HttpError(403, 'LOCKED', '마감된 라운드입니다.');
    backupSubmission(ctx, env, { teamName: team.name, round: 'santa', item_key: itemKey, is_correct: false, rank: null, points: 0, created_at: now() });
    return json({ ok: true, correct: false });
  }

  const res = await insertRankedCorrect(env, {
    teamId: team.id, round: 'santa', itemKey, raw,
    fixedPoints: row.points ?? state.scoring.santaDefault ?? 0,
  });
  if (res === 'LOCKED') throw new HttpError(403, 'LOCKED', '마감된 라운드입니다.');
  if (res && typeof res === 'object') {
    backupSubmission(ctx, env, { teamName: team.name, round: 'santa', item_key: itemKey, is_correct: true, rank: res.rank, points: res.points, created_at: res.created_at });
  }
  return json({ ok: true, correct: true, already: res === null, rank: res?.rank ?? null, unlockHideout: true });
}

async function handleSubmitHideout(request, env, ctx, url) {
  const body = await readBody(request);
  const team = await requireTeam(env, getTeamToken(request, url, body));
  const state = await getState(env);
  assertSubmissionsOpen(state);
  const note = cleanText(body.note, NOTE_MAX);

  const existing = await env.XMAS_DB.prepare(
    `SELECT rank, points, note, created_at FROM submissions WHERE team_id = ? AND round = 'hideout' AND is_correct = 1`)
    .bind(team.id).first();
  if (existing) return json({ ok: true, already: true, ...existing });

  // 서버 재검증: 산타 마을 정답(모든 santa 정답 칸) 확인 + 산타 라운드가 개방 상태(전체 마감 전)
  const custom = `(SELECT COUNT(*) FROM answers WHERE round = 'santa') > 0
    AND (SELECT COUNT(DISTINCT item_key) FROM submissions
         WHERE team_id = ?3 AND round = 'santa' AND is_correct = 1)
        >= (SELECT COUNT(*) FROM answers WHERE round = 'santa')
    AND EXISTS (SELECT 1 FROM answers WHERE round = ?1 AND opened_at IS NOT NULL AND locked_at IS NULL)
    AND ?2 = ?2`;
  const res = await insertRankedCorrect(env, {
    teamId: team.id, round: 'hideout', itemKey: 'main', raw: '', note,
    rankPointsJson: JSON.stringify(state.scoring.hideout || []),
    requireOpenOf: { round: 'santa', itemKey: 'main', custom },
  });
  if (res === 'LOCKED') {
    throw new HttpError(403, 'NOT_READY', '산타 마을 정답을 먼저 맞혀야 은신처에 제출할 수 있습니다. (또는 라운드가 마감되었습니다)');
  }
  if (res === null) {
    const again = await env.XMAS_DB.prepare(
      `SELECT rank, points, note, created_at FROM submissions WHERE team_id = ? AND round = 'hideout' AND is_correct = 1`)
      .bind(team.id).first();
    return json({ ok: true, already: true, ...again });
  }
  backupSubmission(ctx, env, { teamName: team.name, round: 'hideout', item_key: 'main', is_correct: true, rank: res.rank, points: res.points, created_at: res.created_at });
  return json({ ok: true, rank: res.rank, points: res.points, note, created_at: res.created_at });
}

/* ------------------------------------------------------------------ handlers: public boards */

async function handleSnapshot(env) {
  let snap = null;
  try { snap = await env.XMAS_KV.get(SNAPSHOT_KEY, 'json'); } catch { /* fallthrough */ }
  if (!snap) {
    const { results } = await env.XMAS_DB
      .prepare('SELECT id, name, sleigh_color, avatars_json FROM teams ORDER BY id').all();
    snap = {
      version: 0,
      roundLabel: '루돌프 수색대 대기중',
      triggeredAt: null,
      teams: results.map((t) => ({
        id: t.id, name: t.name, color: t.sleigh_color, prev: 0, score: 0, rank: null,
        avatars: parseJsonArray(t.avatars_json),
      })),
    };
  }
  const state = await getState(env);
  return json({ ...snap, poll: state.poll.sleigh }, 200, { 'Cache-Control': 'public, max-age=1' });
}

async function handleLineup(env) {
  const [{ results }, state, { results: teams }] = await Promise.all([
    env.XMAS_DB.prepare(
      `SELECT s.rank, s.note, s.created_at, t.id AS team_id, t.name, t.sleigh_color AS color
       FROM submissions s JOIN teams t ON t.id = s.team_id
       WHERE s.round = 'hideout' AND s.is_correct = 1 ORDER BY s.rank`).all(),
    getState(env),
    env.XMAS_DB.prepare('SELECT COUNT(*) AS n FROM teams').all(),
  ]);
  return json({
    ok: true,
    arrivals: results,
    totalTeams: teams[0]?.n || 6,
    deadlineAt: state.deadlineAt,
    activeRound: state.activeRound,
    poll: state.poll.lineup,
    serverTime: now(),
  }, 200, { 'Cache-Control': 'public, max-age=1' });
}

/* ------------------------------------------------------------------ handlers: admin */

async function triggerSleigh(env, ctx, roundLabel) {
  const scores = await computeScores(env, await getState(env));
  let prevSnap = null;
  try { prevSnap = await env.XMAS_KV.get(SNAPSHOT_KEY, 'json'); } catch { /* none */ }
  const sorted = [...scores].sort((a, b) => b.total - a.total);
  const rankOf = (id) => {
    const me = scores.find((s) => s.id === id);
    return sorted.filter((s) => s.total > me.total).length + 1; // 동점 공동 순위
  };
  const snap = {
    version: (prevSnap?.version || 0) + 1,
    roundLabel: cleanText(roundLabel, 40) || '썰매 현황',
    triggeredAt: now(),
    teams: scores.map((s) => ({
      id: s.id,
      name: s.name,
      color: s.color,
      prev: prevSnap?.teams?.find((p) => p.id === s.id)?.score ?? 0,
      score: s.total,
      rank: rankOf(s.id),
      avatars: s.avatars,
    })),
  };
  await env.XMAS_KV.put(SNAPSHOT_KEY, JSON.stringify(snap));
  backupScores(ctx, env, scores);
  return snap;
}

/** 2R/3R(또는 1R 전체) 마감 + 정답 공개 + 6팀 결과 */
async function lockRoundAndReveal(env, state, round, ts) {
  const db = env.XMAS_DB;
  await db.prepare('UPDATE answers SET locked_at = COALESCE(locked_at, ?), opened_at = COALESCE(opened_at, ?) WHERE round = ?')
    .bind(ts, ts, round).run();
  const { results: rows } = await db.prepare('SELECT item_key, accepted_json FROM answers WHERE round = ? ORDER BY id').bind(round).all();
  if (round === 'reindeer') state.reindeerLocked = rows.map((r) => r.item_key);
  await putState(env, state);
  if (round === 'reindeer') return { ok: true, state, round };
  const keys = rows.map((r) => r.item_key);
  const { results: subs } = await db.prepare(
    `SELECT team_id, item_key, raw_answer, is_correct, rank FROM submissions WHERE round = ? ORDER BY id`).bind(round).all();
  const { results: teams } = await db.prepare('SELECT id, name, sleigh_color AS color FROM teams ORDER BY id').all();
  const submissions = teams.map((t) => {
    const mine = subs.filter((x) => x.team_id === t.id);
    const wins = mine.filter((x) => x.is_correct);
    const correct = keys.length > 0 && keys.every((k) => wins.some((w) => w.item_key === k));
    const shown = wins[wins.length - 1] || mine[mine.length - 1];
    return { team_id: t.id, name: t.name, color: t.color, answer: shown ? shown.raw_answer : null, correct, rank: correct ? (wins[0]?.rank ?? null) : null, attempts: mine.length };
  });
  return {
    ok: true, state, round,
    reveal: parseJsonArray(rows[0]?.accepted_json)[0] ?? null,
    correctTeams: submissions.filter((x) => x.correct).map((x) => x.name),
    submissions,
  };
}

async function handleControl(request, env, ctx, role) {
  const body = await readBody(request);
  const action = body.action;
  if (role === 'presenter' && !PRESENTER_ACTIONS.has(action)) {
    throw new HttpError(403, 'FORBIDDEN', '진행자 키로는 할 수 없는 작업입니다.');
  }
  const state = await getState(env);
  const ts = now();
  const db = env.XMAS_DB;

  switch (action) {
    case 'setRound': {
      const round = body.round;
      if (!['lobby', ...ROUNDS, 'ended'].includes(round)) throw new HttpError(400, 'BAD_ROUND', 'round 값이 올바르지 않습니다.');
      // 2R/3R 은 라운드 전체 개방 (1R 은 문항별로 openQuestion)
      if (round === 'aurora' || round === 'santa') {
        await db.prepare('UPDATE answers SET opened_at = COALESCE(opened_at, ?), locked_at = NULL WHERE round = ?')
          .bind(ts, round).run();
      }
      if (round === 'ended') {
        // 게임 종료: 모든 문항 마감
        await db.prepare('UPDATE answers SET locked_at = COALESCE(locked_at, ?)').bind(ts).run();
      }
      if (state.activeRound !== round) state.deadlineAt = null; // 라운드가 바뀌면 이전 타이머 해제
      state.activeRound = round;
      if (round !== 'reindeer') state.activeQuestion = null;
      await putState(env, state);
      return json({ ok: true, state });
    }
    case 'openQuestion': {
      const key = cleanText(body.item_key, 10);
      const r = await db.prepare(
        `UPDATE answers SET opened_at = ?, locked_at = NULL WHERE round = 'reindeer' AND item_key = ?`)
        .bind(ts, key).run();
      if (!r.meta?.changes) throw new HttpError(404, 'NO_ITEM', `1R 문항 ${key} 이(가) 정답지에 없습니다.`);
      if (state.activeQuestion !== key) state.deadlineAt = null; // 새 문항 → 이전 타이머 해제
      state.activeRound = 'reindeer';
      state.activeQuestion = key;
      state.reindeerLocked = (state.reindeerLocked || []).filter((k) => k !== key);
      await putState(env, state);
      return json({ ok: true, state });
    }
    case 'lockQuestion': {
      const key = cleanText(body.item_key || state.activeQuestion, 10);
      if (!key) throw new HttpError(400, 'NO_ITEM', '마감할 문항이 없습니다.');
      // D1 먼저 (판정 원본) → 이 시점 이후 제출은 즉시 403
      await db.prepare(
        `UPDATE answers SET locked_at = COALESCE(locked_at, ?), opened_at = COALESCE(opened_at, ?)
         WHERE round = 'reindeer' AND item_key = ?`).bind(ts, ts, key).run();
      const row = await db.prepare(`SELECT accepted_json FROM answers WHERE round = 'reindeer' AND item_key = ?`).bind(key).first();
      // 6팀 전체 답안 (미제출 팀은 answer: null, correct: false) — 큰 화면 동시 공개용
      const { results: all } = await db.prepare(
        `SELECT t.id AS team_id, t.name, t.sleigh_color AS color, s.raw_answer AS answer, COALESCE(s.is_correct, 0) AS correct
         FROM teams t LEFT JOIN submissions s
           ON s.team_id = t.id AND s.round = 'reindeer' AND s.item_key = ?
         ORDER BY t.id`).bind(key).all();
      const submissions = all.map((r) => ({
        team_id: r.team_id, name: r.name, color: r.color,
        answer: r.answer ?? null, correct: !!r.correct,
      }));
      state.reindeerLocked = [...new Set([...(state.reindeerLocked || []), key])];
      await putState(env, state);
      return json({
        ok: true, state, item_key: key,
        reveal: parseJsonArray(row?.accepted_json)[0] ?? null, // 진행자 정답 공개용
        correctTeams: submissions.filter((x) => x.correct).map((x) => x.name),
        submissions,
      });
    }
    case 'unlockQuestion': {
      const key = cleanText(body.item_key, 10);
      await db.prepare(`UPDATE answers SET locked_at = NULL WHERE round = 'reindeer' AND item_key = ?`).bind(key).run();
      state.reindeerLocked = (state.reindeerLocked || []).filter((k) => k !== key);
      await putState(env, state);
      return json({ ok: true, state });
    }
    case 'lockRound': {
      const round = body.round;
      if (!ROUNDS.includes(round)) throw new HttpError(400, 'BAD_ROUND', 'round 값이 올바르지 않습니다.');
      return json(await lockRoundAndReveal(env, state, round, ts));
    }
    case 'lockAndReveal': {
      // 1R·2R·3R 공통 "🔒 마감 & 정답 공개": 1R=현재(또는 지정) 문항, 2R/3R=라운드 전체
      const round = body.round || state.activeRound;
      if (round === 'reindeer') {
        body.item_key = body.item_key || state.activeQuestion;
        return handleControl(new Request('http://x', { method: 'POST', body: JSON.stringify({ action: 'lockQuestion', item_key: body.item_key }) }), env, ctx, role);
      }
      if (!ROUNDS.includes(round)) throw new HttpError(400, 'BAD_ROUND', '마감할 라운드(1R·2R·3R)가 진행 중이 아닙니다.');
      return json(await lockRoundAndReveal(env, state, round, ts));
    }
    case 'triggerSleigh': {
      const snap = await triggerSleigh(env, ctx, body.roundLabel);
      return json({ ok: true, snapshot: snap });
    }
    case 'setDeadline': {
      if (body.deadlineAt === null || body.minutes === 0 || body.seconds === 0) state.deadlineAt = null;
      else if (body.seconds) state.deadlineAt = new Date(Date.now() + Math.max(1, Number(body.seconds)) * 1000).toISOString();
      else if (body.minutes) state.deadlineAt = new Date(Date.now() + Number(body.minutes) * 60000).toISOString();
      else if (body.deadlineAt) state.deadlineAt = new Date(body.deadlineAt).toISOString();
      await putState(env, state);
      return json({ ok: true, state });
    }
    case 'setSubmissionsOpen': {
      state.submissionsOpen = !!body.open;
      await putState(env, state);
      return json({ ok: true, state });
    }
    case 'setScoring': {
      const s = body.scoring || {};
      const arr = (v) => (Array.isArray(v) ? v.map((n) => Number(n) || 0) : undefined);
      state.scoring = {
        ...state.scoring,
        ...(s.reindeerDefault != null && { reindeerDefault: Number(s.reindeerDefault) || 0 }),
        ...(s.santaDefault != null && { santaDefault: Number(s.santaDefault) || 0 }),
        ...(arr(s.aurora) && { aurora: arr(s.aurora) }),
        ...(arr(s.hideout) && { hideout: arr(s.hideout) }),
        ...(s.reindeerPoints && typeof s.reindeerPoints === 'object' && {
          reindeerPoints: Object.fromEntries(Object.entries(s.reindeerPoints)
            .filter(([k]) => /^q\d{1,2}$/.test(k)).map(([k, v]) => [k, Math.max(0, Number(v) || 0)])),
        }),
      };
      if (body.poll) {
        const p = body.poll;
        const clamp = (n, lo) => Math.max(lo, Number(n) || lo);
        state.poll = {
          team: clamp(p.team ?? state.poll.team, POLL_MIN),
          sleigh: clamp(p.sleigh ?? state.poll.sleigh, POLL_MIN),
          lineup: clamp(p.lineup ?? state.poll.lineup, POLL_MIN),
        };
      }
      await putState(env, state);
      return json({ ok: true, state, note: '점수 기본값 변경은 이후 제출부터 적용됩니다.' });
    }
    case 'setTeams': {
      // [{id, name?, sleigh_color?, avatars?: [url x5]}] — D-1 아바타 일괄 등록
      const list = Array.isArray(body.teams) ? body.teams : [];
      const stmts = [];
      for (const t of list) {
        const id = Number(t.id);
        if (!(id >= 1 && id <= 6)) continue;
        if (t.name != null) stmts.push(db.prepare('UPDATE teams SET name = ? WHERE id = ?').bind(cleanText(t.name, 40), id));
        if (t.sleigh_color != null) stmts.push(db.prepare('UPDATE teams SET sleigh_color = ? WHERE id = ?').bind(cleanText(t.sleigh_color, 20), id));
        if (Array.isArray(t.avatars)) {
          const urls = t.avatars.map((u) => cleanText(u, 500)).filter((u) => /^https?:\/\//.test(u)).slice(0, 5);
          stmts.push(db.prepare('UPDATE teams SET avatars_json = ? WHERE id = ?').bind(JSON.stringify(urls), id));
        }
      }
      if (stmts.length) await db.batch(stmts);
      const { results } = await db.prepare('SELECT id, name, sleigh_color, avatars_json FROM teams ORDER BY id').all();
      return json({ ok: true, teams: results });
    }
    case 'rotateToken': {
      const id = Number(body.team_id);
      if (!(id >= 1 && id <= 6)) throw new HttpError(400, 'BAD_TEAM', 'team_id 가 올바르지 않습니다.');
      const token = randomToken();
      await db.prepare(
        `INSERT INTO teams (id, name, token_hash) VALUES (?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET token_hash = excluded.token_hash`)
        .bind(id, `${id}팀`, await sha256hex(token)).run();
      const base = (env.APP_ORIGIN || '').replace(/\/$/, '');
      return json({ ok: true, team_id: id, token, url: `${base}/team?t=${token}`, warning: '이 토큰은 지금만 표시됩니다. 노션 팀 페이지 임베드를 새 URL로 교체하세요.' });
    }
    case 'revokeAllTokens': {
      if (body.confirm !== 'REVOKE') throw new HttpError(400, 'CONFIRM', 'confirm: "REVOKE" 가 필요합니다.');
      // token_hash 는 NOT NULL·UNIQUE → 추측 불가능한 무효 값으로 교체
      await db.prepare(`UPDATE teams SET token_hash = 'revoked-' || id || '-' || lower(hex(randomblob(16)))`).run();
      return json({ ok: true, note: '모든 팀 링크가 무효화되었습니다. (행사 종료용)' });
    }
    case 'setHiddenMissions': {
      const raw = Array.isArray(body.items) ? body.items : [];
      state.hiddenMissions = DEFAULT_HIDDEN_MISSIONS.map((def, i) => {
        const it = raw[i] || {};
        return {
          id: def.id,
          badge: cleanText(it.badge, 24) || def.badge,
          title: cleanText(it.title, 80) || def.title,
          winner: cleanText(it.winner, 60),
          note: cleanText(it.note, 40) || def.note,
        };
      });
      await putState(env, state);
      return json({ ok: true, items: state.hiddenMissions, updatedAt: state.updatedAt });
    }
    case 'resetGame': {
      if (body.confirm !== 'RESET') throw new HttpError(400, 'CONFIRM', 'confirm: "RESET" 이 필요합니다.');
      await db.batch([
        db.prepare('DELETE FROM submissions'),
        db.prepare('DELETE FROM score_adjustments'),
        db.prepare('UPDATE answers SET opened_at = NULL, locked_at = NULL'),
      ]);
      await env.XMAS_KV.delete(SNAPSHOT_KEY);
      const fresh = {
        ...DEFAULT_STATE,
        scoring: state.scoring,
        poll: state.poll,
        ...(Array.isArray(state.hiddenMissions) && { hiddenMissions: state.hiddenMissions }),
      };
      await putState(env, fresh);
      return json({ ok: true, state: fresh, note: '리허설 데이터를 초기화했습니다. (팀·정답지·점수설정은 유지)' });
    }
    case 'getState':
      return json({ ok: true, state });
    default:
      throw new HttpError(400, 'BAD_ACTION', `알 수 없는 action: ${action}`);
  }
}

function randomToken() {
  const bytes = crypto.getRandomValues(new Uint8Array(18));
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

async function handleAnswers(request, env, url, role) {
  if (role !== 'admin') throw new HttpError(403, 'FORBIDDEN', '운영진 키가 필요합니다.');
  const db = env.XMAS_DB;
  if (request.method === 'GET') {
    const { results } = await db.prepare(
      `SELECT * FROM answers ORDER BY CASE round WHEN 'reindeer' THEN 1 WHEN 'aurora' THEN 2 ELSE 3 END,
       CAST(SUBSTR(item_key, 2) AS INTEGER), item_key`).all();
    return json({ ok: true, answers: results.map((a) => ({ ...a, accepted: parseJsonArray(a.accepted_json) })) });
  }
  if (request.method === 'DELETE') {
    const id = Number(url.searchParams.get('id'));
    await db.prepare('DELETE FROM answers WHERE id = ?').bind(id).run();
    return json({ ok: true });
  }
  // POST: 단건 또는 배열 upsert  { round, item_key, accepted: [], piece_text?, points? }
  const body = await readBody(request);
  const items = Array.isArray(body.items) ? body.items : [body];
  const stmts = [];
  for (const it of items) {
    if (!ROUNDS.includes(it.round)) throw new HttpError(400, 'BAD_ROUND', `round 값이 올바르지 않습니다: ${it.round}`);
    const key = cleanText(it.item_key, 10);
    if (!key) throw new HttpError(400, 'NO_ITEM', 'item_key 가 필요합니다.');
    const accepted = (Array.isArray(it.accepted) ? it.accepted : String(it.accepted || '').split(/[\n,]/))
      .map((s) => cleanText(s, ANSWER_MAX)).filter(Boolean);
    const points = it.points === '' || it.points == null ? null : Number(it.points);
    stmts.push(db.prepare(
      `INSERT INTO answers (round, item_key, accepted_json, piece_text, points) VALUES (?, ?, ?, ?, ?)
       ON CONFLICT(round, item_key) DO UPDATE SET accepted_json = excluded.accepted_json,
         piece_text = excluded.piece_text, points = excluded.points`)
      .bind(it.round, key, JSON.stringify(accepted), it.piece_text ? cleanText(it.piece_text, 10) : null, Number.isFinite(points) ? points : null));
  }
  if (stmts.length) await db.batch(stmts);
  return json({ ok: true, saved: stmts.length });
}

async function handleScore(request, env, url, role) {
  if (role !== 'admin') throw new HttpError(403, 'FORBIDDEN', '운영진 키가 필요합니다.');
  const db = env.XMAS_DB;
  if (request.method === 'GET') {
    const state = await getState(env);
    const [scores, { results: adjustments }, { results: log }] = await Promise.all([
      computeScores(env, state),
      db.prepare(`SELECT a.*, t.name FROM score_adjustments a JOIN teams t ON t.id = a.team_id ORDER BY a.id DESC LIMIT 100`).all(),
      db.prepare(
        `SELECT s.id, s.round, s.item_key, s.raw_answer, s.is_correct, s.rank, s.points, s.note, s.created_at, t.name
         FROM submissions s JOIN teams t ON t.id = s.team_id ORDER BY s.id DESC LIMIT 150`).all(),
    ]);
    let snapshotVersion = 0;
    try { snapshotVersion = (await env.XMAS_KV.get(SNAPSHOT_KEY, 'json'))?.version || 0; } catch { /* */ }
    const reindeerBoard = await computeReindeerBoard(env, state);
    return json({ ok: true, scores, state, adjustments, log, snapshotVersion, reindeerBoard, notionBackup: !!env.NOTION_TOKEN, serverTime: now() });
  }
  if (request.method === 'DELETE') {
    const id = Number(url.searchParams.get('id'));
    await db.prepare('DELETE FROM score_adjustments WHERE id = ?').bind(id).run();
    return json({ ok: true });
  }
  const body = await readBody(request);
  const teamIds = Array.isArray(body.team_ids) ? body.team_ids : [body.team_id];
  const delta = Math.trunc(Number(body.delta));
  if (!Number.isFinite(delta) || delta === 0) throw new HttpError(400, 'BAD_DELTA', 'delta 가 올바르지 않습니다.');
  // 원격 스키마 CHECK: icebreaking | bonus | fix
  const category = ['icebreaking', 'bonus', 'fix'].includes(body.category) ? body.category : 'fix';
  const reason = cleanText(body.reason, 100);
  const ts = now();
  const stmts = teamIds.map(Number).filter((id) => id >= 1 && id <= 6).map((id) =>
    db.prepare('INSERT INTO score_adjustments (team_id, category, delta, reason, created_at) VALUES (?, ?, ?, ?, ?)')
      .bind(id, category, delta, reason, ts));
  if (!stmts.length) throw new HttpError(400, 'BAD_TEAM', 'team_id 가 올바르지 않습니다.');
  await db.batch(stmts);
  return json({ ok: true, added: stmts.length });
}

/* ------------------------------------------------------------------ router */

async function route(request, env, ctx) {
  const url = new URL(request.url);
  const p = url.pathname.replace(/\/+$/, '') || '/';
  const m = request.method;

  if (p === '/api/health' && m === 'GET') {
    return json({ ok: true, service: 'dend-xmas-api', notionBackup: !!env.NOTION_TOKEN, time: now() });
  }
  if (p === '/api/team/state' && m === 'GET') return handleTeamState(request, env, url);
  if (m === 'POST') {
    if (p === '/api/submit/reindeer') return handleSubmitReindeer(request, env, ctx, url);
    if (p === '/api/submit/aurora') return handleSubmitAurora(request, env, ctx, url);
    if (p === '/api/submit/santa') return handleSubmitSanta(request, env, ctx, url);
    if (p === '/api/submit/hideout') return handleSubmitHideout(request, env, ctx, url);
  }
  if (p === '/api/sleigh/snapshot' && m === 'GET') return handleSnapshot(env);
  if (p === '/api/hideout/lineup' && m === 'GET') return handleLineup(env);
  if (p === '/api/hidden-missions' && m === 'GET') {
    const state = await getState(env);
    const items = Array.isArray(state.hiddenMissions) && state.hiddenMissions.length === 6
      ? state.hiddenMissions
      : DEFAULT_HIDDEN_MISSIONS;
    return json({ ok: true, items, updatedAt: state.updatedAt });
  }

  if (p === '/api/admin/control' && m === 'POST') return handleControl(request, env, ctx, requireAdmin(request, env));
  if (p === '/api/admin/answers') return handleAnswers(request, env, url, requireAdmin(request, env));
  if (p === '/api/admin/score') return handleScore(request, env, url, requireAdmin(request, env));

  throw new HttpError(404, 'NOT_FOUND', '없는 경로입니다.');
}

export default {
  async fetch(request, env, ctx) {
    const cors = corsHeaders(request, env);
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    let res;
    try {
      res = await route(request, env, ctx);
    } catch (e) {
      if (e instanceof HttpError) {
        res = json({ ok: false, error: e.code, message: e.message, ...(e.extra || {}) }, e.status);
      } else {
        console.log('unhandled', e?.stack || e);
        res = json({ ok: false, error: 'SERVER', message: '서버 오류가 발생했습니다. 잠시 후 다시 시도하세요.' }, 500);
      }
    }
    for (const [k, v] of Object.entries(cors)) res.headers.set(k, v);
    return res;
  },
};
