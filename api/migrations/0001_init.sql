-- 0001_init.sql — 원격 D1(dend-xmas-db)에 최초 적용된 4테이블 구조와 동일하게 맞춘 버전
-- (원격에는 이미 적용됨 · 로컬 개발/새 환경에서만 실행됨)
-- opened_at / locked_at / points 컬럼은 0002, 인덱스는 0003 에서 추가

CREATE TABLE IF NOT EXISTS teams (
  id            INTEGER PRIMARY KEY,
  name          TEXT NOT NULL,
  token_hash    TEXT UNIQUE NOT NULL,
  sleigh_color  TEXT NOT NULL DEFAULT '#D94B38',
  avatars_json  TEXT NOT NULL DEFAULT '[]'
);

CREATE TABLE IF NOT EXISTS answers (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  round          TEXT NOT NULL CHECK (round IN ('reindeer', 'aurora', 'santa')),
  item_key       TEXT NOT NULL,
  accepted_json  TEXT NOT NULL,
  piece_text     TEXT,
  UNIQUE (round, item_key)
);

CREATE TABLE IF NOT EXISTS submissions (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  team_id     INTEGER NOT NULL REFERENCES teams(id),
  round       TEXT NOT NULL CHECK (round IN ('reindeer', 'aurora', 'santa', 'hideout')),
  item_key    TEXT NOT NULL,
  raw_answer  TEXT NOT NULL DEFAULT '',
  is_correct  INTEGER NOT NULL DEFAULT 0 CHECK (is_correct IN (0, 1)),
  rank        INTEGER,
  points      INTEGER NOT NULL DEFAULT 0,
  note        TEXT,
  created_at  TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS score_adjustments (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  team_id     INTEGER NOT NULL REFERENCES teams(id),
  category    TEXT NOT NULL CHECK (category IN ('icebreaking', 'bonus', 'fix')),
  delta       INTEGER NOT NULL,
  reason      TEXT NOT NULL DEFAULT '',
  created_at  TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
