-- 0004_round_scores.sql — 라운드 확정 점수 전용 공간 (1R 순위 점수)
-- 1R 은 문항 자동 점수 없이, 누적 정답 순위대로 1~4위 20/16/12/10 을 운영진이 확정한다.
-- 팀·라운드당 1행 (다시 확정하면 덮어쓰기 → 중복 지급 없음). 팀 총점의 해당 라운드 칸에 합산된다.

CREATE TABLE IF NOT EXISTS round_scores (
  team_id     INTEGER NOT NULL REFERENCES teams(id),
  round       TEXT    NOT NULL,             -- 현재는 'reindeer' 만 사용
  points      INTEGER NOT NULL DEFAULT 0,
  rank        INTEGER,                      -- 확정 당시 순위 (기록용)
  correct     INTEGER,                      -- 확정 당시 누적 정답 수 (기록용)
  updated_at  TEXT    NOT NULL,
  PRIMARY KEY (team_id, round)
);
