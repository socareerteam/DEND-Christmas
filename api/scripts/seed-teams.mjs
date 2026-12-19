#!/usr/bin/env node
/**
 * 6팀 초기 토큰 시딩
 *
 *   node scripts/seed-teams.mjs [--app https://dend-xmas-app.pages.dev] [--names "산타익스프레스,루돌프특공대,..."]
 *   → seed/teams.generated.sql 생성 + 노션 복붙용 임베드 URL 6줄 출력(seed/team-urls.generated.txt)
 *   → npx wrangler d1 execute dend-xmas-db --remote --file seed/teams.generated.sql
 *
 * 원문 토큰은 이 출력에서만 볼 수 있습니다. D1에는 SHA-256 해시만 저장됩니다.
 * 생성 파일(*.generated.*)은 .gitignore 처리되어 깃에 올라가지 않습니다.
 */
import { createHash, randomBytes } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
const opt = (name, def) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : def;
};

const app = (opt('app', process.env.APP_ORIGIN || 'https://dend-xmas-app.pages.dev')).replace(/\/$/, '');
const names = (opt('names', '') || '').split(',').map((s) => s.trim()).filter(Boolean);
const colors = ['#e5484d', '#30a46c', '#0090ff', '#f5a524', '#8e4ec6', '#12a594'];

const esc = (s) => String(s).replace(/'/g, "''");
const lines = [];
const urls = [];
for (let id = 1; id <= 6; id++) {
  const token = randomBytes(18).toString('base64url'); // 24자
  const hash = createHash('sha256').update(token).digest('hex');
  const name = names[id - 1] || `${id}팀`;
  lines.push(
    `INSERT INTO teams (id, name, token_hash, sleigh_color) VALUES (${id}, '${esc(name)}', '${hash}', '${colors[id - 1]}')\n` +
    `  ON CONFLICT(id) DO UPDATE SET token_hash = excluded.token_hash${names.length ? ', name = excluded.name' : ''};`,
  );
  urls.push(`${id}팀 (${name}): ${app}/team?t=${token}`);
}

const here = dirname(fileURLToPath(import.meta.url));
const outDir = join(here, '..', 'seed');
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, 'teams.generated.sql'), `-- generated ${new Date().toISOString()}\n${lines.join('\n')}\n`);
writeFileSync(join(outDir, 'team-urls.generated.txt'), urls.join('\n') + '\n');

console.log('\n✅ seed/teams.generated.sql 생성 완료');
console.log('   적용: npx wrangler d1 execute dend-xmas-db --remote --file seed/teams.generated.sql\n');
console.log('📋 노션 팀 페이지 /embed 용 URL (이 화면에서만 표시됨 · seed/team-urls.generated.txt 에도 저장)\n');
console.log(urls.join('\n'));
console.log('\n⚠️  SQL을 원격 D1에 적용해야 위 URL이 동작합니다. 다시 실행하면 토큰이 모두 바뀝니다.\n');
