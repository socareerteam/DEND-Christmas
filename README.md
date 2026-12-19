# DEND 2026 크리스마스 — 노션타클로스의 우당탕탕 크리스마스 선물 대소동

게임 엔진(제출·채점·점수·순위·현황판)을 Cloudflare 무료 플랜(0원)으로 구축한 저장소입니다.
참가자는 노션 팀 페이지에서 협업하고, 답안 제출·채점·선착순·썰매 경주는 이 시스템이 처리합니다.

| 구성 | 위치 | 배포 주소 |
|---|---|---|
| Worker API (`dend-xmas-api`) | `api/` | https://dend-xmas-api.socareerteam.workers.dev |
| 통합 웹앱 5라우트 (`dend-xmas-app`) | `app/public/` | https://dend-xmas-app.pages.dev |
| 발표 HTML 연동 SDK | `app/public/xmas-deck-sdk.js` | https://dend-xmas-app.pages.dev/xmas-deck-sdk.js |
| 발표 연동 가이드 | `docs/DECK-GUIDE.md` | |
| 썰매 레이어 교체 가이드 | `app/public/assets/sleigh/README.md` | |

## 구조

```
노션(참가자 협업) ──임베드──▶ /team?t=<팀토큰>  ─┐
노션 메인 페이지 ──임베드──▶ /sleigh?mode=embed ├─▶ Worker API ─▶ D1 (정답·제출·점수·순위 원본)
발표 슬라이드  ──SDK·임베드▶ /sleigh?mode=tv, /lineup │            └▶ KV (game:state, sleigh:snapshot)
운영팀 별도 기기 ─────────▶ /admin ─────────────┘            └▶ (선택) 노션 백업 DB 2종
```

- 정답·제출·점수·순위의 단일 원본은 **D1**. 문항 개방/마감 판정도 D1(`answers.opened_at/locked_at`)에서 하므로 마감 직후 제출이 통과하지 않습니다.
- **KV**는 2개 키만 씁니다. `game:state`(현재 라운드·문항·카운트다운·점수설정 등 표시용 캐시), `sleigh:snapshot`(썰매 출발 트리거 때만 박제).
- 선착순 등수는 `INSERT … SELECT COUNT(*)+1` 단일 쿼리 + 부분 UNIQUE 인덱스로 원자적으로 확정합니다.
- 정답은 운영진 API 외에는 어떤 응답에도 내려가지 않습니다. 1R은 마감 전까지 정오도 공개하지 않습니다.
- `NOTION_TOKEN`이 없으면 노션 백업은 건너뛰고, 게임은 D1+KV만으로 동작합니다.

## 웹앱 라우트

| 라우트 | 용도 |
|---|---|
| `/team?t=<token>` | 노션 팀 페이지 `[답안 제출 창]`. 라운드에 따라 1R 문항 / 2R 추리 / 3R 최종 정답 입력란으로 자동 전환, 3R 정답 시 같은 창에서 은신처로 이동 (오답은 즉시 표시). 1R·2R·3R 모두 "마감 & 정답 공개" 후 정답 표시, 타이머 종료 시 제출 마감 |
| `/sleigh?mode=embed` / `?mode=tv` | 2.5D 원근 썰매 경주. 스냅샷 version 상승 시에만 주행. `?demo=1` 서버 없이 시연, `R` 키 재생 |
| `/hideout?t=<token>` | 최종 은신처 1클릭 제출 (서버에서 3R 정답 재검증) |
| `/lineup` | 은신처 선착순 1~6등 실시간 보드 (16:9) |
| `/admin` | 운영팀 콘솔: 진행 제어, +10/보정, 정답지 CRUD, 실시간 로그, 비상 점수표, 아바타 등록, 링크 재발급, 리허설 초기화 |

## API (9개 엔드포인트)

| Method | Endpoint | 인증 | 내용 |
|---|---|---|---|
| GET | `/api/team/state` | `?t=` 또는 `X-Team-Token` | 활성 라운드, 1R 문항 상태, 2R 결과, 3R 조각, 은신처 상태 |
| POST | `/api/submit/reindeer` | 팀 토큰 | `{item_key, answer}` 마감 시 403. 마감 전까지 재제출 = 수정 |
| POST | `/api/submit/aurora` | 팀 토큰 | `{answer}` 오답 즉시 재제출 가능, 정답 시 원자적 등수 |
| POST | `/api/submit/santa` | 팀 토큰 | `{answer}` 단일 정답 · 정답 시 `unlockHideout`, 오답 시 `correct:false` |
| POST | `/api/submit/hideout` | 팀 토큰 | `{note}` 3R 정답 재검증 → 원자적 최종 등수 |
| GET | `/api/sleigh/snapshot` | 공개 | 썰매 스냅샷 (`version, roundLabel, teams[prev, score, rank, avatars]`) |
| GET | `/api/hideout/lineup` | 공개 | 은신처 도착 순위, 카운트다운 |
| POST | `/api/admin/control` | `X-Admin-Key` | `action`: setRound, openQuestion, lockQuestion, unlockQuestion, lockRound, triggerSleigh, setDeadline, setSubmissionsOpen, setScoring, setTeams, rotateToken, revokeAllTokens, resetGame, getState |
| GET·POST·DELETE | `/api/admin/answers`, `/api/admin/score` | `X-Admin-Key` | 정답지 CRUD / 점수·보정 조회·기록·취소 |

