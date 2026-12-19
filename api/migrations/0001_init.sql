-- 0001_init.sql — DEND 2026 크리스마스 게임 엔진 기본 4테이블
-- (2단계 명세 2-A 기준. 이미 원격 D1에 적용된 0001_init.sql과 구조가 다르면 README의 "기존 0001과 맞추기"를 참고)

CREATE TABLE IF NOT EXISTS teams (
  id            INTEGER PRIMARY KEY CHECK (id BETWEEN 1 AND 6),
  name          TEXT    NOT NULL,
  token_hash    TEXT    UNIQUE,             -- SHA-256(hex) of team token. 원문 토큰은 저장하지 않음
  sleigh_color  TEXT    NOT NULL DEFAULT '#e5484d',
  avatars_json  TEXT    NOT NULL DEFAULT '[]'  -- 팀원 5인 루돌프 아바타 URL 배열 (D-1 시딩)
);

CREATE TABLE IF NOT EXISTS answers (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  round          TEXT NOT NULL CHECK (round IN ('reindeer','aurora','santa')),
  item_key       TEXT NOT NULL,             -- reindeer: q1~q11 / aurora: main / santa: h1~h5
  accepted_json  TEXT NOT NULL DEFAULT '[]',-- 복수 정답 표기 배열
  piece_text     TEXT,                      -- 산타 집 2글자 조각
  UNIQUE (round, item_key)
);

CREATE TABLE IF NOT EXISTS submissions (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  team_id     INTEGER NOT NULL REFERENCES teams(id),
  round       TEXT    NOT NULL CHECK (round IN ('reindeer','aurora','santa','hideout')),
  item_key    TEXT    NOT NULL,
  raw_answer  TEXT,
  is_correct  INTEGER NOT NULL DEFAULT 0,
  rank        INTEGER,                      -- 원자적 선착순 등수 (aurora / santa / hideout)
  points      INTEGER NOT NULL DEFAULT 0,
  note        TEXT,                         -- 은신처 한마디
  created_at  TEXT    NOT NULL
);

-- 팀·라운드·문항당 정답은 1건만 → 동시 제출 시 중복 정답/중복 등수 원천 차단
CREATE UNIQUE INDEX IF NOT EXISTS ux_submissions_correct
  ON submissions (team_id, round, item_key) WHERE is_correct = 1;
CREATE INDEX IF NOT EXISTS ix_submissions_round
  ON submissions (round, item_key, is_correct);
CREATE INDEX IF NOT EXISTS ix_submissions_team
  ON submissions (team_id, round);

CREATE TABLE IF NOT EXISTS score_adjustments (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  team_id     INTEGER NOT NULL REFERENCES teams(id),
  category    TEXT    NOT NULL DEFAULT 'manual',  -- icebreaking | bonus | manual
  delta       INTEGER NOT NULL,
  reason      TEXT,
  created_at  TEXT    NOT NULL
);
CREATE INDEX IF NOT EXISTS ix_adjust_team ON score_adjustments (team_id);
