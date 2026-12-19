// 배포 시 GitHub Actions 가 이 파일을 저장소 변수 API_BASE 값으로 덮어씁니다.
// 로컬 개발 기본값: wrangler dev (http://localhost:8787)
window.XMAS_CONFIG = {
  API_BASE: (location.hostname === 'localhost' || location.hostname === '127.0.0.1')
    ? 'http://localhost:8787'
    : 'https://dend-xmas-api.socareerteam.workers.dev',
};