`/api/health`는 상태 확인용 추가 경로입니다.

진행자 키(`PRESENTER_SECRET`)는 `setRound, openQuestion, lockQuestion, lockRound, triggerSleigh, setDeadline`만 허용됩니다.

## 로컬 실행

```bash
cd api
npm install
printf 'ADMIN_SECRET=local-admin-secret\nPRESENTER_SECRET=local-presenter\n' > .dev.vars
npm run db:migrate:local
node scripts/seed-teams.mjs --app http://localhost:8788
npx wrangler d1 execute dend-xmas-db --local --file seed/teams.generated.sql
npx wrangler d1 execute dend-xmas-db --local --file seed/answers.sample.sql
npm run dev                                    # API → http://localhost:8787

# 다른 터미널
npx wrangler pages dev ../app/public --port 8788   # 웹앱 → http://localhost:8788
npm run test:qa                                     # QA 자동 테스트
```

## 가장 빠른 세팅 (CLI 없이 GitHub만으로)

1. Cloudflare 대시보드 → My Profile → API Tokens → Create Token → "Edit Cloudflare Workers" 템플릿 + 권한 추가(D1 Edit, Cloudflare Pages Edit) → 계정 `socareer team` 선택
2. GitHub 저장소 → Settings → Secrets and variables → Actions → New repository secret
   - `CLOUDFLARE_API_TOKEN` = 1에서 만든 토큰
   - `CLOUDFLARE_ACCOUNT_ID` = `ce62f0b07a62b4fc53cf60170e5ec6ed`
   - `ADMIN_SECRET` = 운영진 키 (길고 추측하기 어려운 문자열)
   - (선택) `PRESENTER_SECRET`, `NOTION_TOKEN`, `NOTION_SCORE_DB_ID`, `NOTION_LOG_DB_ID`
3. Actions 탭 → Deploy → Run workflow (이후로는 `main` 푸시마다 자동)
4. `https://dend-xmas-app.pages.dev/admin` 접속 → 팀·아바타·링크 탭 → 1~6팀 **재발급** → 표시된 URL 6줄을 노션 팀 페이지에 임베드
5. 정답지 탭에서 정답 입력

> 저장소가 **Public**입니다. 정답·토큰·키는 절대 커밋하지 마세요. (정답은 `/admin`에서만 입력)

## 최초 1회 세팅 — CLI 방식 (socareer team 계정)

### 1) Secrets 등록
```bash
cd api
npx wrangler secret put ADMIN_SECRET          # 필수 (/admin + 발표 SDK)
npx wrangler secret put PRESENTER_SECRET      # 선택 (발표 SDK 전용, 진행 제어만 가능)
# 선택: 노션 백업
npx wrangler secret put NOTION_TOKEN
npx wrangler secret put NOTION_SCORE_DB_ID
npx wrangler secret put NOTION_LOG_DB_ID
```

### 2) D1 마이그레이션
```bash
npx wrangler d1 migrations apply dend-xmas-db --remote
```

> **기존 `0001_init.sql`과 맞추기** — 원격 D1에 이미 `0001_init.sql`(4테이블)이 적용되어 있습니다.
> 이 저장소의 `0001_init.sql`과 컬럼이 같으면 그대로 두고 `0002`만 적용됩니다.
> 다르면: 테이블에 데이터가 없는 경우 `DROP TABLE` 후 다시 적용하는 것이 가장 깔끔합니다.
> `npx wrangler d1 execute dend-xmas-db --remote --command "PRAGMA table_info(answers)"`로 확인하세요.

### 3) 6팀 토큰 시딩 → 노션 임베드 URL 6줄
```bash
node scripts/seed-teams.mjs --names "산타익스프레스,루돌프특공대,눈꽃썰매,..."   # 팀명 생략 가능
npx wrangler d1 execute dend-xmas-db --remote --file seed/teams.generated.sql
cat seed/team-urls.generated.txt     # 노션 각 팀 페이지 /embed 에 붙여넣기
```
원문 토큰은 이 파일에만 있고 D1에는 해시만 저장됩니다. 파일은 깃에 올라가지 않습니다(`.gitignore`). 잃어버리면 `/admin` → 팀·아바타·링크 → 재발급.

### 4) 정답지 입력
`/admin` → 정답지 탭에서 입력 (재배포 불필요). 리허설용 샘플: `seed/answers.sample.sql`.

### 5) 배포
- **자동(권장)**: GitHub `Settings → Secrets and variables → Actions`에 `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`를 등록하면 `main` 푸시 때 `.github/workflows/deploy.yml`이 Worker(마이그레이션 포함)와 Pages를 배포합니다. Variables에 `API_BASE`를 넣으면 웹앱 `config.js`에 주입됩니다.
  - API 토큰 권한: Workers Scripts Edit, D1 Edit, Workers KV Storage Edit, Cloudflare Pages Edit
