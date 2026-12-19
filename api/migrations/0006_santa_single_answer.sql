-- 0006_santa_single_answer.sql — 3R 산타 마을: 5개 집 정답(h1~h5) → 최종 정답 1개(main)
-- 정답을 맞히면 은신처로 이동. 은신처 제출 조건 = 3R 정답 확인.
DELETE FROM submissions WHERE round = 'santa' AND item_key <> 'main';
DELETE FROM answers WHERE round = 'santa' AND item_key <> 'main';
INSERT OR IGNORE INTO answers (round, item_key, accepted_json) VALUES ('santa', 'main', '[]');
