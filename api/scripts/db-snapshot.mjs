#!/usr/bin/env node
/**
 * 원격 D1의 teams·answers 를 파일로 백업하고 그대로 되돌립니다. (QC 전후용, 내용은 출력하지 않음)
 *   node scripts/db-snapshot.mjs backup  [file]   → 기본 seed/snapshot.generated.json
 *   node scripts/db-snapshot.mjs restore [file]
 * restore 는 submissions·score_adjustments 도 비웁니다(QC 데이터 제거). 실데이터가 있을 때는 쓰지 마세요.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const mode = process.argv[2];
const file = process.argv[3] || join(here, '..', 'seed', 'snapshot.generated.json');
const DB = 'dend-xmas-db';

function d1(args) {
  return execFileSync('npx', ['wrangler', 'd1', 'execute', DB, '--remote', ...args], {
    cwd: join(here, '..'), encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 64 * 1024 * 1024,
  });
}
const query = (sql) => JSON.parse(d1(['--json', '--command', sql]))[0].results;
const lit = (v) => (v === null || v === undefined ? 'NULL' : typeof v === 'number' ? String(v) : `'${String(v).replace(/'/g, "''")}'`);

if (mode === 'backup') {
  const snap = {
    at: new Date().toISOString(),
    teams: query('SELECT id, name, token_hash, sleigh_color, avatars_json FROM teams ORDER BY id'),
    answers: query('SELECT id, round, item_key, accepted_json, piece_text, opened_at, locked_at, points FROM answers ORDER BY id'),
  };
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify(snap));
  console.log(`backup: teams ${snap.teams.length}, answers ${snap.answers.length}`);
} else if (mode === 'restore') {
  const snap = JSON.parse(readFileSync(file, 'utf8'));
  const sql = [
    'DELETE FROM submissions;',
    'DELETE FROM score_adjustments;',
    'DELETE FROM round_scores;',
    'DELETE FROM answers;',
    'DELETE FROM teams;',
    ...snap.teams.map((t) => `INSERT INTO teams (id, name, token_hash, sleigh_color, avatars_json) VALUES (${[t.id, t.name, t.token_hash, t.sleigh_color, t.avatars_json].map(lit).join(', ')});`),
    ...snap.answers.map((a) => `INSERT INTO answers (id, round, item_key, accepted_json, piece_text, opened_at, locked_at, points) VALUES (${[a.id, a.round, a.item_key, a.accepted_json, a.piece_text, a.opened_at, a.locked_at, a.points].map(lit).join(', ')});`),
  ].join('\n');
  const tmp = join(here, '..', 'seed', 'restore.generated.sql');
  writeFileSync(tmp, sql + '\n');
  d1(['--file', tmp]);
  const after = query('SELECT (SELECT COUNT(*) FROM teams) t, (SELECT COUNT(*) FROM answers) a, (SELECT COUNT(*) FROM submissions) s')[0];
  const ok = after.t === snap.teams.length && after.a === snap.answers.length && after.s === 0;
  console.log(`restore: teams ${after.t}/${snap.teams.length}, answers ${after.a}/${snap.answers.length}, submissions ${after.s} → ${ok ? 'OK' : 'MISMATCH'}`);
  if (!ok) process.exit(1);
} else {
  console.error('사용법: node scripts/db-snapshot.mjs backup|restore [file]');
  process.exit(1);
}