- **수동**:
  ```bash
  cd api && npx wrangler deploy
  npx wrangler pages deploy ../app/public --project-name dend-xmas-app --branch main
  ```

## D-1 루돌프 아바타 등록
- `/admin` → 팀·아바타·링크 탭에서 팀별 URL 5개 입력 또는 JSON 일괄 붙여넣기
- 또는 CLI: `node scripts/seed-avatars.mjs avatars.json` → `seed/avatars.generated.sql` 원격 적용 (형식: `seed/avatars.example.json`)

## 금요일 썰매 레이어 교체
`app/public/assets/sleigh/`에 `bg.webp`, `sleigh-1~6.png`, `flag-1~6.png`를 덮어쓰고 푸시하면 끝입니다. 좌표는 `sleigh-config.json`. 자세한 내용은 같은 폴더 `README.md`.

## 점수 규칙
`/admin` → 점수 설정 탭에서 변경합니다 (확정안 · 만점 175 = 1R 25 + 2R 40 + 은신처 100 + 아이스 10).

| 항목 | 기본값 | 설정 위치 |
|---|---|---|
| 1R | 정답마다 자동 누적: Q1~Q10 각 2점, Q11 5점 (만점 25) | 점수 설정(문항당 · 문항별 예외) 또는 정답지의 문항 점수 칸 |
| 2R 1~6등 | 40, 35, 30, 25, 20, 15 | 점수 설정 |
| 3R 집당 | 0 | 기본값 또는 정답지의 집별 점수 |
| 은신처 1~6등 | 100, 90, 80, 70, 60, 50 | 점수 설정 |
| 아이스브레이킹 | +10 | `/admin` 점수표 버튼 |

팀 총점 = `1R(현재 규칙으로 계산) + 2R·3R·은신처 SUM(submissions.points) + SUM(score_adjustments.delta)`

**순위 규칙**: 2R·은신처는 정답을 먼저 낸 순서가 곧 등수입니다(동시 제출도 원자적 확정). `/admin` 1R 집계판의 참고 순위는 ① 1R 점수 → ② 같으면 먼저 제출한 팀(맞힌 문항마다 문항 열림부터 최종 제출까지 걸린 시간의 합이 작은 팀) → ③ 팀 번호 순입니다.

## 무료 플랜 한도 메모
Workers Paid($5/월) 결제로 요청 한도를 해소해 조회 주기를 2초(팀·썰매·라인업)로 줄였습니다. 탭이 안 보이면 조회를 멈춥니다. `/admin` → 점수 설정에서 1초~ 조정 가능합니다. 무료 플랜으로 돌아가면(하루 10만 건) 주기를 5초 이상으로 늘리세요.

## 노션 백업 (선택)
`NOTION_TOKEN`, `NOTION_SCORE_DB_ID`, `NOTION_LOG_DB_ID` 설정 시 `ctx.waitUntil()`로 단방향 비동기 복사합니다. 실패해도 게임에는 영향이 없습니다. 노션 DB에 아래 속성이 있어야 합니다.

- 팀 점수 DB: `팀`(제목), `총점`, `1R`, `2R`, `3R`, `은신처`, `보정`(숫자), `갱신시각`(날짜) — 썰매 출발 트리거 때 갱신
- 통합 미션 제출 로그 DB: `제목`(제목), `팀`(텍스트), `라운드`(선택), `문항`(텍스트), `정답여부`(체크박스), `등수`, `점수`(숫자), `제출시각`(날짜)

## GitHub Actions 워크플로

| 이름 | 실행 | 내용 |
|---|---|---|
| Deploy | `main` 푸시 자동 / 수동 | D1 마이그레이션 → Worker 배포 → Secrets 동기화 → Pages 배포 |
| DB Check | 수동 | 원격 D1 테이블 구조·인덱스·행 수 (데이터 내용은 출력 안 함) |
| Remote QA | 수동 (`RUN-QA` 입력) | 실서버 QA 4항목 → 테스트 데이터 전부 삭제. 실데이터가 있으면 실행 거부 |
| Seed Production | 수동 | 6팀 토큰 **해시**만 받아 등록 + 정답지 빈 칸 17개 생성 |

## QA (필수 4항목)
`npm run test:qa` — 로컬에서 23개 항목 통과 확인.
1. 6팀 동시 제출(팀당 3중 동시 요청) 오로라·은신처 각 15회 반복 → 중복 0건, 등수 1~6 정확
2. 순록 문항 마감 직후 제출 403, 마감 경합 중 마감 이후 저장 0건
3. 썰매 출발 트리거 → `tv`·`embed` 동일 스냅샷 version 상승
4. `NOTION_TOKEN` 미설정 상태에서 전체 흐름 동작

> 원격에서 실행하면 `resetGame`으로 데이터가 초기화됩니다. 행사 당일에는 실행하지 마세요.

## 행사 운영 체크
- 리허설 후 `/admin` → 점수 설정·초기화 → **리허설 데이터 초기화**
- 행사 종료 후 `/admin` → **모든 팀 링크 무효화**
