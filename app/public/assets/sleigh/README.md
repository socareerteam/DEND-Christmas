# 썰매 현황판 레이어 교체 가이드 (디자이너용)

이 폴더에 아래 파일명으로 덮어쓰고 `main`에 푸시하면 코드 수정 없이 바로 반영됩니다.
파일이 없으면 자동으로 임시 플레이스홀더가 그려지므로, 일부만 먼저 넣어도 됩니다.

| 파일 | 크기 권장 | 설명 |
|---|---|---|
| `bg.webp` | 1600×900 (16:9) | 3D 점토 눈밭 배경. 지평선 높이는 config `track.horizonY` 와 맞춰 주세요 |
| `sleigh-1.png` ~ `sleigh-6.png` | 500×340 (투명 PNG) | 팀별 썰매. 화면에서는 250×170 비율로 그려집니다 |
| `flag-1.png` ~ `flag-6.png` | 128×192 (투명 PNG) | 팀별 깃발 |
| `default-rudolph.svg` | 정사각형 SVG/PNG | 아바타가 없거나 안 열릴 때 쓰는 기본 루돌프 (지금은 임시 그림) |
| `sleigh-config.json` | - | 좌표·크기·속도 설정 |

## sleigh-config.json 주요 값

- `direction`: `forward`(기본, 지평선에서 출발 → 점수가 오를수록 앞쪽으로 다가옴) / `horizon`(앞에서 출발 → 지평선으로 멀어짐)
- `track.startY` / `track.horizonY`: 앞쪽 줄·지평선 높이 (화면 위 0 → 아래 1). forward면 startY가 결승선
- `track.minScale` / `maxScale`: 지평선/앞쪽에서의 썰매 크기 배율
- `track.convergence`: 지평선으로 갈수록 레인이 가운데로 모이는 정도 (0~1)
- `lanes`: 6팀 출발 레인의 가로 위치 (0~1)
- `sleigh.width/height`: 썰매 기준 크기(px, 1600×900 무대 기준)
- `avatarSlots`: 루돌프 아바타 5명 탑승 위치. 썰매 이미지 안에서의 비율 좌표(x, y는 중심, size는 썰매 너비 대비 지름)
- `flag.x/y`: 깃발 기둥 아래 끝 위치(썰매 이미지 기준 비율)
- `sleighs[].avatarSlots`, `sleighs[].flag`: 특정 팀 썰매만 위치가 다를 때 덮어쓰기
- `durationMs`: 주행 시간(ms)
- `scoreMax`: 결승선에 해당하는 점수. 현재 **200 고정** (예상 만점 170 + 보너스 여유). `"auto"`로 하면 1등 기준 자동
- `assets.*`: 파일명을 바꾸면 그 파일을 씀. `.png`, `.webp`, `.svg` 모두 가능 (예: `"sleigh": "sleigh-{id}.svg"`)
- `assets.defaultAvatar`: 기본 루돌프 파일명. 이 파일도 없으면 🦌 글자로 표시

## 확인 방법

`/sleigh?demo=1&mode=tv` 를 열면 서버 없이 가짜 점수로 주행이 반복됩니다. 좌표를 바꾸고 새로고침해서 확인하세요.
