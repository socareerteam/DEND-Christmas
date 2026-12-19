-- 정답지 샘플 (리허설·로컬 테스트용 자리표시 값)
-- 실제 정답은 행사 직전 /admin "정답지" 탭에서 입력/수정하세요. (재배포 불필요)
-- 실제 정답을 이 파일에 적어 깃에 올리지 마세요.

INSERT INTO answers (round, item_key, accepted_json, piece_text) VALUES
  ('reindeer','q1','["정답1"]',NULL),
  ('reindeer','q2','["정답2"]',NULL),
  ('reindeer','q3','["정답3"]',NULL),
  ('reindeer','q4','["정답4"]',NULL),
  ('reindeer','q5','["정답5"]',NULL),
  ('reindeer','q6','["정답6"]',NULL),
  ('reindeer','q7','["정답7"]',NULL),
  ('reindeer','q8','["정답8"]',NULL),
  ('reindeer','q9','["정답9"]',NULL),
  ('reindeer','q10','["정답10"]',NULL),
  ('reindeer','q11','["정답11"]',NULL),
  ('aurora','main','["오로라정답","오로라 정답"]',NULL),
  ('santa','h1','["과자"]','no'),
  ('santa','h2','["주차"]','ti'),
  ('santa','h3','["트리"]','on'),
  ('santa','h4','["호두"]','sa'),
  ('santa','h5','["스크루지"]','nt')
ON CONFLICT(round, item_key) DO NOTHING;
