#!/usr/bin/env node
/**
 * D-1 루돌프 아바타 일괄 등록 (CLI 버전 · /admin "팀·아바타" 탭과 같은 기능)
 *
 *   node scripts/seed-avatars.mjs avatars.json
 *   → seed/avatars.generated.sql 생성
 *   → npx wrangler d1 execute dend-xmas-db --remote --file seed/avatars.generated.sql
 *
 * avatars.json 형식 (seed/avatars.example.json 참고)
 *   [ { "id": 1, "avatars": ["https://...png", "...", "...", "...", "..."] }, ... ]
 *   또는 { "1": ["https://...", ...], "2": [...] }
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const file = process.argv[2];
if (!file) {
  console.error('사용법: node scripts/seed-avatars.mjs avatars.json');
  process.exit(1);
}
const raw = JSON.parse(readFileSync(file, 'utf8'));
const list = Array.isArray(raw)
  ? raw
  : Object.entries(raw).map(([id, avatars]) => ({ id: Number(id), avatars }));

const esc = (s) => String(s).replace(/'/g, "''");
const lines = [];
for (const t of list) {
  const id = Number(t.id);
  if (!(id >= 1 && id <= 6)) { console.warn(`건너뜀: id ${t.id}`); continue; }
  const urls = (t.avatars || []).filter((u) => /^https?:\/\//.test(u)).slice(0, 5);
  if (urls.length !== 5) console.warn(`⚠️  ${id}팀 아바타 ${urls.length}개 (5개 권장)`);
  lines.push(`UPDATE teams SET avatars_json = '${esc(JSON.stringify(urls))}' WHERE id = ${id};`);
}
const here = dirname(fileURLToPath(import.meta.url));
const outDir = join(here, '..', 'seed');
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, 'avatars.generated.sql'), lines.join('\n') + '\n');
console.log(`✅ seed/avatars.generated.sql (${lines.length}팀)`);
console.log('   적용: npx wrangler d1 execute dend-xmas-db --remote --file seed/avatars.generated.sql');
