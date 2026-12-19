-- 0002_round_control.sql — 마감·개방 판정을 D1(강한 일관성)에서 하기 위한 컬럼
-- KV game:state 는 화면 표시용 캐시로만 쓰고, 제출 허용 여부는 이 컬럼으로 판정한다.
--   opened_at : 문항/라운드가 열린 시각 (NULL이면 아직 안 열림 → 제출 403)
--   locked_at : 마감 시각 (NULL이 아니면 마감 → 제출 403)
--   points    : 문항별 점수 (NULL이면 game:state.scoring 기본값 사용)

ALTER TABLE answers ADD COLUMN opened_at TEXT;
ALTER TABLE answers ADD COLUMN locked_at TEXT;
ALTER TABLE answers ADD COLUMN points INTEGER;
