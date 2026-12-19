/*!
 * xmas-deck-sdk.js — 발표 HTML 슬라이드 ↔ dend-xmas-api 연동 헬퍼
 *
 *   <script src="https://dend-xmas-app.pages.dev/xmas-deck-sdk.js"></script>
 *   <script>
 *     XmasDeck.init({ apiBase: 'https://dend-xmas-api.socareerteam.workers.dev', key: '진행자 키' });
 *   </script>
 *
 *   함수 (모두 Promise 반환)
 *     XmasDeck.openRound('reindeer' | 'aurora' | 'santa' | 'lobby' | 'ended')
 *     XmasDeck.openQuestion('q3')            // 1R 문항 열기 (라운드도 1R로 전환)
 *     XmasDeck.lockQuestion('q3')            // 1R 문항 마감 & 정답 공개 → { reveal, correctTeams }
 *     XmasDeck.lockRound('aurora')           // 라운드 전체 마감
 *     XmasDeck.triggerSleigh('2R 오로라 언덕 종료')  // 썰매 출발 (스냅샷 version +1)
 *     XmasDeck.startTimer(10) / XmasDeck.clearTimer()  // 카운트다운 (라인업·팀 화면 공통)
 *
 *   버튼 자동 연결 (코드 없이 HTML 속성만)
 *     <button data-xmas="openQuestion" data-arg="q3">▶ 문항 열기</button>
 *     <button data-xmas="lockQuestion" data-arg="q3" data-reveal="#answer-q3">🔒 마감 & 정답 공개</button>
 *     <button data-xmas="triggerSleigh" data-arg="1R 순록 마을 종료">🚀 썰매 출발</button>
 *     → data-reveal 에 지정한 요소에 서버가 돌려준 정답이 표시됩니다.
 */
(function (global) {
  const cfg = { apiBase: '', key: '', toast: true };

  function toast(msg, ok = true) {
    if (!cfg.toast || typeof document === 'undefined') return;
    let el = document.getElementById('__xmas_toast');
    if (!el) {
      el = document.createElement('div');
      el.id = '__xmas_toast';
      el.style.cssText = 'position:fixed;right:16px;bottom:16px;z-index:2147483647;padding:10px 16px;border-radius:10px;font:700 14px system-ui,sans-serif;color:#fff;box-shadow:0 4px 14px rgba(0,0,0,.25);transition:opacity .2s;pointer-events:none';
      document.body.appendChild(el);
    }
    el.style.background = ok ? '#1f7a4d' : '#d6403a';
    el.textContent = msg;
    el.style.opacity = '1';
    clearTimeout(el._h);
    el._h = setTimeout(() => { el.style.opacity = '0'; }, 2500);
  }

  async function control(body) {
    if (!cfg.apiBase || !cfg.key) throw new Error('XmasDeck.init({ apiBase, key }) 를 먼저 호출하세요');
    const res = await fetch(cfg.apiBase.replace(/\/$/, '') + '/api/admin/control', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Admin-Key': cfg.key },
      body: JSON.stringify(body),
    });
    let data = {};
    try { data = await res.json(); } catch (e) { /* */ }
    if (!res.ok || data.ok === false) throw new Error(data.message || `HTTP ${res.status}`);
    return data;
  }

  async function wrap(label, body) {
    try {
      const r = await control(body);
      toast(`✅ ${label}`);
      return r;
    } catch (e) {
      toast(`⚠️ ${label} 실패: ${e.message}`, false);
      throw e;
    }
  }

  const api = {
    init(options = {}) {
      Object.assign(cfg, options);
      if (typeof document !== 'undefined') {
        const bind = () => document.querySelectorAll('[data-xmas]').forEach((el) => {
          if (el.__xmasBound) return;
          el.__xmasBound = true;
          el.addEventListener('click', async (ev) => {
            ev.preventDefault();
            ev.stopPropagation(); // 슬라이드 넘김 키/클릭과 충돌 방지
            const fn = api[el.dataset.xmas];
            if (typeof fn !== 'function') return toast(`알 수 없는 동작: ${el.dataset.xmas}`, false);
            el.disabled = true;
            try {
              const r = await fn(el.dataset.arg);
              if (el.dataset.reveal && r && r.reveal != null) {
                const target = document.querySelector(el.dataset.reveal);
                if (target) target.textContent = r.reveal;
              }
            } catch (e) { /* toast 로 이미 표시 */ }
            el.disabled = false;
          });
        });
        if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bind);
        else bind();
      }
      return api;
    },
    openRound: (round) => wrap(`라운드 전환: ${round}`, { action: 'setRound', round }),
    openQuestion: (q) => wrap(`${String(q).toUpperCase()} 열림`, { action: 'openQuestion', item_key: q }),
    lockQuestion: (q) => wrap(`${String(q || '현재 문항').toUpperCase()} 마감`, { action: 'lockQuestion', item_key: q }),
    lockRound: (round) => wrap(`${round} 마감`, { action: 'lockRound', round }),
    triggerSleigh: (label) => wrap('🚀 썰매 출발!', { action: 'triggerSleigh', roundLabel: label }),
    startTimer: (minutes) => wrap(`⏰ ${minutes}분 카운트다운`, { action: 'setDeadline', minutes: Number(minutes) }),
    clearTimer: () => wrap('카운트다운 해제', { action: 'setDeadline', deadlineAt: null }),
  };

  global.XmasDeck = api;
})(typeof window !== 'undefined' ? window : globalThis);
