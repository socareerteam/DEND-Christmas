# 발표 HTML 연동 키트 · 1페이지 가이드

> 바로 눌러보는 예제: https://dend-xmas-app.pages.dev/deck-example (진행자 키 입력 후 ←/→ 로 슬라이드 이동). 소스는 `app/public/deck-example.html` — 버튼과 iframe 부분만 복사해서 쓰면 됩니다.

진행자 발표 슬라이드(16:9 HTML)에서 게임을 진행하는 방법입니다.

## 1. SDK 불러오기 (슬라이드 HTML `</body>` 바로 앞)

```html
<script src="https://dend-xmas-app.pages.dev/xmas-deck-sdk.js"></script>
<script>
  XmasDeck.init({
    apiBase: 'https://dend-xmas-api.socareerteam.workers.dev',
    key: '여기에 진행자 키',   // PRESENTER_SECRET (없으면 ADMIN_SECRET)
  });
</script>
```

> 키가 들어간 슬라이드 파일은 외부에 공유하지 마세요. `PRESENTER_SECRET`을 쓰면 이 키로는 진행 제어만 가능하고 점수 수정·정답 조회·초기화는 막혀 있습니다.

## 2. 버튼 연결 (HTML 속성만 붙이면 끝)

```html
<!-- 슬라이드 A · 1R 순록 퀴즈 -->
<button data-xmas="openRound" data-arg="reindeer">1R 시작</button>
<button data-xmas="openQuestion" data-arg="q3">▶ Q3 열기</button>
<button data-xmas="lockAndReveal" data-arg="q3" data-reveal="#ans-q3" data-board="#board-q3">🔒 마감 & 정답 공개</button>
<button data-xmas="lockAndReveal" data-arg="aurora" data-reveal="#ans-2r" data-board="#board-2r">🔒 2R 마감 & 정답 공개</button>
<button data-xmas="lockAndReveal" data-arg="santa" data-reveal="#ans-3r" data-board="#board-3r">🔒 3R 마감 & 정답 공개</button>
<div id="ans-q3"></div>     <!-- 마감 시 정답이 여기에 표시 -->
<div id="board-q3"></div>   <!-- 마감 시 6팀 답안 + ✅ 정답 / ❌ 오답 / — 미제출 카드가 동시에 표시 -->

<!-- 2R · 3R 시작 -->
<button data-xmas="openRound" data-arg="aurora">2R 오로라 시작</button>
<button data-xmas="openRound" data-arg="santa">3R 산타 마을 시작</button>
<button data-xmas="startTimer" data-arg="15">⏰ 15분 타이머</button>

<!-- 슬라이드 B · 라운드 종료 썰매 출발 -->
<button data-xmas="triggerSleigh" data-arg="2R 오로라 언덕 종료">🚀 썰매 출발</button>

<!-- 게임 종료 -->
<button data-xmas="openRound" data-arg="ended">게임 종료</button>
```

버튼을 누르면 오른쪽 아래에 성공/실패 알림이 뜹니다. 클릭이 슬라이드 넘김으로 이어지지 않도록 처리되어 있습니다.

## 3. 화면 임베드

```html
<!-- 슬라이드 B · 썰매 경주 (프로젝터용) -->
<iframe src="https://dend-xmas-app.pages.dev/sleigh?mode=tv"
        style="width:100%;aspect-ratio:16/9;border:0"></iframe>

<!-- 슬라이드 C · 은신처 선착순 라인업 -->
<iframe src="https://dend-xmas-app.pages.dev/lineup"
        style="width:100%;aspect-ratio:16/9;border:0"></iframe>
```

- 썰매는 `triggerSleigh` 후 최대 3초 안에 주행을 시작합니다. 같은 순간 노션 메인(`/sleigh?mode=embed`)도 같은 스냅샷으로 주행합니다.
- 썰매 화면에서 `R` 키를 누르면 마지막 주행을 다시 재생합니다(iframe을 한 번 클릭한 뒤).

## 4. JS로 직접 호출하고 싶다면

```js
await XmasDeck.openQuestion('q3');
const r = await XmasDeck.lockQuestion('q3'); // r.reveal = 정답, r.submissions = 6팀 [{name, color, answer, correct}]
XmasDeck.renderBoard('#board-q3', r.submissions); // 카드 직접 그리기
await XmasDeck.triggerSleigh('1R 순록 마을 종료');
```

## 5. 장애 시

- 버튼이 실패하면 운영팀이 `/admin`에서 같은 동작(문항 열기·마감·썰매 출발)을 누르면 됩니다.
- 임베드 화면이 안 뜨면 운영팀 기기의 `/admin` → **📽 비상 점수표**를 프로젝터로 띄웁니다.
- 슬라이드를 파일(`file://`)로 열어도 동작합니다. 로컬 웹서버(`localhost`)로 열어도 됩니다.

## 마감 & 정답 공개 (1R·2R·3R 공통)
- `lockAndReveal` 하나로 통일했습니다. 누르는 즉시 제출이 막히고, 각 팀 [답안 제출 창]에 `📢 정답: …`이 표시됩니다.
- `data-arg`: `q1`~`q11`(1R 문항) · `aurora`(2R) · `santa`(3R) · 비우면 현재 라운드 기준.
- 타이머(`startTimer`)가 0이 되면 마감과 똑같이 제출이 막힙니다. 정답 공개는 마감 & 정답 공개 버튼을 눌렀을 때 됩니다.
