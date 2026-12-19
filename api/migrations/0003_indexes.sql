-- 0003_indexes.sql — 원격에 먼저 적용된 0001 에 빠져 있던 인덱스 보강 (모두 IF NOT EXISTS, 반복 적용해도 안전)

-- 팀·라운드·문항당 정답 1건 → 동시 제출 시 중복 정답/중복 등수 차단 (원자적 선착순의 핵심)
CREATE UNIQUE INDEX IF NOT EXISTS ux_submissions_correct
  ON submissions (team_id, round, item_key) WHERE is_correct = 1;
CREATE INDEX IF NOT EXISTS ix_submissions_round ON submissions (round, item_key, is_correct);
CREATE INDEX IF NOT EXISTS ix_submissions_team  ON submissions (team_id, round);

-- 정답지 upsert(ON CONFLICT(round, item_key)) 대상
CREATE UNIQUE INDEX IF NOT EXISTS ux_answers_round_item ON answers (round, item_key);

-- 팀 토큰 해시 조회
CREATE UNIQUE INDEX IF NOT EXISTS ux_teams_token_hash ON teams (token_hash);

CREATE INDEX IF NOT EXISTS ix_adjust_team ON score_adjustments (team_id);
