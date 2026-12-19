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
 *     XmasDeck.lockRound('aurora')           // 2R/3R 마감 & 정답 공개 → { reveal, correctTeams, submissions }
 *     XmasDeck.lockAndReveal()               // 🔒 마감 & 정답 공개 (1R·2R·3R 공통: 현재 라운드/문항 기준)
 *     XmasDeck.triggerSleigh('2R 오로라 언덕 종료')  // 썰매 출발 (스냅샷 version +1)
 *     XmasDeck.startTimer(10) / XmasDeck.clearTimer()  // 카운트다운 (라인업·팀 화면 공통)
 *
 *   버튼 자동 연결 (코드 없이 HTML 속성만)
 *     <button data-xmas="openQuestion" data-arg="q3">▶ 문항 열기</button>
 *     <button data-xmas="lockQuestion" data-arg="q3" data-reveal="#answer-q3" data-board="#board-q3">🔒 마감 & 정답 공개</button>
 *     <button data-xmas="triggerSleigh" data-arg="1R 순록 마을 종료">🚀 썰매 출발</button>
 *     → data-reveal 에 지정한 요소에 서버가 돌려준 정답이 표시됩니다.
 *     → data-board 에 지정한 요소에 6팀 답안 + ✅/❌/— 카드가 동시에 표시됩니다.
 *       직접 그리려면 XmasDeck.renderBoard(element, result.submissions)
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

  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  /** 1R 마감 결과: 6팀 답안 카드 (✅ 정답 / ❌ 오답 / — 미제출). 스타일은 인라인이라 슬라이드 CSS와 충돌하지 않음 */
  function renderBoard(target, submissions) {
    const el = typeof target === 'string' ? document.querySelector(target) : target;
    if (!el || !Array.isArray(submissions)) return;
    el.innerHTML = '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:16px;width:100%">' +
      submissions.map((s) => {
        const none = s.answer == null || s.answer === '';
        const mark = none ? '—' : s.correct ? '✅' : '❌';
        const label = none ? '미제출' : s.correct ? '정답' : '오답';
        const bg = none ? '#eeebe3' : s.correct ? '#e3f4ea' : '#fbe6e4';
        const ink = none ? '#6b746e' : s.correct ? '#1f7a4d' : '#c93a34';
        return '<div style="background:' + bg + ';border-radius:14px;padding:18px 20px;border-left:10px solid ' + esc(s.color || '#999') + ';box-sizing:border-box;min-width:0;opacity:0;transform:translateY(12px);transition:opacity .35s,transform .35s">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;font:800 24px system-ui,sans-serif;color:#1d2520">' +
          '<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + esc(s.name) + '</span>' +
          '<span style="font-size:28px" aria-label="' + label + '">' + mark + '</span></div>' +
          '<div style="font:700 30px system-ui,sans-serif;color:' + ink + ';margin-top:8px;word-break:break-all">' + (none ? '미제출' : esc(s.answer)) + '</div>' +
          '<div style="font:600 16px system-ui,sans-serif;color:' + ink + ';margin-top:4px">' + label + '</div></div>';
      }).join('') + '</div>';
    // 동시에 짠! 하고 보이도록 한 프레임 뒤에 일제히 표시
    requestAnimationFrame(() => requestAnimationFrame(() => {
      el.querySelectorAll('div[style*="opacity:0"]').forEach((c) => { c.style.opacity = '1'; c.style.transform = 'none'; });
    }));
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
              if (el.dataset.board && r && r.submissions) renderBoard(el.dataset.board, r.submissions);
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
    lockRound: (round) => wrap(`${round} 마감 & 정답 공개`, { action: 'lockRound', round }),
    lockAndReveal: (arg) => {
      // arg 없음 = 현재 라운드 · 'q3' = 1R 문항 · 'aurora' | 'santa' = 해당 라운드
      const body = { action: 'lockAndReveal' };
      if (arg === 'aurora' || arg === 'santa' || arg === 'reindeer') body.round = arg;
      else if (arg) { body.round = 'reindeer'; body.item_key = arg; }
      return wrap('🔒 마감 & 정답 공개', body);
    },
    triggerSleigh: (label) => wrap('🚀 썰매 출발!', { action: 'triggerSleigh', roundLabel: label }),
    startTimer: (minutes, seconds) => {
      // startTimer(10) · startTimer(1, 30) · data-arg="1:30" (분:초)
      let m = minutes, sec = seconds;
      if (typeof m === 'string' && m.includes(':')) [m, sec] = m.split(':');
      const total = (Number(m) || 0) * 60 + (Number(sec) || 0);
      return wrap(`⏰ ${Math.floor(total / 60)}분 ${total % 60}초 카운트다운`, { action: 'setDeadline', seconds: total });
    },
    clearTimer: () => wrap('카운트다운 해제', { action: 'setDeadline', deadlineAt: null }),
    renderBoard,
  };

  global.XmasDeck = api;
})(typeof window !== 'undefined' ? window : globalThis);
