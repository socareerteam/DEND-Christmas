// 공통 유틸 — API 호출, 가시성 기반 폴링, 시간 표시
(function () {
  const API = () => (window.XMAS_CONFIG && window.XMAS_CONFIG.API_BASE) || '';

  async function api(path, { method = 'GET', body, token, adminKey } = {}) {
    const headers = {};
    if (body) headers['Content-Type'] = 'application/json';
    if (token) headers['X-Team-Token'] = token;
    if (adminKey) headers['X-Admin-Key'] = adminKey;
    let res;
    try {
      res = await fetch(API() + path, { method, headers, body: body ? JSON.stringify(body) : undefined, cache: 'no-store' });
    } catch (e) {
      const err = new Error('네트워크 연결을 확인하세요.');
      err.code = 'NETWORK';
      throw err;
    }
    let data = {};
    try { data = await res.json(); } catch { /* */ }
    if (!res.ok || data.ok === false) {
      const err = new Error(data.message || `오류 (${res.status})`);
      err.code = data.error || res.status;
      err.status = res.status;
      throw err;
    }
    return data;
  }

  /**
   * 탭이 보일 때만 주기적으로 실행. 서버가 내려주는 간격(ms)을 우선 사용.
   * fn 은 다음 간격(ms)을 반환할 수 있음.
   */
  function poll(fn, defaultMs) {
    let timer = null;
    let ms = defaultMs;
    let running = false;
    async function tick() {
      clearTimeout(timer);
      if (document.hidden) return;
      if (running) return;
      running = true;
      try {
        const next = await fn();
        if (typeof next === 'number' && next >= 1000) ms = next;
      } catch (e) { /* 다음 주기에 재시도 */ }
      running = false;
      timer = setTimeout(tick, ms);
    }
    document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });
    tick();
    return { now: tick };
  }

  // HH:mm:ss (한국 시간)
  const kstTime = (iso) => iso
    ? new Date(new Date(iso).getTime() + 9 * 3600000).toISOString().slice(11, 19)
    : '';

  function esc(s) {
    return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  const qs = (k) => new URLSearchParams(location.search).get(k);

  function store(key, val) {
    try {
      if (val === undefined) return sessionStorage.getItem(key);
      if (val === null) sessionStorage.removeItem(key); else sessionStorage.setItem(key, val);
    } catch { return null; }
    return val;
  }

  function countdown(deadlineIso, offsetMs = 0) {
    if (!deadlineIso) return null;
    const left = Math.max(0, new Date(deadlineIso).getTime() - (Date.now() + offsetMs));
    const m = Math.floor(left / 60000);
    const s = Math.floor((left % 60000) / 1000);
    return { left, text: `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}` };
  }

  window.Xmas = { api, poll, kstTime, esc, qs, store, countdown };
})();
