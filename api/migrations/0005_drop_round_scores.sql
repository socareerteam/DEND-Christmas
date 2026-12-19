-- 0005_drop_round_scores.sql — 1R 순위 점수 방식 폐기 (1R 은 문항당 2점 · Q11 5점 자동 누적)
-- 0004 에서 만든 round_scores 를 지워 D1 을 명세대로 4테이블로 되돌린다.
DROP TABLE IF EXISTS round_scores;
