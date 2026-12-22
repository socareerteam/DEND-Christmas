(() => {
  const STORAGE_KEY = 'dend_xmas_2026_slide_edits_v1';
  const BUILTIN_STICKERS = [
    { label: '깜짝 산타', src: './assets/배경.png' },
    { label: '하늘 썰매', src: './assets/배경_투명하게_만들어줘_da386a2d 1.png' },
    { label: '눈밭 썰매', src: './assets/배경_투명하게_만들어줘_2d6e6fb0 1.png' },
    { label: '트리 별 달기', src: './assets/배경_투명으로해줘_f90d86ba_2K 1.png' },
    { label: '보따리 루돌프', src: './assets/개체 [Vectorized] rudolph.png' },
    { label: '크리스마스 트리', src: './assets/개체 [Vectorized].png' },
    { label: '보따리 산타(큰)', src: './assets/개체 [Vectorized]-1.png' },
    { label: '연필 산타(큰)', src: './assets/개체 [Vectorized]-2.png' },
    { label: '정면 루돌프', src: './assets/개체-1.png' },
    { label: '뛰는 루돌프', src: './assets/개체-2.png' },
    { label: '뒷모습 산타', src: './assets/개체-3.png' },
    { label: '연필 산타', src: './assets/개체-4.png' },
    { label: '정면 산타', src: './assets/개체-5.png' },
    { label: '탐정 산타', src: './assets/개체-6.png' },
    { label: '걷는 산타', src: './assets/개체.png' },
    { label: '케이크 파티', src: './assets/Characters_eating_cake_c00b841e 1.png' },
    { label: '코코아 타임', src: './assets/Santa_and_reindeer_sharing_cocoa_0a2dabc7 1.png' },
    { label: '명단 체크', src: './assets/Notion_characters_in_various_poses_4c754c38 2.png' },
    { label: '선물 개봉 1', src: './assets/Characters_opening_a_gift_5cdbb2d7 1.png', light: true },
    { label: '반짝 선물 개봉', src: './assets/Characters_opening_a_gift_e75dbf03 1.png', light: true },
    { label: '벽난로 카드', src: './assets/Creating_Christmas_character_pos…_05e5076d 2 [Vectorized].png' },
    { label: '눈송이', src: './assets/snowflake darkmode 1 [Vectorized].png' },
    { label: '별 스티커', src: './assets/star darkmode.png' },
    { label: '노션 하트', src: './assets/notion_heart.webp' },
    { label: 'DEND 화이트', src: './assets/dend_logo_white.webp' },
    { label: 'DEND 다크', src: './assets/dend_logo_dark.webp', light: true },
    { label: '메리 홀리', src: './assets/merry_holly.webp', light: true },
    { label: '메리 워드마크', src: './assets/merry_wordmark.webp', light: true },
    { label: '산타 모자', src: './assets/Frame 25.png', light: true }
  ];

  const PALETTE = ['#F1EBD3', '#E3CA63', '#FFFFFF', '#1B1615', '#9F1B17', '#245238'];
  const SHADOW_PALETTE = [
    { hex: '#1B1615', label: '노션 잉크' },
    { hex: '#7A1210', label: '딥 크림슨' },
    { hex: '#1A3D2A', label: '딥 포레스트' },
    { hex: '#223349', label: '딥 네이비' },
    { hex: '#C5953E', label: '골드 테이프' },
    { hex: '#F8F0DE', label: '크림 페이퍼' },
    { hex: '#FFFFFF', label: '화이트' },
    { hex: '#000000', label: '블랙' }
  ];
  const SHADOW_DIRS = [
    { id: 'tl', label: '↖', sx: -1, sy: -1 },
    { id: 't',  label: '↑', sx: 0,  sy: -1 },
    { id: 'tr', label: '↗', sx: 1,  sy: -1 },
    { id: 'l',  label: '←', sx: -1, sy: 0  },
    { id: 'c',  label: '•', sx: 0,  sy: 0  },
    { id: 'r',  label: '→', sx: 1,  sy: 0  },
    { id: 'bl', label: '↙', sx: -1, sy: 1  },
    { id: 'b',  label: '↓', sx: 0,  sy: 1  },
    { id: 'br', label: '↘', sx: 1,  sy: 1  }
  ];
  const DEFAULT_SHADOW = { enabled: true, dir: 'br', dist: 4, blur: 0, color: '#1B1615', opacity: 0.65 };
  const BOX_BG_PALETTE = [
    { val: '#F8F0DE', label: '크림 페이퍼' },
    { val: 'rgba(27, 22, 21, 0.42)', label: '다크 반투명' },
    { val: '#9F1B17', label: '산타 크림슨' },
    { val: '#245238', label: '포레스트 파인' },
    { val: '#2F445E', label: '오로라 네이비' },
    { val: '#FFFFFF', label: '화이트' },
    { val: 'transparent', label: '투명(배경 없음)' }
  ];
  const BOX_BORDER_PALETTE = [
    { val: '#1B1615', label: '노션 잉크' },
    { val: '#E3CA63', label: '페스티브 골드' },
    { val: '#F1EBD3', label: '크림 라인' },
    { val: '#9F1B17', label: '크림슨' },
    { val: 'transparent', label: '테두리 없음' }
  ];
  const TEXT_SELECTOR = [
    'h1', 'h2', 'h3', 'p', 'td', '.eyebrow', '.hero-kicker', '.hero-sub',
    '.meta-pill', '.poster-sub-row span', '.poster-sub-row b',
    '.bullet-list li > span:last-child', '.quiz-q-text', '.quiz-q-sub',
    '.choice-card > span:last-child', '.promise-title', '.promise-desc',
    '.promise-rule', '.promise-badge', '.topic-chip', '.round-pill-card',
    '.rule-keep-badge', '.hm-title', '.hm-badge', '.hm-winner', '.pw-pill'
  ].join(',');

  const ed = {
    active: false,
    serverReady: false,
    data: { version: 1, updatedAt: 0, slides: {} },
    originals: { texts: {}, slots: {}, assets: {}, boxes: {} },
    undoStack: [],
    selectedType: null,
    selectedEl: null,
    selectedId: null,
    selectedSlideNum: null,
    saveTimer: null,
    pendingFileAction: null,
    guideClearTimer: null,
    clipboard: null,
    clipboardSlideNum: null,
    clipboardPasteCount: 0,
    eyedropActive: false,
    lastPickedColor: null
  };

  function hooks() {
    return window.DEND_PRESENTER_HOOKS || {};
  }

  function currentSlideNum() {
    if (hooks().getCurrentSlideNum) return hooks().getCurrentSlideNum();
    const active = document.querySelector('section.slide.on');
    return active ? Number(active.dataset.slide || 1) : 1;
  }

  function currentSlideEl() {
    return document.querySelector(`section.slide[data-slide="${currentSlideNum()}"]`) || document.querySelector('section.slide.on');
  }

  function stageScale() {
    if (hooks().getStageScale) return hooks().getStageScale();
    return Math.min(window.innerWidth / 1600, window.innerHeight / 900);
  }

  function showToast(msg, ok = true) {
    if (hooks().toast) hooks().toast(msg, ok);
  }

  function ensureSlideBucket(num) {
    const k = String(num);
    if (!ed.data.slides[k]) {
      ed.data.slides[k] = { texts: {}, transforms: {}, slotImgs: {}, boxes: {}, custom: [] };
    }
    const b = ed.data.slides[k];
    if (!b.texts) b.texts = {};
    if (!b.transforms) b.transforms = {};
    if (!b.slotImgs) b.slotImgs = {};
    if (!b.boxes) b.boxes = {};
    if (!b.custom) b.custom = [];
    return b;
  }

  function pushUndo() {
    ed.undoStack.push(JSON.stringify(ed.data));
    if (ed.undoStack.length > 40) ed.undoStack.shift();
  }

  function setStatus(text, isSaved = false) {
    const el = document.getElementById('edStatus');
    if (!el) return;
    el.textContent = text;
    el.className = 'ed-status' + (isSaved ? ' saved' : '');
  }

  function scheduleSave(immediate = false) {
    ed.data.updatedAt = Date.now();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(ed.data));
    } catch (_) {}
    setStatus('저장 중…', false);
    clearTimeout(ed.saveTimer);
    const run = async () => {
      if (ed.serverReady) {
        try {
          const res = await fetch('/__api/save-edits', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(ed.data)
          });
          if (res.ok) {
            setStatus('✅ 파일 저장됨', true);
            return;
          }
        } catch (_) {}
      }
      setStatus('💾 브라우저 저장됨', true);
    };
    if (immediate) run();
    else ed.saveTimer = setTimeout(run, 600);
  }

  function tagAllSlides() {
    document.querySelectorAll('section.slide').forEach((slide) => {
      const snum = slide.dataset.slide;
      let tIdx = 0;
      slide.querySelectorAll(TEXT_SELECTOR).forEach((el) => {
        if (el.closest('button') || el.closest('.timer-digits') || el.closest('.img-slot') || el.closest('.custom-el')) return;
        if (el.querySelector(TEXT_SELECTOR)) return;
        const id = `s${snum}-t${tIdx++}`;
        el.dataset.editId = id;
        if (!(id in ed.originals.texts)) {
          ed.originals.texts[id] = {
            html: el.innerHTML,
            fontSize: el.style.fontSize || '',
            color: el.style.color || '',
            fontWeight: el.style.fontWeight || '',
            textAlign: el.style.textAlign || '',
            fontFamily: el.style.fontFamily || '',
            textShadow: el.style.textShadow || '',
            width: el.style.width || '',
            height: el.style.height || ''
          };
        }
      });

      let slotIdx = 0;
      slide.querySelectorAll('.img-slot').forEach((slot) => {
        const id = `s${snum}-slot${slotIdx++}`;
        slot.dataset.assetId = id;
        slot.dataset.assetKind = 'slot';
        if (!(id in ed.originals.slots)) {
          ed.originals.slots[id] = {
            html: slot.innerHTML,
            hasImg: slot.classList.contains('has-img'),
            width: slot.style.width || '',
            height: slot.style.height || ''
          };
        }
      });

      let imgIdx = 0;
      slide.querySelectorAll('img').forEach((img) => {
        if (img.closest('.img-slot') || img.closest('.custom-el') || img.dataset.noTag) return;
        const id = `s${snum}-img${imgIdx++}`;
        img.dataset.assetId = id;
        img.dataset.assetKind = 'img';
        if (!(id in ed.originals.assets)) {
          ed.originals.assets[id] = {
            width: img.style.width || '',
            height: img.style.height || ''
          };
        }
      });

      let boxIdx = 0;
      slide.querySelectorAll('.card, .promise-card, .round-pill-card, .rule-keep-banner').forEach((box) => {
        if (box.closest('.custom-el')) return;
        if (box.querySelector('iframe, .timer-box, [data-quiz-open], [data-reveal-trigger], [data-round-timer]')) return;
        const id = `s${snum}-box${boxIdx++}`;
        box.dataset.boxId = id;
        if (!(id in ed.originals.boxes)) {
          ed.originals.boxes[id] = {
            background: box.style.background || '',
            borderColor: box.style.borderColor || '',
            borderWidth: box.style.borderWidth || '',
            borderRadius: box.style.borderRadius || '',
            boxShadow: box.style.boxShadow || '',
            opacity: box.style.opacity || '',
            width: box.style.width || '',
            height: box.style.height || '',
            minHeight: box.style.minHeight || '',
            maxWidth: box.style.maxWidth || '',
            flex: box.style.flex || '',
            alignSelf: box.style.alignSelf || ''
          };
        }
      });
    });
  }

  function formatCustomTransform(item) {
    const sc = Number(item.scale || 1);
    const sx = item.flipX ? -sc : sc;
    const sy = item.flipY ? -sc : sc;
    const rot = Number(item.rot || 0);
    if (sx === 1 && sy === 1 && !rot) return '';
    return `rotate(${rot}deg) scale(${sx}, ${sy})`;
  }

  function applyTransformStyle(el, tr) {
    if (!el) return;
    if (!tr) {
      el.style.transform = '';
      if (el.dataset.inlineForced) {
        el.style.display = '';
        delete el.dataset.inlineForced;
      }
      el.classList.remove('ed-hidden');
      return;
    }
    const dx = Number(tr.dx || 0);
    const dy = Number(tr.dy || 0);
    const sc = Number(tr.scale || 1);
    const sx = tr.flipX ? -sc : sc;
    const sy = tr.flipY ? -sc : sc;
    const rot = Number(tr.rot || 0);
    if (dx || dy || sx !== 1 || sy !== 1 || rot) {
      if (window.getComputedStyle(el).display === 'inline') {
        el.style.display = 'inline-block';
        el.dataset.inlineForced = '1';
      }
      el.style.transform = `translate(${dx}px, ${dy}px) rotate(${rot}deg) scale(${sx}, ${sy})`;
    } else {
      el.style.transform = '';
      if (el.dataset.inlineForced) {
        el.style.display = '';
        delete el.dataset.inlineForced;
      }
    }
    el.classList.toggle('ed-hidden', Boolean(tr.hidden));
  }

  function fontStack(key) {
    if (key === 'pen') return "'Nanum Pen Script', cursive";
    if (key === 'hand') return "'Caveat', 'Nanum Pen Script', cursive";
    return "'Pretendard', system-ui, sans-serif";
  }

  function hexToRgba(hex, alpha) {
    const clean = String(hex || '#1B1615').replace('#', '').trim();
    const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean.padEnd(6, '0').slice(0, 6);
    const n = parseInt(full, 16);
    if (Number.isNaN(n)) return `rgba(27, 22, 21, ${alpha})`;
    const r = (n >> 16) & 255;
    const g = (n >> 8) & 255;
    const b = n & 255;
    const a = Math.max(0, Math.min(1, Number(alpha ?? 0.65)));
    return `rgba(${r}, ${g}, ${b}, ${Number(a.toFixed(2))})`;
  }

  function formatTextShadow(sh) {
    if (!sh) return '';
    if (sh.enabled === false) return 'none';
    const dirObj = SHADOW_DIRS.find((d) => d.id === sh.dir) || SHADOW_DIRS[8];
    const dist = Number(sh.dist ?? 4);
    const blur = Number(sh.blur ?? 0);
    const dx = Math.round(dirObj.sx * dist);
    const dy = Math.round(dirObj.sy * dist);
    const rgba = hexToRgba(sh.color || '#1B1615', sh.opacity ?? 0.65);
    return `${dx}px ${dy}px ${blur}px ${rgba}`;
  }

  function applyTextShadow(el, sh, origShadow = '') {
    if (!el) return;
    if (!sh) {
      el.style.textShadow = origShadow || '';
    } else {
      el.style.textShadow = formatTextShadow(sh);
    }
  }

  function formatCropClip(crop) {
    if (!crop) return '';
    const t = Math.max(0, Math.min(45, Number(crop.top || 0)));
    const r = Math.max(0, Math.min(45, Number(crop.right || 0)));
    const b = Math.max(0, Math.min(45, Number(crop.bottom || 0)));
    const l = Math.max(0, Math.min(45, Number(crop.left || 0)));
    const shape = crop.shape || 'rect';
    if (!t && !r && !b && !l && shape === 'rect') return '';
    const radius = shape === 'circle' ? ' round 50%' : (shape === 'round' ? ' round 14%' : '');
    return `inset(${t}% ${r}% ${b}% ${l}%${radius})`;
  }

  function applyCropStyle(el, crop) {
    if (!el) return;
    const target = el.tagName === 'IMG' ? el : (el.querySelector ? el.querySelector('img') : null);
    if (!target) return;
    target.style.clipPath = formatCropClip(crop);
  }

  function getFlowKey(el) {
    return el.dataset.boxId || el.dataset.assetId || el.dataset.editId || '';
  }

  function restoreFromFloating(el) {
    if (!el) return;
    const key = getFlowKey(el);
    if (key && el.parentNode) {
      const sp = el.parentNode.querySelector(`:scope > .ed-flow-spacer[data-spacer-for="${key}"]`);
      if (sp) sp.remove();
    }
    if (el.dataset.edFloated === '1') {
      el.style.position = el.dataset.origPos || '';
      el.style.left = el.dataset.origLeft || '';
      el.style.top = el.dataset.origTop || '';
      el.style.margin = el.dataset.origMargin || '';
      el.style.zIndex = el.dataset.origZ || '';
      delete el.dataset.edFloated;
      delete el.dataset.origPos;
      delete el.dataset.origLeft;
      delete el.dataset.origTop;
      delete el.dataset.origMargin;
      delete el.dataset.origZ;
    }
  }

  function promoteToFloating(el, flowRect) {
    if (!el || !flowRect || !el.parentNode) return;
    const key = getFlowKey(el);
    if (!key) return;
    if (el.dataset.edFloated !== '1') {
      el.dataset.origPos = el.style.position || '';
      el.dataset.origLeft = el.style.left || '';
      el.dataset.origTop = el.style.top || '';
      el.dataset.origMargin = el.style.margin || '';
      el.dataset.origZ = el.style.zIndex || '';
      const sp = document.createElement('div');
      sp.className = 'ed-flow-spacer';
      sp.dataset.spacerFor = key;
      sp.setAttribute('aria-hidden', 'true');
      sp.style.width = `${flowRect.w}px`;
      sp.style.height = `${flowRect.h}px`;
      sp.style.flex = '0 0 auto';
      sp.style.minHeight = '0';
      sp.style.minWidth = '0';
      sp.style.visibility = 'hidden';
      sp.style.pointerEvents = 'none';
      el.parentNode.insertBefore(sp, el);
      el.dataset.edFloated = '1';
    }
    el.style.position = 'absolute';
    el.style.left = `${flowRect.x}px`;
    el.style.top = `${flowRect.y}px`;
    el.style.margin = '0';
    el.style.zIndex = '18';
  }

  function captureFlowRect(el, dataObj) {
    if (!el || !dataObj) return null;
    if (dataObj.flowRect) return dataObj.flowRect;
    if (el.dataset.edFloated === '1') return null;
    const cs = window.getComputedStyle(el);
    if (cs.position === 'absolute' || cs.position === 'fixed') return null;
    const prevTr = el.style.transform;
    el.style.transform = '';
    const sc = stageScale() || 1;
    const op = el.offsetParent || el.closest('section.slide') || document.getElementById('stage');
    const r = el.getBoundingClientRect();
    const opR = op.getBoundingClientRect();
    el.style.transform = prevTr;
    if (!r.width || !r.height) return null;
    const rect = {
      x: Number(((r.left - opR.left) / sc).toFixed(1)),
      y: Number(((r.top - opR.top) / sc).toFixed(1)),
      w: Number((r.width / sc).toFixed(1)),
      h: Number((r.height / sc).toFixed(1))
    };
    dataObj.flowRect = rect;
    return rect;
  }

  function applyBoxStyle(el, bx, orig) {
    if (!el) return;
    const o = orig || {};
    el.style.background = (bx && bx.bg !== undefined) ? bx.bg : (o.background || '');
    el.style.borderColor = (bx && bx.borderColor !== undefined) ? bx.borderColor : (o.borderColor || '');
    el.style.borderWidth = (bx && bx.borderWidth !== undefined) ? `${bx.borderWidth}px` : (o.borderWidth || '');
    el.style.borderRadius = (bx && bx.radius !== undefined) ? `${bx.radius}px` : (o.borderRadius || '');
    if (bx && bx.bg === 'transparent' && bx.borderColor === 'transparent') {
      el.style.boxShadow = 'none';
    } else if (bx && bx.noShadow) {
      el.style.boxShadow = 'none';
    } else {
      el.style.boxShadow = o.boxShadow || '';
    }
    el.style.opacity = (bx && bx.opacity !== undefined) ? String(bx.opacity) : (o.opacity || '');
    const hasCustomSize = Boolean(bx && (bx.height || bx.width));
    if (hasCustomSize && bx.flowRect) {
      promoteToFloating(el, bx.flowRect);
      el.style.width = `${bx.width || Math.round(bx.flowRect.w)}px`;
      el.style.height = `${bx.height || Math.round(bx.flowRect.h)}px`;
      el.style.minHeight = '0';
      el.style.maxWidth = 'none';
      el.style.flex = '0 0 auto';
      el.style.alignSelf = 'start';
    } else {
      restoreFromFloating(el);
      if (bx && bx.height) {
        el.style.height = `${bx.height}px`;
        el.style.minHeight = '0';
        el.style.flex = '0 0 auto';
        el.style.alignSelf = 'start';
      } else {
        el.style.height = o.height || '';
        el.style.minHeight = o.minHeight || '';
        el.style.flex = o.flex || '';
        el.style.alignSelf = o.alignSelf || '';
      }
      if (bx && bx.width) {
        el.style.width = `${bx.width}px`;
        el.style.maxWidth = 'none';
      } else {
        el.style.width = o.width || '';
        el.style.maxWidth = o.maxWidth || '';
      }
    }
  }

  function applySizeStyle(el, data, orig) {
    if (!el) return;
    const o = orig || {};
    const hasCustomSize = Boolean(data && (data.width || data.height));
    if (hasCustomSize && data.flowRect) {
      promoteToFloating(el, data.flowRect);
      el.style.width = `${data.width || Math.round(data.flowRect.w)}px`;
      el.style.height = `${data.height || Math.round(data.flowRect.h)}px`;
    } else {
      restoreFromFloating(el);
      el.style.width = (data && data.width) ? `${data.width}px` : (o.width || '');
      el.style.height = (data && data.height) ? `${data.height}px` : (o.height || '');
    }
  }

  function applyCustomBoxStyle(el, item) {
    if (!el || !item) return;
    el.style.width = `${item.width || 320}px`;
    el.style.height = `${item.height || 160}px`;
    el.style.background = item.bg !== undefined ? item.bg : '#F8F0DE';
    const bw = item.borderWidth !== undefined ? item.borderWidth : 2;
    const bc = item.borderColor !== undefined ? item.borderColor : '#1B1615';
    el.style.border = bw > 0 && bc !== 'transparent' ? `${bw}px solid ${bc}` : 'none';
    el.style.borderRadius = `${item.radius !== undefined ? item.radius : 18}px`;
    el.style.opacity = item.opacity !== undefined ? String(item.opacity) : '1';
    el.style.boxShadow = item.noShadow ? 'none' : (item.boxShadow || '6px 6px 0 rgba(27, 22, 21, 0.28)');
  }

  function buildCustomNode(slideNum, item) {
    const el = document.createElement('div');
    const cls = item.type === 'text' ? 'custom-text' : (item.type === 'box' ? 'custom-box' : 'custom-sticker');
    el.className = `custom-el ${cls}`;
    el.dataset.customId = item.id;
    el.dataset.slideNum = String(slideNum);
    el.style.left = `${item.x}px`;
    el.style.top = `${item.y}px`;
    if (item.type === 'text') {
      el.innerHTML = item.html || '텍스트를 입력하세요';
      el.style.fontSize = `${item.fontSize || 38}px`;
      el.style.fontFamily = fontStack(item.fontFamily || 'pen');
      el.style.color = item.color || '#F1EBD3';
      el.style.fontWeight = item.bold ? '800' : '400';
      el.style.textAlign = item.align || 'left';
      if (item.width) el.style.width = `${item.width}px`;
      if (item.height) el.style.height = `${item.height}px`;
      applyTextShadow(el, item.shadow, '');
      if (ed.active) el.setAttribute('contenteditable', 'true');
    } else if (item.type === 'box') {
      applyCustomBoxStyle(el, item);
    } else {
      el.style.height = `${item.height || 170}px`;
      const img = document.createElement('img');
      img.src = item.src;
      img.alt = '';
      el.appendChild(img);
      applyCropStyle(el, item.crop);
    }
    el.style.transform = formatCustomTransform(item);
    return el;
  }

  function applyAllEdits() {
    document.querySelectorAll('section.slide').forEach((slide) => {
      const snum = slide.dataset.slide;
      slide.querySelectorAll('.custom-el').forEach((n) => n.remove());
      slide.querySelectorAll('[data-ed-floated="1"]').forEach((n) => restoreFromFloating(n));
      slide.querySelectorAll('.ed-flow-spacer').forEach((n) => n.remove());

      slide.querySelectorAll('[data-edit-id]').forEach((el) => {
        const orig = ed.originals.texts[el.dataset.editId];
        if (orig) {
          el.innerHTML = orig.html;
          el.style.fontSize = orig.fontSize;
          el.style.color = orig.color;
          el.style.fontWeight = orig.fontWeight;
          el.style.textAlign = orig.textAlign;
          el.style.fontFamily = orig.fontFamily;
          el.style.textShadow = orig.textShadow || '';
          el.style.width = orig.width || '';
          el.style.height = orig.height || '';
        }
        applyTransformStyle(el, null);
      });

      slide.querySelectorAll('[data-asset-id]').forEach((el) => {
        el.style.transform = '';
        el.style.clipPath = '';
        const innerImg = el.tagName === 'IMG' ? el : el.querySelector('img');
        if (innerImg) innerImg.style.clipPath = '';
        el.classList.remove('ed-hidden', 'fit-contain');
        if (el.dataset.assetKind === 'slot') {
          const orig = ed.originals.slots[el.dataset.assetId];
          if (orig) {
            el.innerHTML = orig.html;
            el.classList.toggle('has-img', orig.hasImg);
            el.style.width = orig.width || '';
            el.style.height = orig.height || '';
          }
        } else {
          const orig = ed.originals.assets[el.dataset.assetId];
          if (orig) {
            el.style.width = orig.width || '';
            el.style.height = orig.height || '';
          }
        }
      });

      slide.querySelectorAll('[data-box-id]').forEach((el) => {
        const orig = ed.originals.boxes[el.dataset.boxId];
        applyBoxStyle(el, null, orig);
        applyTransformStyle(el, null);
      });

      const bucket = ed.data.slides[String(snum)];
      if (!bucket) return;

      Object.entries(bucket.texts || {}).forEach(([id, patch]) => {
        const el = slide.querySelector(`[data-edit-id="${id}"]`);
        if (!el) return;
        if (typeof patch.html === 'string') el.innerHTML = patch.html;
        if (patch.fontSize) el.style.fontSize = `${patch.fontSize}px`;
        if (patch.color) el.style.color = patch.color;
        if (patch.fontWeight) el.style.fontWeight = patch.fontWeight;
        if (patch.textAlign) el.style.textAlign = patch.textAlign;
        if (patch.fontFamily) el.style.fontFamily = fontStack(patch.fontFamily);
        const orig = ed.originals.texts[id];
        applyTextShadow(el, patch.shadow, orig ? orig.textShadow : '');
        applySizeStyle(el, patch, orig);
        applyTransformStyle(el, patch);
      });

      Object.entries(bucket.slotImgs || {}).forEach(([id, info]) => {
        const slot = slide.querySelector(`[data-asset-id="${id}"]`);
        if (!slot || !info || !info.src) return;
        slot.classList.add('has-img');
        slot.classList.toggle('fit-contain', info.fit === 'contain');
        slot.innerHTML = `<img src="${info.src}" alt="">`;
      });

      Object.entries(bucket.transforms || {}).forEach(([id, tr]) => {
        const el = slide.querySelector(`[data-asset-id="${id}"]`);
        if (!el) return;
        if (tr.src && el.tagName === 'IMG') el.src = tr.src;
        const orig = el.dataset.assetKind === 'slot' ? ed.originals.slots[id] : ed.originals.assets[id];
        applySizeStyle(el, tr, orig);
        applyTransformStyle(el, tr);
        applyCropStyle(el, tr.crop);
      });

      Object.entries(bucket.boxes || {}).forEach(([id, bx]) => {
        const el = slide.querySelector(`[data-box-id="${id}"]`);
        if (!el) return;
        applyBoxStyle(el, bx, ed.originals.boxes[id]);
        applyTransformStyle(el, bx);
      });

      (bucket.custom || []).forEach((item) => {
        slide.appendChild(buildCustomNode(snum, item));
      });
    });
    refreshSelectionHud();
  }

  function clearSelection() {
    ed.selectedType = null;
    ed.selectedEl = null;
    ed.selectedId = null;
    ed.selectedSlideNum = null;
    clearSmartGuides();
    const hud = document.getElementById('edSelHud');
    if (hud) hud.classList.remove('show');
    updateToolbarContext();
  }

  function getStageBox(el) {
    const stage = document.getElementById('stage');
    if (!stage || !el) return null;
    const sRect = stage.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    const sc = stageScale() || 1;
    const left = (r.left - sRect.left) / sc;
    const top = (r.top - sRect.top) / sc;
    const width = r.width / sc;
    const height = r.height / sc;
    return {
      left,
      top,
      width,
      height,
      right: left + width,
      bottom: top + height,
      cx: left + width / 2,
      cy: top + height / 2
    };
  }

  function collectSlidePeerBoxes(movingEl) {
    const slide = currentSlideEl();
    if (!slide) return [];
    const peers = [];
    slide.querySelectorAll('[data-edit-id], [data-asset-id], [data-box-id], .custom-el').forEach((node) => {
      if (node === movingEl) return;
      if (movingEl && (movingEl.contains(node) || node.contains(movingEl))) return;
      if (node.classList.contains('ed-hidden')) return;
      const box = getStageBox(node);
      if (!box || box.width < 4 || box.height < 4) return;
      if (box.width > 1580 && box.height > 880) return;
      peers.push(box);
    });
    return peers;
  }

  function clearSmartGuides() {
    clearTimeout(ed.guideClearTimer);
    const layer = document.getElementById('edGuideLayer');
    if (layer) layer.innerHTML = '';
  }

  function computeSnapAndGuides(candBox, peers, disableSnap = false) {
    const STAGE_W = 1600;
    const STAGE_H = 900;
    const CENTER_X = STAGE_W / 2;
    const CENTER_Y = STAGE_H / 2;
    const CENTER_SNAP = 6;
    const PEER_SNAP = 5;

    let snapDx = 0;
    let snapDy = 0;
    let bestXDist = Infinity;
    let bestYDist = Infinity;
    let xGuide = null;
    let yGuide = null;

    const tryX = (delta, dist, guide) => {
      if (dist < bestXDist) {
        bestXDist = dist;
        snapDx = delta;
        xGuide = guide;
      }
    };
    const tryY = (delta, dist, guide) => {
      if (dist < bestYDist) {
        bestYDist = dist;
        snapDy = delta;
        yGuide = guide;
      }
    };

    const distCX = Math.abs(candBox.cx - CENTER_X);
    if (distCX <= CENTER_SNAP) {
      tryX(CENTER_X - candBox.cx, distCX - 1.5, { x: CENTER_X, top: 0, bottom: STAGE_H, isCenter: true });
    }
    const distCY = Math.abs(candBox.cy - CENTER_Y);
    if (distCY <= CENTER_SNAP) {
      tryY(CENTER_Y - candBox.cy, distCY - 1.5, { y: CENTER_Y, left: 0, right: STAGE_W, isCenter: true });
    }

    peers.forEach((p) => {
      const spanTop = Math.min(candBox.top, p.top);
      const spanBottom = Math.max(candBox.bottom, p.bottom);
      const xPairs = [
        [candBox.left, p.left],
        [candBox.right, p.right],
        [candBox.cx, p.cx],
        [candBox.left, p.right],
        [candBox.right, p.left]
      ];
      xPairs.forEach(([cur, target]) => {
        const d = Math.abs(cur - target);
        if (d <= PEER_SNAP) {
          tryX(target - cur, d, { x: target, top: spanTop, bottom: spanBottom, isCenter: false });
        }
      });

      const spanLeft = Math.min(candBox.left, p.left);
      const spanRight = Math.max(candBox.right, p.right);
      const yPairs = [
        [candBox.top, p.top],
        [candBox.bottom, p.bottom],
        [candBox.cy, p.cy],
        [candBox.top, p.bottom],
        [candBox.bottom, p.top]
      ];
      yPairs.forEach(([cur, target]) => {
        const d = Math.abs(cur - target);
        if (d <= PEER_SNAP) {
          tryY(target - cur, d, { y: target, left: spanLeft, right: spanRight, isCenter: false });
        }
      });
    });

    if (disableSnap) {
      snapDx = 0;
      snapDy = 0;
      if (xGuide && Math.abs(candBox.cx - CENTER_X) > 1) xGuide = null;
      if (yGuide && Math.abs(candBox.cy - CENTER_Y) > 1) yGuide = null;
    }

    const box = {
      left: candBox.left + snapDx,
      top: candBox.top + snapDy,
      right: candBox.right + snapDx,
      bottom: candBox.bottom + snapDy,
      cx: candBox.cx + snapDx,
      cy: candBox.cy + snapDy,
      width: candBox.width,
      height: candBox.height
    };

    const guides = [];
    if (xGuide) guides.push({ axis: 'v', ...xGuide });
    if (yGuide) guides.push({ axis: 'h', ...yGuide });

    // Nearest non-overlapping peer (or stage edge) in each of 4 directions
    const gaps = [];
    let bestL = { dist: box.left, from: 0, to: box.left, y: box.cy };
    let bestR = { dist: STAGE_W - box.right, from: box.right, to: STAGE_W, y: box.cy };
    let bestT = { dist: box.top, from: 0, to: box.top, x: box.cx };
    let bestB = { dist: STAGE_H - box.bottom, from: box.bottom, to: STAGE_H, x: box.cx };

    peers.forEach((p) => {
      const ovY1 = Math.max(box.top, p.top);
      const ovY2 = Math.min(box.bottom, p.bottom);
      if (ovY2 > ovY1 + 2) {
        const midY = (ovY1 + ovY2) / 2;
        if (p.right <= box.left + 1) {
          const d = box.left - p.right;
          if (d < bestL.dist) bestL = { dist: d, from: p.right, to: box.left, y: midY };
        }
        if (p.left >= box.right - 1) {
          const d = p.left - box.right;
          if (d < bestR.dist) bestR = { dist: d, from: box.right, to: p.left, y: midY };
        }
      }
      const ovX1 = Math.max(box.left, p.left);
      const ovX2 = Math.min(box.right, p.right);
      if (ovX2 > ovX1 + 2) {
        const midX = (ovX1 + ovX2) / 2;
        if (p.bottom <= box.top + 1) {
          const d = box.top - p.bottom;
          if (d < bestT.dist) bestT = { dist: d, from: p.bottom, to: box.top, x: midX };
        }
        if (p.top >= box.bottom - 1) {
          const d = p.top - box.bottom;
          if (d < bestB.dist) bestB = { dist: d, from: box.bottom, to: p.top, x: midX };
        }
      }
    });

    if (bestL.dist >= 6 && bestL.from >= 0) gaps.push({ axis: 'h', x1: bestL.from, x2: bestL.to, y: bestL.y, val: Math.round(bestL.dist) });
    if (bestR.dist >= 6 && bestR.to <= STAGE_W) gaps.push({ axis: 'h', x1: bestR.from, x2: bestR.to, y: bestR.y, val: Math.round(bestR.dist) });
    if (bestT.dist >= 6 && bestT.from >= 0) gaps.push({ axis: 'v', y1: bestT.from, y2: bestT.to, x: bestT.x, val: Math.round(bestT.dist) });
    if (bestB.dist >= 6 && bestB.to <= STAGE_H) gaps.push({ axis: 'v', y1: bestB.from, y2: bestB.to, x: bestB.x, val: Math.round(bestB.dist) });

    return { snapDx, snapDy, box, guides, gaps };
  }

  function renderSmartGuides(info) {
    const layer = document.getElementById('edGuideLayer');
    if (!layer || !info) return;
    const parts = [];

    info.guides.forEach((g) => {
      if (g.axis === 'v') {
        parts.push(`<div class="ed-guide-line v${g.isCenter ? ' center' : ''}" style="left:${Math.round(g.x)}px;top:${Math.round(g.top)}px;height:${Math.max(1, Math.round(g.bottom - g.top))}px"></div>`);
      } else {
        parts.push(`<div class="ed-guide-line h${g.isCenter ? ' center' : ''}" style="top:${Math.round(g.y)}px;left:${Math.round(g.left)}px;width:${Math.max(1, Math.round(g.right - g.left))}px"></div>`);
      }
    });

    info.gaps.forEach((gp) => {
      if (gp.axis === 'h') {
        const w = Math.max(1, Math.round(gp.x2 - gp.x1));
        const mx = Math.round((gp.x1 + gp.x2) / 2);
        const y = Math.round(gp.y);
        parts.push(`<div class="ed-gap-line h" style="left:${Math.round(gp.x1)}px;top:${y}px;width:${w}px"></div>`);
        parts.push(`<div class="ed-gap-badge" style="left:${mx}px;top:${y}px">${gp.val}px</div>`);
      } else {
        const h = Math.max(1, Math.round(gp.y2 - gp.y1));
        const my = Math.round((gp.y1 + gp.y2) / 2);
        const x = Math.round(gp.x);
        parts.push(`<div class="ed-gap-line v" style="left:${x}px;top:${Math.round(gp.y1)}px;height:${h}px"></div>`);
        parts.push(`<div class="ed-gap-badge" style="left:${x}px;top:${my}px">${gp.val}px</div>`);
      }
    });

    const offX = Math.round(info.box.cx - 800);
    const offY = Math.round(info.box.cy - 450);
    const fmt = (n) => (n === 0 ? '0' : (n > 0 ? `+${n}` : `${n}`));
    const xCls = offX === 0 ? ' class="ok"' : '';
    const yCls = offY === 0 ? ' class="ok"' : '';
    const badgeY = info.box.bottom < 854 ? Math.round(info.box.bottom + 14) : Math.max(12, Math.round(info.box.top - 34));
    const badgeX = Math.max(96, Math.min(1504, Math.round(info.box.cx)));
    parts.push(`<div class="ed-center-badge" style="left:${badgeX}px;top:${badgeY}px">중앙 <span${xCls}>X ${fmt(offX)}</span> · <span${yCls}>Y ${fmt(offY)}</span></div>`);

    layer.innerHTML = parts.join('');
  }

  function flashSmartGuidesForSelected() {
    if (!ed.active || !ed.selectedEl) return;
    const box = getStageBox(ed.selectedEl);
    if (!box) return;
    const peers = collectSlidePeerBoxes(ed.selectedEl);
    const info = computeSnapAndGuides(box, peers, true);
    renderSmartGuides(info);
    clearTimeout(ed.guideClearTimer);
    ed.guideClearTimer = setTimeout(clearSmartGuides, 1100);
  }

  function renderResizeSizeGuides(curBox, peers, axis, alignGuide) {
    const layer = document.getElementById('edGuideLayer');
    if (!layer || !curBox) return;
    const parts = [];
    const curW = Math.round(curBox.width);
    const curH = Math.round(curBox.height);
    const MATCH_TOL = 2;

    if (alignGuide) {
      if (alignGuide.axis === 'h') {
        parts.push(`<div class="ed-guide-line h" style="top:${Math.round(alignGuide.y)}px;left:${Math.round(alignGuide.left)}px;width:${Math.max(1, Math.round(alignGuide.right - alignGuide.left))}px"></div>`);
      } else {
        parts.push(`<div class="ed-guide-line v" style="left:${Math.round(alignGuide.x)}px;top:${Math.round(alignGuide.top)}px;height:${Math.max(1, Math.round(alignGuide.bottom - alignGuide.top))}px"></div>`);
      }
    }

    const matchedH = [];
    const matchedW = [];
    let nearestPeerH = null;
    let nearestPeerHDist = Infinity;
    let nearestPeerW = null;
    let nearestPeerWDist = Infinity;

    (peers || []).forEach((p) => {
      const pw = Math.round(p.width);
      const ph = Math.round(p.height);
      if ((axis === 'h' || axis === 'both') && Math.abs(curH - ph) <= MATCH_TOL) {
        matchedH.push(p);
      }
      if ((axis === 'w' || axis === 'both') && Math.abs(curW - pw) <= MATCH_TOL) {
        matchedW.push(p);
      }
      // Track nearest horizontal neighbor for height comparison
      const ovY = Math.min(curBox.bottom, p.bottom) - Math.max(curBox.top, p.top);
      if (ovY > 10) {
        const horizDist = Math.max(0, p.left - curBox.right, curBox.left - p.right);
        if (horizDist < nearestPeerHDist) {
          nearestPeerHDist = horizDist;
          nearestPeerH = p;
        }
      }
      // Track nearest vertical neighbor for width comparison
      const ovX = Math.min(curBox.right, p.right) - Math.max(curBox.left, p.left);
      if (ovX > 10) {
        const vertDist = Math.max(0, p.top - curBox.bottom, curBox.top - p.bottom);
        if (vertDist < nearestPeerWDist) {
          nearestPeerWDist = vertDist;
          nearestPeerW = p;
        }
      }
    });

    if (matchedH.length) {
      const drawHBar = (b) => {
        const x = b.left > 34 ? Math.round(b.left - 12) : Math.round(b.right + 12);
        parts.push(`<div class="ed-size-bar v" style="left:${x}px;top:${Math.round(b.top)}px;height:${Math.max(1, Math.round(b.height))}px"></div>`);
        parts.push(`<div class="ed-size-tag" style="left:${x}px;top:${Math.round(b.cy)}px">H ${Math.round(b.height)}</div>`);
      };
      drawHBar(curBox);
      matchedH.slice(0, 3).forEach((p) => {
        parts.push(`<div class="ed-size-match-box" style="left:${Math.round(p.left)}px;top:${Math.round(p.top)}px;width:${Math.round(p.width)}px;height:${Math.round(p.height)}px"></div>`);
        drawHBar(p);
      });
    }

    if (matchedW.length) {
      const drawWBar = (b) => {
        const y = b.top > 30 ? Math.round(b.top - 12) : Math.round(b.bottom + 12);
        parts.push(`<div class="ed-size-bar h" style="left:${Math.round(b.left)}px;top:${y}px;width:${Math.max(1, Math.round(b.width))}px"></div>`);
        parts.push(`<div class="ed-size-tag" style="left:${Math.round(b.cx)}px;top:${y}px">W ${Math.round(b.width)}</div>`);
      };
      drawWBar(curBox);
      matchedW.slice(0, 3).forEach((p) => {
        if (!matchedH.includes(p)) {
          parts.push(`<div class="ed-size-match-box" style="left:${Math.round(p.left)}px;top:${Math.round(p.top)}px;width:${Math.round(p.width)}px;height:${Math.round(p.height)}px"></div>`);
        }
        drawWBar(p);
      });
    }

    let extra = '';
    if (axis === 'h') {
      if (matchedH.length) {
        extra = ` · <span class="ok">높이 일치!</span>`;
      } else if (nearestPeerH) {
        const diff = curH - Math.round(nearestPeerH.height);
        extra = ` · 옆과 ${diff > 0 ? '+' : ''}${diff}px`;
      }
    } else if (axis === 'w') {
      if (matchedW.length) {
        extra = ` · <span class="ok">너비 일치!</span>`;
      } else if (nearestPeerW) {
        const diff = curW - Math.round(nearestPeerW.width);
        extra = ` · 위/아래와 ${diff > 0 ? '+' : ''}${diff}px`;
      }
    } else {
      if (matchedH.length && matchedW.length) extra = ` · <span class="ok">크기 일치!</span>`;
      else if (matchedH.length) extra = ` · <span class="ok">높이 일치!</span>`;
      else if (matchedW.length) extra = ` · <span class="ok">너비 일치!</span>`;
    }

    const bx = Math.max(120, Math.min(1480, Math.round(curBox.cx)));
    const by = curBox.bottom < 854 ? Math.round(curBox.bottom + 14) : Math.max(12, Math.round(curBox.top - 34));
    parts.push(`<div class="ed-center-badge" style="left:${bx}px;top:${by}px">너비 <span class="ok">${curW}px</span> × 높이 <span class="ok">${curH}px</span>${extra}</div>`);
    layer.innerHTML = parts.join('');
  }

  function refreshSelectionHud() {
    const hud = document.getElementById('edSelHud');
    if (!hud) return;
    if (!ed.active || !ed.selectedEl || !document.body.contains(ed.selectedEl)) {
      hud.classList.remove('show');
      return;
    }
    const slide = ed.selectedEl.closest('section.slide');
    if (!slide || !slide.classList.contains('on')) {
      hud.classList.remove('show');
      return;
    }
    const stage = document.getElementById('stage');
    const sRect = stage.getBoundingClientRect();
    const eRect = ed.selectedEl.getBoundingClientRect();
    const sc = stageScale() || 1;
    const left = (eRect.left - sRect.left) / sc;
    const top = (eRect.top - sRect.top) / sc;
    const width = eRect.width / sc;
    const height = eRect.height / sc;
    hud.style.left = `${left - 4}px`;
    hud.style.top = `${top - 4}px`;
    hud.style.width = `${width + 8}px`;
    hud.style.height = `${height + 8}px`;
    hud.classList.toggle('flip-actions', top < 48);
    hud.classList.add('show');

    const swapBtn = document.getElementById('edHudSwap');
    const fitBtn = document.getElementById('edHudFit');
    const isSlot = ed.selectedEl.dataset.assetKind === 'slot';
    const isImg = ed.selectedEl.dataset.assetKind === 'img' || (ed.selectedType === 'custom-sticker');
    if (swapBtn) swapBtn.style.display = (isSlot || isImg) ? 'inline-block' : 'none';
    if (fitBtn) fitBtn.style.display = isSlot ? 'inline-block' : 'none';
  }

  function updateToolbarContext() {
    const tg = document.getElementById('edTextTools');
    const ag = document.getElementById('edAssetTools');
    if (!tg || !ag) return;
    const showText = ed.selectedType === 'text' || ed.selectedType === 'custom-text';
    const showAsset = Boolean(ed.selectedEl);
    tg.classList.toggle('show', showText);
    ag.classList.toggle('show', showAsset);
    const swapBtn = document.getElementById('edBtnSwapImg');
    const cropBtn = document.getElementById('edBtnCrop');
    const boxStyleBtn = document.getElementById('edBtnBoxStyle');
    const canSwap = ed.selectedType === 'asset' || ed.selectedType === 'custom-sticker';
    const isBox = ed.selectedType === 'box' || ed.selectedType === 'custom-box';
    if (swapBtn) swapBtn.style.display = canSwap ? 'inline-flex' : 'none';
    if (cropBtn) cropBtn.style.display = canSwap ? 'inline-flex' : 'none';
    if (boxStyleBtn) boxStyleBtn.style.display = isBox ? 'inline-flex' : 'none';
    if (!showText) {
      const pop = document.getElementById('edShadowPopover');
      if (pop) pop.classList.remove('open');
    }
    if (!canSwap) {
      const cpop = document.getElementById('edCropPopover');
      if (cpop) cpop.classList.remove('open');
    }
    if (!isBox) {
      const bpop = document.getElementById('edBoxPopover');
      if (bpop) bpop.classList.remove('open');
    }
    if (!showAsset) {
      const rpop = document.getElementById('edRotPopover');
      if (rpop) rpop.classList.remove('open');
    }
    syncShadowUI();
    syncCropUI();
    syncRotUI();
    syncBoxUI();
  }

  function getSelectedBoxData() {
    if (!ed.selectedEl) return null;
    const snum = currentSlideNum();
    if (ed.selectedEl.dataset.boxId) {
      const b = ensureSlideBucket(snum);
      return b.boxes[ed.selectedEl.dataset.boxId] || null;
    }
    if (ed.selectedEl.dataset.customId && ed.selectedType === 'custom-box') {
      return getCustomItem(snum, ed.selectedEl.dataset.customId);
    }
    return null;
  }

  function syncBoxUI() {
    const btn = document.getElementById('edBtnBoxStyle');
    const pop = document.getElementById('edBoxPopover');
    const bx = getSelectedBoxData();
    const isBoxTarget = Boolean(ed.selectedEl && (ed.selectedEl.dataset.boxId || ed.selectedType === 'custom-box'));
    const hasCustomStyle = Boolean(bx && (bx.bg !== undefined || bx.borderColor !== undefined || bx.borderWidth !== undefined || bx.radius !== undefined || bx.opacity !== undefined || bx.noShadow));
    if (btn) btn.classList.toggle('active', hasCustomStyle);
    if (!pop || !isBoxTarget) return;
    const cs = window.getComputedStyle(ed.selectedEl);
    const curRadius = bx && bx.radius !== undefined ? bx.radius : Math.round(parseFloat(cs.borderRadius) || 18);
    const curBW = bx && bx.borderWidth !== undefined ? bx.borderWidth : Math.round(parseFloat(cs.borderWidth) || 2);
    const curOp = bx && bx.opacity !== undefined ? Math.round(bx.opacity * 100) : Math.round((parseFloat(cs.opacity) || 1) * 100);
    const rInp = pop.querySelector('#edBoxRadius');
    const rVal = pop.querySelector('#edBoxRadiusVal');
    if (rInp) rInp.value = String(Math.max(0, Math.min(40, curRadius)));
    if (rVal) rVal.textContent = `${curRadius}px`;
    const bwInp = pop.querySelector('#edBoxBorderW');
    const bwVal = pop.querySelector('#edBoxBorderWVal');
    if (bwInp) bwInp.value = String(Math.max(0, Math.min(8, curBW)));
    if (bwVal) bwVal.textContent = `${curBW}px`;
    const opInp = pop.querySelector('#edBoxOpacity');
    const opVal = pop.querySelector('#edBoxOpacityVal');
    if (opInp) opInp.value = String(Math.max(10, Math.min(100, curOp)));
    if (opVal) opVal.textContent = `${curOp}%`;
    const boxRect = getStageBox(ed.selectedEl);
    const curH = bx && bx.height ? bx.height : Math.round((boxRect && boxRect.height) || 200);
    const curW = bx && bx.width ? bx.width : Math.round((boxRect && boxRect.width) || 320);
    const hInp = pop.querySelector('#edBoxHeight');
    const hVal = pop.querySelector('#edBoxHeightVal');
    if (hInp) hInp.value = String(Math.max(40, Math.min(840, curH)));
    if (hVal) hVal.textContent = bx && bx.height ? `${bx.height}px` : `자동(${curH}px)`;
    const wInp = pop.querySelector('#edBoxWidth');
    const wVal = pop.querySelector('#edBoxWidthVal');
    if (wInp) wInp.value = String(Math.max(80, Math.min(1520, curW)));
    if (wVal) wVal.textContent = bx && bx.width ? `${bx.width}px` : `자동(${curW}px)`;
    const curBg = bx && bx.bg !== undefined ? String(bx.bg).toUpperCase() : '';
    pop.querySelectorAll('[data-box-bg]').forEach((sw) => {
      sw.classList.toggle('active', sw.dataset.boxBg.toUpperCase() === curBg);
    });
    const curBc = bx && bx.borderColor !== undefined ? String(bx.borderColor).toUpperCase() : '';
    pop.querySelectorAll('[data-box-bc]').forEach((sw) => {
      sw.classList.toggle('active', sw.dataset.boxBc.toUpperCase() === curBc);
    });
  }

  function updateSelectedBoxStyle(mutator, recordUndo = true) {
    if (!ed.selectedEl) return;
    const el = ed.selectedEl;
    if (el.dataset.customId && ed.selectedType === 'custom-box') {
      if (recordUndo) pushUndo();
      const snum = currentSlideNum();
      const item = getCustomItem(snum, el.dataset.customId);
      if (!item) return;
      const next = mutator({ ...item });
      if (next === null) {
        item.bg = '#F8F0DE';
        item.borderColor = '#1B1615';
        item.borderWidth = 2;
        item.radius = 18;
        item.opacity = 1;
        delete item.noShadow;
      } else {
        Object.assign(item, next);
      }
      applyCustomBoxStyle(el, item);
      syncBoxUI();
      refreshSelectionHud();
      scheduleSave();
      return;
    }
    if (!el.dataset.boxId) return;
    if (recordUndo) pushUndo();
    const id = el.dataset.boxId;
    const snum = currentSlideNum();
    const b = ensureSlideBucket(snum);
    const cur = { ...(b.boxes[id] || {}) };
    const next = mutator(cur);
    if (next === null) {
      delete b.boxes[id];
      applyBoxStyle(el, null, ed.originals.boxes[id]);
    } else {
      b.boxes[id] = next;
      applyBoxStyle(el, next, ed.originals.boxes[id]);
    }
    syncBoxUI();
    refreshSelectionHud();
    scheduleSave();
  }

  function getSelectedRotData() {
    if (!ed.selectedEl) return { rot: 0, flipX: false, flipY: false };
    const snum = currentSlideNum();
    const b = ensureSlideBucket(snum);
    let src = null;
    if (ed.selectedEl.dataset.customId) src = getCustomItem(snum, ed.selectedEl.dataset.customId);
    else if (ed.selectedEl.dataset.assetId) src = b.transforms[ed.selectedEl.dataset.assetId];
    else if (ed.selectedEl.dataset.boxId) src = b.boxes[ed.selectedEl.dataset.boxId];
    else if (ed.selectedEl.dataset.editId) src = b.texts[ed.selectedEl.dataset.editId];
    return {
      rot: Number((src && src.rot) || 0),
      flipX: Boolean(src && src.flipX),
      flipY: Boolean(src && src.flipY)
    };
  }

  function syncRotUI() {
    const btn = document.getElementById('edBtnRotate');
    const pop = document.getElementById('edRotPopover');
    const cur = getSelectedRotData();
    const isActive = Boolean(cur.rot || cur.flipX || cur.flipY);
    if (btn) btn.classList.toggle('active', isActive);
    if (!pop) return;
    const slider = pop.querySelector('#edRotSlider');
    const valEl = pop.querySelector('#edRotVal');
    const clamped = Math.max(-180, Math.min(180, Math.round(cur.rot)));
    if (slider) slider.value = String(clamped);
    if (valEl) valEl.textContent = `${clamped > 0 ? '+' : ''}${clamped}°`;
    pop.querySelectorAll('[data-rot-preset]').forEach((pBtn) => {
      pBtn.classList.toggle('active', Number(pBtn.dataset.rotPreset) === clamped);
    });
    const fx = pop.querySelector('#edFlipX');
    const fy = pop.querySelector('#edFlipY');
    if (fx) fx.classList.toggle('active', cur.flipX);
    if (fy) fy.classList.toggle('active', cur.flipY);
  }

  function getSelectedCropData() {
    if (!ed.selectedEl) return null;
    const snum = currentSlideNum();
    const b = ensureSlideBucket(snum);
    if (ed.selectedEl.dataset.customId) {
      const item = getCustomItem(snum, ed.selectedEl.dataset.customId);
      return item ? item.crop || null : null;
    }
    if (ed.selectedEl.dataset.assetId) {
      const tr = b.transforms[ed.selectedEl.dataset.assetId];
      return tr ? tr.crop || null : null;
    }
    return null;
  }

  function syncCropUI() {
    const btn = document.getElementById('edBtnCrop');
    const pop = document.getElementById('edCropPopover');
    const crop = getSelectedCropData();
    const isActive = Boolean(formatCropClip(crop));
    if (btn) btn.classList.toggle('active', isActive);
    if (!pop) return;
    const cur = { top: 0, right: 0, bottom: 0, left: 0, shape: 'rect', ...(crop || {}) };
    pop.querySelectorAll('[data-crop-shape]').forEach((sBtn) => {
      sBtn.classList.toggle('active', sBtn.dataset.cropShape === cur.shape);
    });
    ['top', 'bottom', 'left', 'right'].forEach((edge) => {
      const inp = pop.querySelector(`#edCrop_${edge}`);
      const lbl = pop.querySelector(`#edCropVal_${edge}`);
      if (inp) inp.value = String(cur[edge] || 0);
      if (lbl) lbl.textContent = `${cur[edge] || 0}%`;
    });
  }

  function updateSelectedCrop(mutator, recordUndo = true) {
    if (!ed.selectedEl) return;
    const el = ed.selectedEl;
    if (!el.dataset.assetId && !el.dataset.customId) return;
    if (recordUndo) pushUndo();
    const snum = currentSlideNum();
    const b = ensureSlideBucket(snum);
    if (el.dataset.customId) {
      const item = getCustomItem(snum, el.dataset.customId);
      if (!item) return;
      const next = mutator(item.crop ? { ...item.crop } : null);
      if (!next || !formatCropClip(next)) delete item.crop;
      else item.crop = next;
      applyCropStyle(el, item.crop);
    } else if (el.dataset.assetId) {
      const id = el.dataset.assetId;
      const tr = { dx: 0, dy: 0, scale: 1, rot: 0, hidden: false, ...(b.transforms[id] || {}) };
      const next = mutator(tr.crop ? { ...tr.crop } : null);
      if (!next || !formatCropClip(next)) delete tr.crop;
      else tr.crop = next;
      b.transforms[id] = tr;
      applyCropStyle(el, tr.crop);
    }
    syncCropUI();
    scheduleSave();
  }

  function getSelectedShadowData() {
    if (!ed.selectedEl) return null;
    const snum = currentSlideNum();
    const b = ensureSlideBucket(snum);
    if (ed.selectedEl.dataset.customId) {
      const item = getCustomItem(snum, ed.selectedEl.dataset.customId);
      return item ? item.shadow || null : null;
    }
    if (ed.selectedEl.dataset.editId) {
      const patch = b.texts[ed.selectedEl.dataset.editId];
      return patch ? patch.shadow || null : null;
    }
    return null;
  }

  function syncShadowUI() {
    const btn = document.getElementById('edShadowBtn');
    const pop = document.getElementById('edShadowPopover');
    const sh = getSelectedShadowData();
    const isOn = Boolean(sh && sh.enabled !== false);
    if (btn) btn.classList.toggle('active', isOn);
    if (!pop) return;
    const cur = { ...DEFAULT_SHADOW, ...(sh || {}), enabled: isOn };
    const toggle = pop.querySelector('#edShadowToggle');
    if (toggle) {
      toggle.classList.toggle('on', cur.enabled);
      toggle.textContent = cur.enabled ? 'ON' : 'OFF';
    }
    pop.querySelectorAll('.ed-dir-btn').forEach((dBtn) => {
      dBtn.classList.toggle('active', dBtn.dataset.dir === cur.dir);
    });
    const normColor = String(cur.color || '#1B1615').toUpperCase();
    pop.querySelectorAll('.ed-shadow-swatch').forEach((sw) => {
      sw.classList.toggle('active', sw.dataset.hex.toUpperCase() === normColor);
    });
    const colorInput = pop.querySelector('#edShadowColorPicker');
    if (colorInput && /^#[0-9A-F]{6}$/i.test(normColor)) {
      colorInput.value = normColor;
    }
    const distEl = pop.querySelector('#edShadowDist');
    const blurEl = pop.querySelector('#edShadowBlur');
    const opEl = pop.querySelector('#edShadowOpacity');
    if (distEl) {
      distEl.value = String(cur.dist);
      const val = pop.querySelector('#edShadowDistVal');
      if (val) val.textContent = `${cur.dist}px`;
    }
    if (blurEl) {
      blurEl.value = String(cur.blur);
      const val = pop.querySelector('#edShadowBlurVal');
      if (val) val.textContent = `${cur.blur}px`;
    }
    if (opEl) {
      const pct = Math.round((cur.opacity ?? 0.65) * 100);
      opEl.value = String(pct);
      const val = pop.querySelector('#edShadowOpacityVal');
      if (val) val.textContent = `${pct}%`;
    }
  }

  function updateSelectedShadow(mutator, recordUndo = true) {
    if (!ed.selectedEl) return;
    const el = ed.selectedEl;
    if (!el.dataset.editId && !el.dataset.customId) return;
    if (recordUndo) pushUndo();
    const snum = currentSlideNum();
    const b = ensureSlideBucket(snum);
    if (el.dataset.customId) {
      const item = getCustomItem(snum, el.dataset.customId);
      if (!item) return;
      const next = mutator(item.shadow ? { ...item.shadow } : null);
      if (next === null) delete item.shadow;
      else item.shadow = next;
      applyTextShadow(el, item.shadow, '');
    } else if (el.dataset.editId) {
      const id = el.dataset.editId;
      const patch = { ...(b.texts[id] || {}) };
      const next = mutator(patch.shadow ? { ...patch.shadow } : null);
      if (next === null) delete patch.shadow;
      else patch.shadow = next;
      b.texts[id] = patch;
      const orig = ed.originals.texts[id];
      applyTextShadow(el, patch.shadow, orig ? orig.textShadow : '');
    }
    syncShadowUI();
    scheduleSave();
  }

  function selectElement(type, el) {
    ed.selectedType = type;
    ed.selectedEl = el;
    ed.selectedSlideNum = currentSlideNum();
    ed.selectedId = el.dataset.editId || el.dataset.assetId || el.dataset.boxId || el.dataset.customId || null;
    updateToolbarContext();
    refreshSelectionHud();
  }

  function getCustomItem(slideNum, customId) {
    const b = ensureSlideBucket(slideNum);
    return b.custom.find((c) => c.id === customId) || null;
  }

  function recordTextEdit(el) {
    const snum = currentSlideNum();
    const b = ensureSlideBucket(snum);
    if (el.dataset.customId) {
      const item = getCustomItem(snum, el.dataset.customId);
      if (item) item.html = el.innerHTML;
    } else if (el.dataset.editId) {
      const id = el.dataset.editId;
      b.texts[id] = { ...(b.texts[id] || {}), html: el.innerHTML };
    }
    scheduleSave();
  }

  function stripPastedInlineStyles(el) {
    if (!el) return false;
    let changed = false;
    el.querySelectorAll('[style]').forEach((child) => {
      const s = child.style;
      if (s.color || s.fontSize || s.fontFamily || s.fontWeight || s.backgroundColor || s.textAlign || s.whiteSpace) {
        s.color = '';
        s.fontSize = '';
        s.fontFamily = '';
        s.fontWeight = '';
        s.backgroundColor = '';
        s.textAlign = '';
        s.whiteSpace = '';
        if (!child.getAttribute('style') || !child.getAttribute('style').trim()) {
          child.removeAttribute('style');
        }
        changed = true;
      }
    });
    return changed;
  }

  function updateSelectedTextStyle(fn, recordUndo = true) {
    if (!ed.selectedEl) return;
    if (recordUndo) pushUndo();
    const el = ed.selectedEl;
    const snum = currentSlideNum();
    const b = ensureSlideBucket(snum);
    const cs = window.getComputedStyle(el);
    const curSize = Math.round(parseFloat(cs.fontSize) || 24);
    const cleaned = stripPastedInlineStyles(el);
    if (el.dataset.customId) {
      const item = getCustomItem(snum, el.dataset.customId);
      if (!item) return;
      if (cleaned) item.html = el.innerHTML;
      fn(item, curSize);
      el.style.fontSize = `${item.fontSize}px`;
      el.style.color = item.color;
      el.style.fontWeight = item.bold ? '800' : '400';
      el.style.textAlign = item.align || 'left';
      el.style.fontFamily = fontStack(item.fontFamily || 'pen');
    } else if (el.dataset.editId) {
      const id = el.dataset.editId;
      const patch = { ...(b.texts[id] || {}) };
      if (cleaned) patch.html = el.innerHTML;
      if (!patch.fontSize) patch.fontSize = curSize;
      fn(patch, curSize);
      b.texts[id] = patch;
      if (patch.fontSize) el.style.fontSize = `${patch.fontSize}px`;
      if (patch.color) el.style.color = patch.color;
      if (patch.fontWeight) el.style.fontWeight = patch.fontWeight;
      if (patch.textAlign) el.style.textAlign = patch.textAlign;
      if (patch.fontFamily) el.style.fontFamily = fontStack(patch.fontFamily);
    }
    refreshSelectionHud();
    scheduleSave();
  }

  function updateSelectedTransform(fn, recordUndo = true) {
    if (!ed.selectedEl) return;
    if (recordUndo) pushUndo();
    const el = ed.selectedEl;
    const snum = currentSlideNum();
    const b = ensureSlideBucket(snum);
    if (el.dataset.customId) {
      const item = getCustomItem(snum, el.dataset.customId);
      if (!item) return;
      fn(item, true);
      el.style.left = `${item.x}px`;
      el.style.top = `${item.y}px`;
      el.style.transform = formatCustomTransform(item);
    } else if (el.dataset.assetId) {
      const id = el.dataset.assetId;
      const tr = { dx: 0, dy: 0, scale: 1, rot: 0, flipX: false, flipY: false, hidden: false, ...(b.transforms[id] || {}) };
      fn(tr, false);
      b.transforms[id] = tr;
      applyTransformStyle(el, tr);
    } else if (el.dataset.boxId) {
      const id = el.dataset.boxId;
      const tr = { dx: 0, dy: 0, scale: 1, rot: 0, flipX: false, flipY: false, hidden: false, ...(b.boxes[id] || {}) };
      fn(tr, false);
      b.boxes[id] = tr;
      applyTransformStyle(el, tr);
    } else if (el.dataset.editId) {
      const id = el.dataset.editId;
      const tr = { dx: 0, dy: 0, scale: 1, rot: 0, flipX: false, flipY: false, hidden: false, ...(b.texts[id] || {}) };
      fn(tr, false);
      b.texts[id] = tr;
      applyTransformStyle(el, tr);
    }
    syncRotUI();
    refreshSelectionHud();
    scheduleSave();
  }

  function deleteSelected() {
    if (!ed.selectedEl) return;
    pushUndo();
    const el = ed.selectedEl;
    const snum = currentSlideNum();
    const b = ensureSlideBucket(snum);
    if (el.dataset.customId) {
      b.custom = b.custom.filter((c) => c.id !== el.dataset.customId);
      el.remove();
    } else if (el.dataset.assetId) {
      const id = el.dataset.assetId;
      if (el.dataset.assetKind === 'slot' && b.slotImgs[id]) {
        delete b.slotImgs[id];
        const orig = ed.originals.slots[id];
        if (orig) {
          el.innerHTML = orig.html;
          el.classList.toggle('has-img', orig.hasImg);
          el.classList.remove('fit-contain');
        }
      } else {
        b.transforms[id] = { ...(b.transforms[id] || {}), hidden: true };
        el.classList.add('ed-hidden');
      }
    } else if (el.dataset.boxId) {
      const id = el.dataset.boxId;
      b.boxes[id] = { ...(b.boxes[id] || {}), hidden: true };
      el.classList.add('ed-hidden');
    } else if (el.dataset.editId) {
      const id = el.dataset.editId;
      b.texts[id] = { ...(b.texts[id] || {}), hidden: true };
      el.classList.add('ed-hidden');
    }
    clearSelection();
    scheduleSave();
  }

  function resetSelectedTransform() {
    if (!ed.selectedEl) return;
    pushUndo();
    const el = ed.selectedEl;
    const snum = currentSlideNum();
    const b = ensureSlideBucket(snum);
    if (el.dataset.customId) {
      const item = getCustomItem(snum, el.dataset.customId);
      if (item) {
        item.scale = 1;
        item.rot = 0;
        item.flipX = false;
        item.flipY = false;
        delete item.width;
        if (item.type === 'text') delete item.height;
        else item.height = 180;
        el.style.width = '';
        el.style.height = item.type === 'sticker' ? '180px' : '';
        el.style.transform = '';
      }
    } else if (el.dataset.assetId) {
      const id = el.dataset.assetId;
      if (b.transforms[id]) {
        const keepSrc = b.transforms[id].src;
        const keepCrop = b.transforms[id].crop;
        b.transforms[id] = {};
        if (keepSrc) b.transforms[id].src = keepSrc;
        if (keepCrop) b.transforms[id].crop = keepCrop;
        const orig = el.dataset.assetKind === 'slot' ? ed.originals.slots[id] : ed.originals.assets[id];
        applySizeStyle(el, null, orig);
        applyTransformStyle(el, b.transforms[id]);
      }
    } else if (el.dataset.boxId) {
      const id = el.dataset.boxId;
      if (b.boxes[id]) {
        b.boxes[id].dx = 0;
        b.boxes[id].dy = 0;
        b.boxes[id].scale = 1;
        b.boxes[id].rot = 0;
        b.boxes[id].flipX = false;
        b.boxes[id].flipY = false;
        b.boxes[id].hidden = false;
        delete b.boxes[id].width;
        delete b.boxes[id].height;
        delete b.boxes[id].flowRect;
        applyBoxStyle(el, b.boxes[id], ed.originals.boxes[id]);
        applyTransformStyle(el, b.boxes[id]);
      }
    } else if (el.dataset.editId) {
      const id = el.dataset.editId;
      if (b.texts[id]) {
        b.texts[id].dx = 0;
        b.texts[id].dy = 0;
        b.texts[id].scale = 1;
        b.texts[id].rot = 0;
        b.texts[id].flipX = false;
        b.texts[id].flipY = false;
        b.texts[id].hidden = false;
        delete b.texts[id].width;
        delete b.texts[id].height;
        delete b.texts[id].flowRect;
        applySizeStyle(el, null, ed.originals.texts[id]);
        applyTransformStyle(el, b.texts[id]);
      }
    }
    syncRotUI();
    syncBoxUI();
    refreshSelectionHud();
    scheduleSave();
  }

  function toggleSlotFit() {
    if (!ed.selectedEl || ed.selectedEl.dataset.assetKind !== 'slot') return;
    pushUndo();
    const snum = currentSlideNum();
    const id = ed.selectedEl.dataset.assetId;
    const b = ensureSlideBucket(snum);
    const info = b.slotImgs[id];
    if (!info) return;
    info.fit = info.fit === 'contain' ? 'cover' : 'contain';
    ed.selectedEl.classList.toggle('fit-contain', info.fit === 'contain');
    scheduleSave();
  }

  async function uploadOrInlineFile(file) {
    const dataUrl = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
    if (ed.serverReady) {
      try {
        const res = await fetch('/__api/upload-image', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ filename: file.name, dataUrl })
        });
        const j = await res.json();
        if (res.ok && j.ok && j.url) return j.url;
      } catch (_) {}
    }
    return dataUrl;
  }

  function openImagePicker(action) {
    ed.pendingFileAction = action;
    const input = document.getElementById('edFileInput');
    if (input) {
      input.value = '';
      input.click();
    }
  }

  function addCustomText() {
    pushUndo();
    const snum = currentSlideNum();
    const slide = currentSlideEl();
    if (!slide) return;
    const b = ensureSlideBucket(snum);
    const item = {
      id: `ct-${Date.now().toString(36)}`,
      type: 'text',
      x: 560,
      y: 360,
      html: '여기에 텍스트 입력',
      fontSize: 48,
      fontFamily: 'pen',
      color: '#E3CA63',
      bold: false,
      align: 'center',
      scale: 1,
      rot: 0
    };
    b.custom.push(item);
    const node = buildCustomNode(snum, item);
    slide.appendChild(node);
    selectElement('custom-text', node);
    node.focus();
    scheduleSave();
  }

  function addCustomSticker(src) {
    pushUndo();
    const snum = currentSlideNum();
    const slide = currentSlideEl();
    if (!slide) return;
    const b = ensureSlideBucket(snum);
    const item = {
      id: `cs-${Date.now().toString(36)}`,
      type: 'sticker',
      x: 680,
      y: 330,
      src,
      height: 180,
      scale: 1,
      rot: 0
    };
    b.custom.push(item);
    const node = buildCustomNode(snum, item);
    slide.appendChild(node);
    const drawer = document.getElementById('edStickerDrawer');
    if (drawer) drawer.classList.remove('open');
    const img = node.querySelector('img');
    if (img) img.onload = () => refreshSelectionHud();
    selectElement('custom-sticker', node);
    scheduleSave();
  }

  function rgbToHex(str) {
    if (!str) return null;
    const s = String(str).trim();
    if (/^#[0-9a-f]{6}$/i.test(s)) return s.toUpperCase();
    if (/^#[0-9a-f]{3}$/i.test(s)) {
      return ('#' + s[1] + s[1] + s[2] + s[2] + s[3] + s[3]).toUpperCase();
    }
    const m = s.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*([\d.]+))?\s*\)/i);
    if (!m) return null;
    if (m[4] !== undefined && parseFloat(m[4]) <= 0.02) return null;
    const h = (n) => Math.max(0, Math.min(255, Number(n))).toString(16).padStart(2, '0').toUpperCase();
    return `#${h(m[1])}${h(m[2])}${h(m[3])}`;
  }

  function detectFontKey(fontFamilyStr) {
    const f = String(fontFamilyStr || '').toLowerCase();
    if (f.includes('nanum pen')) return 'pen';
    if (f.includes('caveat')) return 'hand';
    return 'sans';
  }

  function serializeElementToCustom(el) {
    if (!el) return null;
    const snum = currentSlideNum();
    const b = ensureSlideBucket(snum);
    if (el.dataset.customId) {
      const item = getCustomItem(snum, el.dataset.customId);
      return item ? JSON.parse(JSON.stringify(item)) : null;
    }
    const box = getStageBox(el);
    if (!box) return null;
    const cs = window.getComputedStyle(el);

    if (el.dataset.editId) {
      const patch = b.texts[el.dataset.editId] || {};
      const elScale = Math.max(0.1, Number(patch.scale || 1));
      const rawFont = parseFloat(cs.fontSize) || 28;
      const fw = parseInt(cs.fontWeight, 10) || 400;
      const item = {
        type: 'text',
        x: Math.round(box.left),
        y: Math.round(box.top),
        html: el.innerHTML,
        fontSize: Math.max(12, Math.min(180, Math.round(rawFont * elScale))),
        fontFamily: patch.fontFamily || detectFontKey(cs.fontFamily),
        color: patch.color || rgbToHex(cs.color) || '#F1EBD3',
        bold: fw >= 600,
        align: patch.textAlign || cs.textAlign || 'left',
        scale: 1,
        rot: Number(patch.rot || 0),
        flipX: Boolean(patch.flipX),
        flipY: Boolean(patch.flipY)
      };
      if (patch.width) item.width = Math.round(patch.width * elScale);
      if (patch.shadow) item.shadow = JSON.parse(JSON.stringify(patch.shadow));
      return item;
    }

    if (el.dataset.assetId) {
      const tr = b.transforms[el.dataset.assetId] || {};
      const img = el.tagName === 'IMG' ? el : el.querySelector('img');
      if (!img) return null;
      const src = img.getAttribute('src') || img.src;
      if (!src) return null;
      const item = {
        type: 'sticker',
        x: Math.round(box.left),
        y: Math.round(box.top),
        src,
        height: Math.max(24, Math.round(box.height)),
        scale: 1,
        rot: Number(tr.rot || 0),
        flipX: Boolean(tr.flipX),
        flipY: Boolean(tr.flipY)
      };
      if (tr.crop) item.crop = JSON.parse(JSON.stringify(tr.crop));
      return item;
    }

    if (el.dataset.boxId) {
      const bx = b.boxes[el.dataset.boxId] || {};
      return {
        type: 'box',
        x: Math.round(box.left),
        y: Math.round(box.top),
        width: Math.max(40, Math.round(box.width)),
        height: Math.max(24, Math.round(box.height)),
        bg: bx.bg !== undefined ? bx.bg : (cs.backgroundColor || '#F8F0DE'),
        borderColor: bx.borderColor !== undefined ? bx.borderColor : (rgbToHex(cs.borderColor) || '#1B1615'),
        borderWidth: bx.borderWidth !== undefined ? bx.borderWidth : Math.round(parseFloat(cs.borderWidth) || 2),
        radius: bx.radius !== undefined ? bx.radius : Math.round(parseFloat(cs.borderRadius) || 18),
        opacity: bx.opacity !== undefined ? bx.opacity : (parseFloat(cs.opacity) || 1),
        noShadow: Boolean(bx.noShadow),
        boxShadow: cs.boxShadow && cs.boxShadow !== 'none' ? cs.boxShadow : '6px 6px 0 rgba(27, 22, 21, 0.28)',
        scale: 1,
        rot: Number(bx.rot || 0),
        flipX: Boolean(bx.flipX),
        flipY: Boolean(bx.flipY)
      };
    }
    return null;
  }

  function spawnCustomClone(template, offsetX = 0, offsetY = 0) {
    if (!template) return null;
    const snum = currentSlideNum();
    const slide = currentSlideEl();
    if (!slide) return null;
    const b = ensureSlideBucket(snum);
    const clone = JSON.parse(JSON.stringify(template));
    const prefix = clone.type === 'text' ? 'ct' : (clone.type === 'box' ? 'cb' : 'cs');
    clone.id = `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;
    clone.x = Math.max(-200, Math.min(1560, Math.round((clone.x || 120) + offsetX)));
    clone.y = Math.max(-100, Math.min(860, Math.round((clone.y || 120) + offsetY)));
    b.custom.push(clone);
    const node = buildCustomNode(snum, clone);
    slide.appendChild(node);
    const selType = clone.type === 'text' ? 'custom-text' : (clone.type === 'box' ? 'custom-box' : 'custom-sticker');
    selectElement(selType, node);
    return { item: clone, el: node, selType };
  }

  function copySelectedElement() {
    if (!ed.selectedEl) return false;
    const snap = serializeElementToCustom(ed.selectedEl);
    if (!snap) {
      showToast('이 요소는 복사할 수 없습니다', false);
      return false;
    }
    ed.clipboard = snap;
    ed.clipboardSlideNum = currentSlideNum();
    ed.clipboardPasteCount = 0;
    if (document.activeElement && document.activeElement.isContentEditable && document.activeElement.blur) {
      document.activeElement.blur();
    }
    showToast('📋 복사됨! Ctrl+V로 붙여넣기 (다른 슬라이드도 가능)');
    return true;
  }

  function pasteClipboardElement() {
    if (!ed.clipboard) return false;
    const snum = currentSlideNum();
    const sameSlide = ed.clipboardSlideNum === snum;
    ed.clipboardPasteCount = sameSlide ? (ed.clipboardPasteCount + 1) : 0;
    const off = sameSlide ? (ed.clipboardPasteCount * 24) : 0;
    pushUndo();
    const res = spawnCustomClone(ed.clipboard, off, off);
    if (!res) return false;
    if (!sameSlide) {
      ed.clipboardSlideNum = snum;
      ed.clipboardPasteCount = 0;
    }
    scheduleSave();
    showToast('📌 붙여넣기 완료!');
    return true;
  }

  let eyedropCanvas = null;
  function sampleImagePixel(img, clientX, clientY) {
    try {
      const rect = img.getBoundingClientRect();
      if (!rect.width || !rect.height || !img.naturalWidth || !img.naturalHeight) return null;
      const rx = (clientX - rect.left) / rect.width;
      const ry = (clientY - rect.top) / rect.height;
      if (rx < 0 || rx > 1 || ry < 0 || ry > 1) return null;
      const ix = Math.max(0, Math.min(img.naturalWidth - 1, Math.floor(rx * img.naturalWidth)));
      const iy = Math.max(0, Math.min(img.naturalHeight - 1, Math.floor(ry * img.naturalHeight)));
      if (!eyedropCanvas) {
        eyedropCanvas = document.createElement('canvas');
        eyedropCanvas.width = 1;
        eyedropCanvas.height = 1;
      }
      const ctx = eyedropCanvas.getContext('2d', { willReadFrequently: true });
      ctx.clearRect(0, 0, 1, 1);
      ctx.drawImage(img, ix, iy, 1, 1, 0, 0, 1, 1);
      const d = ctx.getImageData(0, 0, 1, 1).data;
      if (d[3] < 15) return null;
      const h = (n) => n.toString(16).padStart(2, '0').toUpperCase();
      return `#${h(d[0])}${h(d[1])}${h(d[2])}`;
    } catch (_) {
      return null;
    }
  }

  function parseRgba(str) {
    if (!str) return null;
    const m = String(str).match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*([\d.]+))?\s*\)/i);
    if (!m) return null;
    return {
      r: Number(m[1]),
      g: Number(m[2]),
      b: Number(m[3]),
      a: m[4] === undefined ? 1 : parseFloat(m[4])
    };
  }

  function rgbaToHex(r, g, b) {
    const h = (n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0').toUpperCase();
    return `#${h(r)}${h(g)}${h(b)}`;
  }

  function sampleColorAtPoint(clientX, clientY) {
    const stack = document.elementsFromPoint(clientX, clientY) || [];
    const layers = [];
    for (const node of stack) {
      if (!node || node.nodeType !== 1) continue;
      if (node.closest('#edEyedropLoupe, #edSelHud, #edGuideLayer, #editorToolbar, .ed-shadow-popover, .ed-sticker-drawer')) continue;
      if (node.tagName === 'IMG') {
        const px = sampleImagePixel(node, clientX, clientY);
        if (px) return px;
        continue;
      }
      const cs = window.getComputedStyle(node);
      const bg = parseRgba(cs.backgroundColor);
      const isTextLike = node.matches('[data-edit-id], .custom-text, h1, h2, h3, p, td, span, b, strong') && node.childElementCount === 0;
      if (isTextLike && layers.length === 0 && (!bg || bg.a < 0.25)) {
        const fg = parseRgba(cs.color);
        if (fg && fg.a > 0.2) return rgbaToHex(fg.r, fg.g, fg.b);
      }
      if (bg && bg.a > 0.02) {
        layers.push(bg);
        if (bg.a >= 0.99) break;
      }
      if (node.matches('section.slide')) {
        if (node.classList.contains('theme-navy')) layers.push({ r: 47, g: 68, b: 94, a: 1 });
        else if (node.classList.contains('theme-pine')) layers.push({ r: 36, g: 82, b: 56, a: 1 });
        else layers.push({ r: 159, g: 27, b: 23, a: 1 });
        break;
      }
    }
    if (!layers.length) return '#9F1B17';
    let r = 159, g = 27, b = 23;
    for (let i = layers.length - 1; i >= 0; i--) {
      const l = layers[i];
      r = l.r * l.a + r * (1 - l.a);
      g = l.g * l.a + g * (1 - l.a);
      b = l.b * l.a + b * (1 - l.a);
    }
    return rgbaToHex(r, g, b);
  }

  function updatePickedChipUI(hex) {
    const chip = document.getElementById('edPickedChip');
    if (!chip || !hex) return;
    chip.classList.add('show');
    chip.title = `최근 추출색 ${hex} — 클릭하면 선택한 텍스트/박스에 적용`;
    const dot = chip.querySelector('.ed-picked-dot');
    const lbl = chip.querySelector('.ed-picked-label');
    if (dot) dot.style.background = hex;
    if (lbl) lbl.textContent = hex;
  }

  function applyPickedColor(rawHex) {
    const hex = rgbToHex(rawHex);
    if (!hex) return;
    ed.lastPickedColor = hex;
    updatePickedChipUI(hex);
    const textPicker = document.getElementById('edTextColorPicker');
    if (textPicker) textPicker.value = hex;
    const shadowPop = document.getElementById('edShadowPopover');
    const isText = ed.selectedType === 'text' || ed.selectedType === 'custom-text';
    const isBox = ed.selectedType === 'box' || ed.selectedType === 'custom-box';

    if (isText && shadowPop && shadowPop.classList.contains('open')) {
      updateSelectedShadow((cur) => ({ ...DEFAULT_SHADOW, ...(cur || {}), enabled: true, color: hex }));
      showToast(`💉 글자 그림자색 적용: ${hex}`);
    } else if (isText) {
      updateSelectedTextStyle((p) => { p.color = hex; });
      showToast(`💉 글자색 적용: ${hex}`);
    } else if (isBox) {
      updateSelectedBoxStyle((cur) => ({ ...cur, bg: hex }));
      showToast(`💉 박스 배경색 적용: ${hex}`);
    } else {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(hex).catch(() => {});
      }
      showToast(`💉 색상 추출: ${hex} (클립보드 복사 · 텍스트/박스 선택 후 상단 칩 클릭해 적용)`);
    }
  }

  let eyedropListeners = null;
  function stopEyedropper() {
    ed.eyedropActive = false;
    document.body.classList.remove('ed-eyedropper-mode');
    const btn = document.getElementById('edBtnEyedrop');
    if (btn) btn.classList.remove('active');
    const loupe = document.getElementById('edEyedropLoupe');
    if (loupe) loupe.classList.remove('show');
    if (eyedropListeners) {
      window.removeEventListener('pointermove', eyedropListeners.onMove, true);
      window.removeEventListener('pointerdown', eyedropListeners.onDown, true);
      window.removeEventListener('contextmenu', eyedropListeners.onCancel, true);
      eyedropListeners = null;
    }
  }

  function startStageEyedropper() {
    stopEyedropper();
    ed.eyedropActive = true;
    document.body.classList.add('ed-eyedropper-mode');
    const btn = document.getElementById('edBtnEyedrop');
    if (btn) btn.classList.add('active');
    const loupe = document.getElementById('edEyedropLoupe');
    const sw = loupe && loupe.querySelector('.ed-eyedrop-swatch');
    const hx = loupe && loupe.querySelector('.ed-eyedrop-hex');

    const updateLoupe = (x, y) => {
      const hex = sampleColorAtPoint(x, y);
      if (sw) sw.style.background = hex;
      if (hx) hx.textContent = hex;
      if (loupe) {
        const lx = Math.min(window.innerWidth - 210, x + 16);
        const ly = Math.max(12, y - 42);
        loupe.style.left = `${lx}px`;
        loupe.style.top = `${ly}px`;
        loupe.classList.add('show');
      }
      return hex;
    };

    const onMove = (ev) => {
      updateLoupe(ev.clientX, ev.clientY);
    };
    const onDown = (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      if (ev.button === 2) {
        stopEyedropper();
        showToast('스포이드를 취소했습니다');
        return;
      }
      const hex = sampleColorAtPoint(ev.clientX, ev.clientY);
      stopEyedropper();
      applyPickedColor(hex);
    };
    const onCancel = (ev) => {
      ev.preventDefault();
      stopEyedropper();
    };
    eyedropListeners = { onMove, onDown, onCancel };
    window.addEventListener('pointermove', onMove, true);
    window.addEventListener('pointerdown', onDown, true);
    window.addEventListener('contextmenu', onCancel, true);
    showToast('💉 잉크(스포이드) 켜짐 — 원하는 색을 클릭하세요 (ESC 취소)');
  }

  function startEyedropper() {
    if (!ed.active) return;
    if (ed.eyedropActive) {
      stopEyedropper();
      return;
    }
    startStageEyedropper();
  }

  function setEditMode(on) {
    ed.active = Boolean(on);
    document.body.classList.toggle('edit-mode', ed.active);
    if (hooks().fitStage) hooks().fitStage();
    const btn = document.getElementById('btnEditMode');
    if (btn) {
      btn.classList.toggle('editing', ed.active);
      btn.textContent = ed.active ? '✅ 편집 완료 (E)' : '✏️ 편집 (E)';
    }
    document.querySelectorAll('section.slide [data-edit-id], section.slide .custom-text').forEach((el) => {
      if (ed.active) el.setAttribute('contenteditable', 'true');
      else el.removeAttribute('contenteditable');
    });
    if (!ed.active) {
      stopEyedropper();
      clearSelection();
      const drawer = document.getElementById('edStickerDrawer');
      if (drawer) drawer.classList.remove('open');
      const shadowPop = document.getElementById('edShadowPopover');
      if (shadowPop) shadowPop.classList.remove('open');
      const cropPop = document.getElementById('edCropPopover');
      if (cropPop) cropPop.classList.remove('open');
      const rotPop = document.getElementById('edRotPopover');
      if (rotPop) rotPop.classList.remove('open');
      const boxPop = document.getElementById('edBoxPopover');
      if (boxPop) boxPop.classList.remove('open');
      showToast('발표 모드로 돌아왔습니다');
    } else {
      showToast('✏️ 편집 모드: 텍스트 클릭 수정 · 이미지 드래그 이동/크기조절');
    }
  }

  function resetCurrentSlide() {
    const snum = currentSlideNum();
    if (!confirm(`${snum}번 슬라이드의 모든 편집 내용을 원래 상태로 되돌릴까요?`)) return;
    pushUndo();
    delete ed.data.slides[String(snum)];
    clearSelection();
    applyAllEdits();
    if (ed.active) {
      document.querySelectorAll('section.slide [data-edit-id]').forEach((el) => el.setAttribute('contenteditable', 'true'));
    }
    scheduleSave(true);
    showToast(`${snum}번 슬라이드를 초기화했습니다`);
  }

  function undoLast() {
    if (!ed.undoStack.length) {
      showToast('되돌릴 편집 기록이 없습니다', false);
      return;
    }
    const prev = ed.undoStack.pop();
    try {
      ed.data = JSON.parse(prev);
      clearSelection();
      applyAllEdits();
      if (ed.active) {
        document.querySelectorAll('section.slide [data-edit-id], section.slide .custom-text').forEach((el) => {
          el.setAttribute('contenteditable', 'true');
        });
      }
      scheduleSave();
      showToast('↩️ 실행 취소했습니다');
    } catch (_) {}
  }

  function exportJson() {
    const blob = new Blob([JSON.stringify(ed.data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'slide-edits.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast('📥 slide-edits.json 백업 파일 다운로드 완료');
  }

  function buildEditorUI() {
    const bar = document.getElementById('presenterBar');
    const overviewBtn = document.getElementById('btnOverview');
    if (bar && overviewBtn && !document.getElementById('btnEditMode')) {
      const editBtn = document.createElement('button');
      editBtn.id = 'btnEditMode';
      editBtn.type = 'button';
      editBtn.className = 'btn sm';
      editBtn.title = '단축키 E';
      editBtn.textContent = '✏️ 편집 (E)';
      editBtn.addEventListener('click', () => setEditMode(!ed.active));
      bar.insertBefore(editBtn, overviewBtn);
    }

    const toolbar = document.createElement('div');
    toolbar.id = 'editorToolbar';
    toolbar.className = 'editor-toolbar';
    toolbar.innerHTML = `
      <span class="ed-badge">✏️ 슬라이드 편집</span>
      <button class="ed-btn" id="edAddText" type="button">+ 텍스트</button>
      <button class="ed-btn" id="edAddSticker" type="button">+ 스티커</button>
      <button class="ed-btn" id="edBtnEyedrop" type="button" title="잉크(스포이드) 색 추출 — 단축키 I">💉 잉크(I)</button>
      <button class="ed-picked-chip" id="edPickedChip" type="button" title="최근 추출색 적용"><span class="ed-picked-dot"></span><span class="ed-picked-label">#9F1B17</span></button>
      <span class="ed-sep"></span>
      <div class="ed-group" id="edTextTools">
        <button class="ed-btn" id="edFontMinus" type="button" title="글자 작게">A-</button>
        <button class="ed-btn" id="edFontPlus" type="button" title="글자 크게">A+</button>
        <select class="ed-select" id="edFontFamily" title="글꼴">
          <option value="pen">손글씨</option>
          <option value="hand">영문손글씨</option>
          <option value="sans">고딕(본문)</option>
        </select>
        <div class="ed-swatches" id="edSwatches"></div>
        <button class="ed-btn" id="edBold" type="button"><b>B</b></button>
        <button class="ed-btn" data-align="left" type="button">좌</button>
        <button class="ed-btn" data-align="center" type="button">중</button>
        <button class="ed-btn" data-align="right" type="button">우</button>
        <button class="ed-btn" id="edShadowBtn" type="button" title="글자 그림자 설정">🌒 그림자</button>
        <span class="ed-sep"></span>
      </div>
      <div class="ed-group" id="edAssetTools">
        <button class="ed-btn" id="edScaleDown" type="button">축소 -</button>
        <button class="ed-btn" id="edScaleUp" type="button">확대 +</button>
        <button class="ed-btn" id="edBtnRotate" type="button" title="회전 및 좌우·상하 반전">🔄 회전</button>
        <button class="ed-btn" id="edBtnBoxStyle" type="button" title="박스 배경·테두리·둥글기 편집">🎨 박스 스타일</button>
        <button class="ed-btn" id="edBtnSwapImg" type="button">🖼️ 사진 교체</button>
        <button class="ed-btn" id="edBtnCrop" type="button" title="이미지 가볍게 자르기">✂️ 자르기</button>
        <button class="ed-btn" id="edResetItem" type="button">원위치</button>
        <button class="ed-btn danger" id="edDeleteItem" type="button">🗑️</button>
        <span class="ed-sep"></span>
      </div>
      <button class="ed-btn" id="edUndo" type="button" title="Ctrl+Z">↩️ 실행취소</button>
      <button class="ed-btn" id="edResetSlide" type="button">🔄 이 슬라이드 초기화</button>
      <button class="ed-btn" id="edExport" type="button" title="JSON 백업">📥</button>
      <button class="ed-btn" id="edImport" type="button" title="JSON 불러오기">📤</button>
      <span class="ed-status" id="edStatus">대기</span>
      <button class="ed-btn primary" id="edSaveNow" type="button">💾 저장</button>
      <button class="ed-btn" id="edDone" type="button">완료 (E)</button>
    `;
    document.body.appendChild(toolbar);

    const swatches = toolbar.querySelector('#edSwatches');
    PALETTE.forEach((hex) => {
      const sw = document.createElement('button');
      sw.type = 'button';
      sw.className = 'ed-swatch';
      sw.style.background = hex;
      sw.title = hex;
      sw.addEventListener('click', () => updateSelectedTextStyle((p) => { p.color = hex; }));
      swatches.appendChild(sw);
    });
    const textColorPicker = document.createElement('input');
    textColorPicker.type = 'color';
    textColorPicker.id = 'edTextColorPicker';
    textColorPicker.className = 'ed-shadow-color-input';
    textColorPicker.value = '#F1EBD3';
    textColorPicker.title = '글자색 직접 선택';
    textColorPicker.addEventListener('pointerdown', () => { if (ed.selectedEl) pushUndo(); });
    textColorPicker.addEventListener('input', (e) => updateSelectedTextStyle((p) => { p.color = e.target.value; }, false));
    swatches.appendChild(textColorPicker);

    const drawer = document.createElement('div');
    drawer.id = 'edStickerDrawer';
    drawer.className = 'ed-sticker-drawer';
    drawer.innerHTML = `
      <div class="ed-drawer-head">
        <strong>🎨 공식 스티커 &amp; 에셋 넣기 (클릭하면 현재 슬라이드에 추가)</strong>
        <div style="display:flex;gap:6px">
          <button class="ed-btn primary" id="edUploadSticker" type="button">📁 내 PC 이미지 추가</button>
          <button class="ed-btn" id="edCloseDrawer" type="button">✕</button>
        </div>
      </div>
      <div class="ed-sticker-grid" id="edStickerGrid"></div>
    `;
    document.body.appendChild(drawer);

    const shadowPop = document.createElement('div');
    shadowPop.id = 'edShadowPopover';
    shadowPop.className = 'ed-shadow-popover';
    shadowPop.innerHTML = `
      <div class="ed-shadow-head">
        <strong>🌒 글자 그림자 설정</strong>
        <div class="ed-shadow-head-right">
          <button type="button" class="ed-shadow-toggle" id="edShadowToggle">OFF</button>
          <button type="button" class="ed-btn" id="edCloseShadow" style="padding:3px 7px">✕</button>
        </div>
      </div>
      <div class="ed-shadow-presets">
        <button type="button" class="ed-shadow-preset" data-preset="poster">포스터(선명)</button>
        <button type="button" class="ed-shadow-preset" data-preset="soft">은은함</button>
        <button type="button" class="ed-shadow-preset" data-preset="bold">강조</button>
        <button type="button" class="ed-shadow-preset" data-preset="reset">기본값 복원</button>
      </div>
      <div class="ed-shadow-row">
        <div class="ed-shadow-section">
          <div class="ed-shadow-label">방향</div>
          <div class="ed-dir-grid" id="edDirGrid"></div>
        </div>
        <div class="ed-shadow-section grow">
          <div class="ed-shadow-label">색상</div>
          <div class="ed-shadow-colors" id="edShadowColors">
            <input type="color" id="edShadowColorPicker" class="ed-shadow-color-input" value="#1B1615" title="직접 색상 선택">
          </div>
        </div>
      </div>
      <div class="ed-shadow-sliders">
        <div class="ed-shadow-slider-item">
          <div class="ed-shadow-label">거리 <span id="edShadowDistVal">4px</span></div>
          <input type="range" id="edShadowDist" min="0" max="20" step="1" value="4">
        </div>
        <div class="ed-shadow-slider-item">
          <div class="ed-shadow-label">흐림(블러) <span id="edShadowBlurVal">0px</span></div>
          <input type="range" id="edShadowBlur" min="0" max="24" step="1" value="0">
        </div>
        <div class="ed-shadow-slider-item">
          <div class="ed-shadow-label">진하기 <span id="edShadowOpacityVal">65%</span></div>
          <input type="range" id="edShadowOpacity" min="10" max="100" step="5" value="65">
        </div>
      </div>
    `;
    document.body.appendChild(shadowPop);

    const dirGrid = shadowPop.querySelector('#edDirGrid');
    SHADOW_DIRS.forEach((d) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ed-dir-btn';
      btn.dataset.dir = d.id;
      btn.textContent = d.label;
      btn.title = `방향: ${d.label}`;
      btn.addEventListener('click', () => {
        updateSelectedShadow((cur) => ({ ...DEFAULT_SHADOW, ...(cur || {}), enabled: true, dir: d.id }));
      });
      dirGrid.appendChild(btn);
    });

    const shadowColors = shadowPop.querySelector('#edShadowColors');
    const colorPicker = shadowPop.querySelector('#edShadowColorPicker');
    SHADOW_PALETTE.forEach((c) => {
      const sw = document.createElement('button');
      sw.type = 'button';
      sw.className = 'ed-shadow-swatch';
      sw.dataset.hex = c.hex;
      sw.style.background = c.hex;
      sw.title = `${c.label} (${c.hex})`;
      sw.addEventListener('click', () => {
        updateSelectedShadow((cur) => ({ ...DEFAULT_SHADOW, ...(cur || {}), enabled: true, color: c.hex }));
      });
      shadowColors.insertBefore(sw, colorPicker);
    });

    colorPicker.addEventListener('pointerdown', () => { if (ed.selectedEl) pushUndo(); });
    colorPicker.addEventListener('input', (e) => {
      updateSelectedShadow((cur) => ({ ...DEFAULT_SHADOW, ...(cur || {}), enabled: true, color: e.target.value }), false);
    });

    shadowPop.querySelector('#edShadowToggle').addEventListener('click', () => {
      updateSelectedShadow((cur) => {
        const wasOn = Boolean(cur && cur.enabled !== false);
        return { ...DEFAULT_SHADOW, ...(cur || {}), enabled: !wasOn };
      });
    });

    shadowPop.querySelector('#edCloseShadow').addEventListener('click', () => shadowPop.classList.remove('open'));

    const SHADOW_PRESETS = {
      poster: { enabled: true, dir: 'br', dist: 4, blur: 0, color: '#1B1615', opacity: 0.65 },
      soft:   { enabled: true, dir: 'b',  dist: 4, blur: 8, color: '#1B1615', opacity: 0.45 },
      bold:   { enabled: true, dir: 'br', dist: 6, blur: 2, color: '#7A1210', opacity: 0.85 }
    };
    shadowPop.querySelectorAll('.ed-shadow-preset').forEach((pBtn) => {
      pBtn.addEventListener('click', () => {
        const key = pBtn.dataset.preset;
        if (key === 'reset') {
          updateSelectedShadow(() => null);
        } else if (SHADOW_PRESETS[key]) {
          updateSelectedShadow(() => ({ ...SHADOW_PRESETS[key] }));
        }
      });
    });

    const bindShadowSlider = (sel, field, transform) => {
      const input = shadowPop.querySelector(sel);
      if (!input) return;
      input.addEventListener('pointerdown', () => { if (ed.selectedEl) pushUndo(); });
      input.addEventListener('input', (e) => {
        const val = transform(Number(e.target.value));
        updateSelectedShadow((cur) => ({ ...DEFAULT_SHADOW, ...(cur || {}), enabled: true, [field]: val }), false);
      });
    };
    bindShadowSlider('#edShadowDist', 'dist', (v) => v);
    bindShadowSlider('#edShadowBlur', 'blur', (v) => v);
    bindShadowSlider('#edShadowOpacity', 'opacity', (v) => Number((v / 100).toFixed(2)));

    const cropPop = document.createElement('div');
    cropPop.id = 'edCropPopover';
    cropPop.className = 'ed-shadow-popover';
    cropPop.innerHTML = `
      <div class="ed-shadow-head">
        <strong>✂️ 이미지 자르기 (원본 유지)</strong>
        <div class="ed-shadow-head-right">
          <button type="button" class="ed-shadow-preset" id="edCropReset">원래대로</button>
          <button type="button" class="ed-btn" id="edCloseCrop" style="padding:3px 7px">✕</button>
        </div>
      </div>
      <div class="ed-shadow-presets">
        <button type="button" class="ed-shadow-preset" data-crop-shape="rect">직각(기본)</button>
        <button type="button" class="ed-shadow-preset" data-crop-shape="round">둥근 사각</button>
        <button type="button" class="ed-shadow-preset" data-crop-shape="circle">원형</button>
      </div>
      <div class="ed-crop-grid">
        <div class="ed-shadow-slider-item">
          <div class="ed-shadow-label">위 <span id="edCropVal_top">0%</span></div>
          <input type="range" id="edCrop_top" min="0" max="45" step="1" value="0">
        </div>
        <div class="ed-shadow-slider-item">
          <div class="ed-shadow-label">아래 <span id="edCropVal_bottom">0%</span></div>
          <input type="range" id="edCrop_bottom" min="0" max="45" step="1" value="0">
        </div>
        <div class="ed-shadow-slider-item">
          <div class="ed-shadow-label">왼쪽 <span id="edCropVal_left">0%</span></div>
          <input type="range" id="edCrop_left" min="0" max="45" step="1" value="0">
        </div>
        <div class="ed-shadow-slider-item">
          <div class="ed-shadow-label">오른쪽 <span id="edCropVal_right">0%</span></div>
          <input type="range" id="edCrop_right" min="0" max="45" step="1" value="0">
        </div>
      </div>
    `;
    document.body.appendChild(cropPop);

    cropPop.querySelector('#edCloseCrop').addEventListener('click', () => cropPop.classList.remove('open'));
    cropPop.querySelector('#edCropReset').addEventListener('click', () => updateSelectedCrop(() => null));
    cropPop.querySelectorAll('[data-crop-shape]').forEach((sBtn) => {
      sBtn.addEventListener('click', () => {
        updateSelectedCrop((cur) => ({ top: 0, right: 0, bottom: 0, left: 0, ...(cur || {}), shape: sBtn.dataset.cropShape }));
      });
    });
    ['top', 'bottom', 'left', 'right'].forEach((edge) => {
      const inp = cropPop.querySelector(`#edCrop_${edge}`);
      if (!inp) return;
      inp.addEventListener('pointerdown', () => { if (ed.selectedEl) pushUndo(); });
      inp.addEventListener('input', (e) => {
        const val = Number(e.target.value);
        updateSelectedCrop((cur) => ({ top: 0, right: 0, bottom: 0, left: 0, shape: 'rect', ...(cur || {}), [edge]: val }), false);
      });
    });

    const rotPop = document.createElement('div');
    rotPop.id = 'edRotPopover';
    rotPop.className = 'ed-shadow-popover';
    rotPop.innerHTML = `
      <div class="ed-shadow-head">
        <strong>🔄 회전 &amp; 반전</strong>
        <div class="ed-shadow-head-right">
          <button type="button" class="ed-shadow-preset" id="edRotReset">0° 초기화</button>
          <button type="button" class="ed-btn" id="edCloseRot" style="padding:3px 7px">✕</button>
        </div>
      </div>
      <div class="ed-shadow-presets">
        <button type="button" class="ed-shadow-preset" data-rot-preset="-90">-90°</button>
        <button type="button" class="ed-shadow-preset" data-rot-preset="-45">-45°</button>
        <button type="button" class="ed-shadow-preset" data-rot-preset="-15">-15°</button>
        <button type="button" class="ed-shadow-preset" data-rot-preset="0">0°</button>
        <button type="button" class="ed-shadow-preset" data-rot-preset="15">+15°</button>
        <button type="button" class="ed-shadow-preset" data-rot-preset="45">+45°</button>
        <button type="button" class="ed-shadow-preset" data-rot-preset="90">+90°</button>
      </div>
      <div class="ed-shadow-slider-item">
        <div class="ed-shadow-label">각도 <span id="edRotVal">0°</span></div>
        <input type="range" id="edRotSlider" min="-180" max="180" step="1" value="0">
      </div>
      <div class="ed-flip-row">
        <button type="button" class="ed-flip-btn" id="edFlipX">↔ 좌우 반전</button>
        <button type="button" class="ed-flip-btn" id="edFlipY">↕ 상하 반전</button>
      </div>
    `;
    document.body.appendChild(rotPop);

    rotPop.querySelector('#edCloseRot').addEventListener('click', () => rotPop.classList.remove('open'));
    rotPop.querySelector('#edRotReset').addEventListener('click', () => updateSelectedTransform((t) => {
      t.rot = 0;
      t.flipX = false;
      t.flipY = false;
    }));
    rotPop.querySelectorAll('[data-rot-preset]').forEach((pBtn) => {
      pBtn.addEventListener('click', () => {
        const deg = Number(pBtn.dataset.rotPreset);
        updateSelectedTransform((t) => { t.rot = deg; });
      });
    });
    const rotSlider = rotPop.querySelector('#edRotSlider');
    rotSlider.addEventListener('pointerdown', () => { if (ed.selectedEl) pushUndo(); });
    rotSlider.addEventListener('input', (e) => {
      const deg = Number(e.target.value);
      updateSelectedTransform((t) => { t.rot = deg; }, false);
    });
    rotPop.querySelector('#edFlipX').addEventListener('click', () => updateSelectedTransform((t) => {
      t.flipX = !t.flipX;
    }));
    rotPop.querySelector('#edFlipY').addEventListener('click', () => updateSelectedTransform((t) => {
      t.flipY = !t.flipY;
    }));

    const boxPop = document.createElement('div');
    boxPop.id = 'edBoxPopover';
    boxPop.className = 'ed-shadow-popover';
    boxPop.innerHTML = `
      <div class="ed-shadow-head">
        <strong>🎨 박스 스타일 편집</strong>
        <div class="ed-shadow-head-right">
          <button type="button" class="ed-shadow-preset" id="edBoxReset">기본값 복원</button>
          <button type="button" class="ed-btn" id="edCloseBox" style="padding:3px 7px">✕</button>
        </div>
      </div>
      <div class="ed-shadow-section">
        <div class="ed-shadow-label">배경색</div>
        <div class="ed-shadow-colors" id="edBoxBgColors">
          <input type="color" id="edBoxBgPicker" class="ed-shadow-color-input" value="#F8F0DE" title="배경색 직접 선택">
        </div>
      </div>
      <div class="ed-shadow-section">
        <div class="ed-shadow-label">테두리색</div>
        <div class="ed-shadow-colors" id="edBoxBorderColors">
          <input type="color" id="edBoxBorderPicker" class="ed-shadow-color-input" value="#1B1615" title="테두리색 직접 선택">
        </div>
      </div>
      <div class="ed-shadow-sliders">
        <div class="ed-shadow-slider-item">
          <div class="ed-shadow-label">높이 <span id="edBoxHeightVal">자동</span></div>
          <input type="range" id="edBoxHeight" min="40" max="840" step="4" value="200">
        </div>
        <div class="ed-shadow-slider-item">
          <div class="ed-shadow-label">너비 <span id="edBoxWidthVal">자동</span></div>
          <input type="range" id="edBoxWidth" min="80" max="1520" step="4" value="320">
        </div>
        <div class="ed-shadow-slider-item">
          <div class="ed-shadow-label">테두리 두께 <span id="edBoxBorderWVal">2px</span></div>
          <input type="range" id="edBoxBorderW" min="0" max="8" step="1" value="2">
        </div>
        <div class="ed-shadow-slider-item">
          <div class="ed-shadow-label">모서리 둥글기 <span id="edBoxRadiusVal">18px</span></div>
          <input type="range" id="edBoxRadius" min="0" max="40" step="2" value="18">
        </div>
        <div class="ed-shadow-slider-item">
          <div class="ed-shadow-label">투명도 <span id="edBoxOpacityVal">100%</span></div>
          <input type="range" id="edBoxOpacity" min="10" max="100" step="5" value="100">
        </div>
      </div>
    `;
    document.body.appendChild(boxPop);

    const bgWrap = boxPop.querySelector('#edBoxBgColors');
    const bgPicker = boxPop.querySelector('#edBoxBgPicker');
    BOX_BG_PALETTE.forEach((c) => {
      const sw = document.createElement('button');
      sw.type = 'button';
      sw.className = 'ed-shadow-swatch';
      sw.dataset.boxBg = c.val;
      sw.style.background = c.val === 'transparent' ? 'repeating-conic-gradient(#666 0% 25%, #ccc 0% 50%) 50% / 10px 10px' : c.val;
      sw.title = c.label;
      sw.addEventListener('click', () => updateSelectedBoxStyle((bx) => ({ ...bx, bg: c.val })));
      bgWrap.insertBefore(sw, bgPicker);
    });
    bgPicker.addEventListener('pointerdown', () => { if (ed.selectedEl) pushUndo(); });
    bgPicker.addEventListener('input', (e) => updateSelectedBoxStyle((bx) => ({ ...bx, bg: e.target.value }), false));

    const bcWrap = boxPop.querySelector('#edBoxBorderColors');
    const bcPicker = boxPop.querySelector('#edBoxBorderPicker');
    BOX_BORDER_PALETTE.forEach((c) => {
      const sw = document.createElement('button');
      sw.type = 'button';
      sw.className = 'ed-shadow-swatch';
      sw.dataset.boxBc = c.val;
      sw.style.background = c.val === 'transparent' ? 'repeating-conic-gradient(#666 0% 25%, #ccc 0% 50%) 50% / 10px 10px' : c.val;
      sw.title = c.label;
      sw.addEventListener('click', () => updateSelectedBoxStyle((bx) => ({ ...bx, borderColor: c.val })));
      bcWrap.insertBefore(sw, bcPicker);
    });
    bcPicker.addEventListener('pointerdown', () => { if (ed.selectedEl) pushUndo(); });
    bcPicker.addEventListener('input', (e) => updateSelectedBoxStyle((bx) => ({ ...bx, borderColor: e.target.value }), false));

    boxPop.querySelector('#edCloseBox').addEventListener('click', () => boxPop.classList.remove('open'));
    boxPop.querySelector('#edBoxReset').addEventListener('click', () => updateSelectedBoxStyle((bx) => {
      return { dx: bx.dx || 0, dy: bx.dy || 0, scale: bx.scale || 1, rot: bx.rot || 0, flipX: !!bx.flipX, flipY: !!bx.flipY, hidden: !!bx.hidden };
    }));

    const bindBoxSlider = (sel, field, transform) => {
      const inp = boxPop.querySelector(sel);
      if (!inp) return;
      inp.addEventListener('pointerdown', () => { if (ed.selectedEl) pushUndo(); });
      inp.addEventListener('input', (e) => {
        const val = transform(Number(e.target.value));
        updateSelectedBoxStyle((bx) => {
          const next = { ...bx, [field]: val };
          if (field === 'height' || field === 'width') {
            captureFlowRect(ed.selectedEl, next);
          }
          return next;
        }, false);
      });
    };
    bindBoxSlider('#edBoxHeight', 'height', (v) => v);
    bindBoxSlider('#edBoxWidth', 'width', (v) => v);
    bindBoxSlider('#edBoxBorderW', 'borderWidth', (v) => v);
    bindBoxSlider('#edBoxRadius', 'radius', (v) => v);
    bindBoxSlider('#edBoxOpacity', 'opacity', (v) => Number((v / 100).toFixed(2)));

    const grid = drawer.querySelector('#edStickerGrid');
    BUILTIN_STICKERS.forEach((st) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ed-sticker-item' + (st.light ? ' light-bg' : '');
      btn.innerHTML = `<img src="${st.src}" alt=""><span>${st.label}</span>`;
      btn.addEventListener('click', () => addCustomSticker(st.src));
      grid.appendChild(btn);
    });

    const stage = document.getElementById('stage');
    const guideLayer = document.createElement('div');
    guideLayer.id = 'edGuideLayer';
    guideLayer.className = 'ed-guide-layer';
    stage.appendChild(guideLayer);

    const hud = document.createElement('div');
    hud.id = 'edSelHud';
    hud.className = 'ed-sel-hud';
    hud.innerHTML = `
      <div class="ed-hud-actions">
        <button type="button" class="move-handle" id="edHudMove" title="드래그해서 위치 이동">✥ 이동</button>
        <button type="button" id="edHudSwap">🖼️ 사진 넣기/교체</button>
        <button type="button" id="edHudFit">비율 전환</button>
        <button type="button" id="edHudReset">원위치</button>
        <button type="button" class="del" id="edHudDel">삭제</button>
      </div>
      <div class="ed-resize-handle" id="edResizeHandle" title="드래그해서 전체 비율 크기 조절"></div>
      <div class="ed-resize-h" id="edResizeH" title="위아래로 드래그해서 높이 조절"></div>
      <div class="ed-resize-w" id="edResizeW" title="좌우로 드래그해서 너비 조절"></div>
    `;
    stage.appendChild(hud);

    const fileInput = document.createElement('input');
    fileInput.id = 'edFileInput';
    fileInput.type = 'file';
    fileInput.accept = 'image/*';
    fileInput.style.display = 'none';
    document.body.appendChild(fileInput);

    const jsonInput = document.createElement('input');
    jsonInput.id = 'edJsonInput';
    jsonInput.type = 'file';
    jsonInput.accept = 'application/json,.json';
    jsonInput.style.display = 'none';
    document.body.appendChild(jsonInput);

    const eyedropLoupe = document.createElement('div');
    eyedropLoupe.id = 'edEyedropLoupe';
    eyedropLoupe.className = 'ed-eyedrop-loupe';
    eyedropLoupe.innerHTML = `<span class="ed-eyedrop-swatch"></span><span class="ed-eyedrop-hex">#9F1B17</span><span class="ed-eyedrop-hint">클릭 적용 · ESC 취소</span>`;
    document.body.appendChild(eyedropLoupe);

    toolbar.querySelector('#edAddText').addEventListener('click', addCustomText);
    toolbar.querySelector('#edBtnEyedrop').addEventListener('click', () => startEyedropper());
    toolbar.querySelector('#edPickedChip').addEventListener('click', () => {
      if (ed.lastPickedColor) applyPickedColor(ed.lastPickedColor);
    });
    toolbar.querySelector('#edAddSticker').addEventListener('click', () => {
      shadowPop.classList.remove('open');
      cropPop.classList.remove('open');
      rotPop.classList.remove('open');
      boxPop.classList.remove('open');
      drawer.classList.toggle('open');
    });
    drawer.querySelector('#edCloseDrawer').addEventListener('click', () => drawer.classList.remove('open'));
    drawer.querySelector('#edUploadSticker').addEventListener('click', () => openImagePicker({ mode: 'new-sticker' }));

    toolbar.querySelector('#edFontMinus').addEventListener('click', () => updateSelectedTextStyle((p, cur) => {
      p.fontSize = Math.max(12, (p.fontSize || cur) - 3);
    }));
    toolbar.querySelector('#edFontPlus').addEventListener('click', () => updateSelectedTextStyle((p, cur) => {
      p.fontSize = Math.min(180, (p.fontSize || cur) + 3);
    }));
    toolbar.querySelector('#edFontFamily').addEventListener('change', (e) => updateSelectedTextStyle((p) => {
      p.fontFamily = e.target.value;
    }));
    toolbar.querySelector('#edBold').addEventListener('click', () => updateSelectedTextStyle((p) => {
      if ('bold' in p) p.bold = !p.bold;
      else p.fontWeight = p.fontWeight === '800' ? '400' : '800';
    }));
    toolbar.querySelectorAll('[data-align]').forEach((b) => {
      b.addEventListener('click', () => updateSelectedTextStyle((p) => {
        if ('align' in p) p.align = b.dataset.align;
        else p.textAlign = b.dataset.align;
      }));
    });
    toolbar.querySelector('#edShadowBtn').addEventListener('click', () => {
      const isOpen = shadowPop.classList.toggle('open');
      if (isOpen) {
        drawer.classList.remove('open');
        cropPop.classList.remove('open');
        rotPop.classList.remove('open');
        boxPop.classList.remove('open');
        syncShadowUI();
      }
    });

    toolbar.querySelector('#edScaleDown').addEventListener('click', () => updateSelectedTransform((t) => {
      t.scale = Math.max(0.1, Number(((t.scale || 1) - 0.1).toFixed(2)));
    }));
    toolbar.querySelector('#edScaleUp').addEventListener('click', () => updateSelectedTransform((t) => {
      t.scale = Math.min(10.0, Number(((t.scale || 1) + 0.1).toFixed(2)));
    }));
    toolbar.querySelector('#edBtnRotate').addEventListener('click', () => {
      const isOpen = rotPop.classList.toggle('open');
      if (isOpen) {
        drawer.classList.remove('open');
        shadowPop.classList.remove('open');
        cropPop.classList.remove('open');
        boxPop.classList.remove('open');
        syncRotUI();
      }
    });
    toolbar.querySelector('#edBtnBoxStyle').addEventListener('click', () => {
      const isOpen = boxPop.classList.toggle('open');
      if (isOpen) {
        drawer.classList.remove('open');
        shadowPop.classList.remove('open');
        cropPop.classList.remove('open');
        rotPop.classList.remove('open');
        syncBoxUI();
      }
    });
    toolbar.querySelector('#edBtnSwapImg').addEventListener('click', () => openImagePicker({ mode: 'replace' }));
    toolbar.querySelector('#edBtnCrop').addEventListener('click', () => {
      const isOpen = cropPop.classList.toggle('open');
      if (isOpen) {
        drawer.classList.remove('open');
        shadowPop.classList.remove('open');
        rotPop.classList.remove('open');
        boxPop.classList.remove('open');
        syncCropUI();
      }
    });
    toolbar.querySelector('#edResetItem').addEventListener('click', resetSelectedTransform);
    toolbar.querySelector('#edDeleteItem').addEventListener('click', deleteSelected);

    hud.querySelector('#edHudSwap').addEventListener('click', () => openImagePicker({ mode: 'replace' }));
    hud.querySelector('#edHudFit').addEventListener('click', toggleSlotFit);
    hud.querySelector('#edHudReset').addEventListener('click', resetSelectedTransform);
    hud.querySelector('#edHudDel').addEventListener('click', deleteSelected);

    toolbar.querySelector('#edUndo').addEventListener('click', undoLast);
    toolbar.querySelector('#edResetSlide').addEventListener('click', resetCurrentSlide);
    toolbar.querySelector('#edExport').addEventListener('click', exportJson);
    toolbar.querySelector('#edImport').addEventListener('click', () => { jsonInput.value = ''; jsonInput.click(); });
    toolbar.querySelector('#edSaveNow').addEventListener('click', () => {
      scheduleSave(true);
      showToast('💾 슬라이드 편집 내용을 저장했습니다!');
    });
    toolbar.querySelector('#edDone').addEventListener('click', () => setEditMode(false));

    fileInput.addEventListener('change', async () => {
      const file = fileInput.files && fileInput.files[0];
      if (!file || !ed.pendingFileAction) return;
      const act = ed.pendingFileAction;
      ed.pendingFileAction = null;
      const url = await uploadOrInlineFile(file);
      if (act.mode === 'new-sticker') {
        addCustomSticker(url);
        showToast('🖼️ 이미지를 슬라이드에 추가했습니다');
        return;
      }
      if (act.mode === 'replace' && ed.selectedEl) {
        pushUndo();
        const el = ed.selectedEl;
        const snum = currentSlideNum();
        const b = ensureSlideBucket(snum);
        if (el.dataset.assetKind === 'slot') {
          const id = el.dataset.assetId;
          b.slotImgs[id] = { src: url, fit: 'cover' };
          el.classList.add('has-img');
          el.classList.remove('fit-contain');
          el.innerHTML = `<img src="${url}" alt="">`;
        } else if (el.dataset.assetKind === 'img') {
          const id = el.dataset.assetId;
          b.transforms[id] = { ...(b.transforms[id] || {}), src: url };
          el.src = url;
        } else if (el.dataset.customId) {
          const item = getCustomItem(snum, el.dataset.customId);
          if (item) {
            item.src = url;
            const img = el.querySelector('img');
            if (img) img.src = url;
          }
        }
        refreshSelectionHud();
        scheduleSave(true);
        showToast('🖼️ 이미지를 적용하고 저장했습니다!');
      }
    });

    jsonInput.addEventListener('change', async () => {
      const file = jsonInput.files && jsonInput.files[0];
      if (!file) return;
      try {
        const text = await file.text();
        const parsed = JSON.parse(text);
        if (!parsed || !parsed.slides) throw new Error('invalid');
        pushUndo();
        ed.data = parsed;
        clearSelection();
        applyAllEdits();
        if (ed.active) setEditMode(true);
        scheduleSave(true);
        showToast('📤 백업 파일에서 편집 내용을 복원했습니다!');
      } catch (_) {
        showToast('올바른 slide-edits.json 파일이 아닙니다', false);
      }
    });

    bindStageInteractions(stage, hud);
  }

  function bindStageInteractions(stage, hud) {
    let drag = null;

    stage.addEventListener('pointerdown', (e) => {
      if (!ed.active) return;
      if (e.target.closest('#edSelHud')) return;

      const customEl = e.target.closest('.custom-el');
      const assetEl = e.target.closest('[data-asset-id]');
      const textEl = e.target.closest('[data-edit-id]');
      const boxEl = e.target.closest('[data-box-id]');

      if (customEl && customEl.classList.contains('custom-text')) {
        selectElement('custom-text', customEl);
        if (e.altKey) {
          e.preventDefault();
          if (document.activeElement === customEl) customEl.blur();
        } else if (document.activeElement === customEl) {
          return;
        }
        const snum = currentSlideNum();
        const item = getCustomItem(snum, customEl.dataset.customId);
        if (!item) return;
        drag = {
          kind: 'custom-move',
          el: customEl,
          item,
          startX: e.clientX,
          startY: e.clientY,
          origX: item.x,
          origY: item.y,
          altDup: Boolean(e.altKey),
          moved: false
        };
        return;
      }

      if (customEl && customEl.classList.contains('custom-box')) {
        e.preventDefault();
        selectElement('custom-box', customEl);
        const snum = currentSlideNum();
        const item = getCustomItem(snum, customEl.dataset.customId);
        if (!item) return;
        drag = {
          kind: 'custom-move',
          el: customEl,
          item,
          startX: e.clientX,
          startY: e.clientY,
          origX: item.x,
          origY: item.y,
          altDup: Boolean(e.altKey),
          moved: false
        };
        return;
      }

      if (customEl && customEl.classList.contains('custom-sticker')) {
        e.preventDefault();
        selectElement('custom-sticker', customEl);
        const snum = currentSlideNum();
        const item = getCustomItem(snum, customEl.dataset.customId);
        if (!item) return;
        drag = {
          kind: 'custom-move',
          el: customEl,
          item,
          startX: e.clientX,
          startY: e.clientY,
          origX: item.x,
          origY: item.y,
          altDup: Boolean(e.altKey),
          moved: false
        };
        return;
      }

      if (assetEl) {
        e.preventDefault();
        selectElement('asset', assetEl);
        const snum = currentSlideNum();
        const b = ensureSlideBucket(snum);
        const id = assetEl.dataset.assetId;
        const tr = { dx: 0, dy: 0, scale: 1, rot: 0, hidden: false, ...(b.transforms[id] || {}) };
        drag = {
          kind: 'asset-move',
          el: assetEl,
          snum,
          id,
          tr,
          startX: e.clientX,
          startY: e.clientY,
          origDx: tr.dx,
          origDy: tr.dy,
          altDup: Boolean(e.altKey),
          moved: false
        };
        return;
      }

      if (textEl) {
        selectElement('text', textEl);
        if (e.altKey) {
          e.preventDefault();
          if (document.activeElement === textEl) textEl.blur();
        } else if (document.activeElement === textEl) {
          return;
        }
        const snum = currentSlideNum();
        const b = ensureSlideBucket(snum);
        const id = textEl.dataset.editId;
        const tr = { dx: 0, dy: 0, scale: 1, rot: 0, hidden: false, ...(b.texts[id] || {}) };
        drag = {
          kind: 'text-move',
          el: textEl,
          snum,
          id,
          tr,
          startX: e.clientX,
          startY: e.clientY,
          origDx: tr.dx,
          origDy: tr.dy,
          altDup: Boolean(e.altKey),
          moved: false
        };
        return;
      }

      if (boxEl) {
        e.preventDefault();
        selectElement('box', boxEl);
        const snum = currentSlideNum();
        const b = ensureSlideBucket(snum);
        const id = boxEl.dataset.boxId;
        const tr = { dx: 0, dy: 0, scale: 1, rot: 0, flipX: false, flipY: false, hidden: false, ...(b.boxes[id] || {}) };
        drag = {
          kind: 'box-move',
          el: boxEl,
          snum,
          id,
          tr,
          startX: e.clientX,
          startY: e.clientY,
          origDx: tr.dx,
          origDy: tr.dy,
          altDup: Boolean(e.altKey),
          moved: false
        };
        return;
      }

      clearSelection();
    });

    const moveHandle = hud.querySelector('#edHudMove');
    moveHandle.addEventListener('pointerdown', (e) => {
      if (!ed.active || !ed.selectedEl) return;
      e.preventDefault();
      e.stopPropagation();
      if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
      const el = ed.selectedEl;
      const snum = currentSlideNum();
      const b = ensureSlideBucket(snum);
      if (el.dataset.customId) {
        const item = getCustomItem(snum, el.dataset.customId);
        if (!item) return;
        drag = {
          kind: 'custom-move',
          el,
          item,
          startX: e.clientX,
          startY: e.clientY,
          origX: item.x,
          origY: item.y,
          altDup: Boolean(e.altKey),
          moved: false
        };
      } else if (el.dataset.assetId) {
        const id = el.dataset.assetId;
        const tr = { dx: 0, dy: 0, scale: 1, rot: 0, hidden: false, ...(b.transforms[id] || {}) };
        drag = {
          kind: 'asset-move',
          el,
          snum,
          id,
          tr,
          startX: e.clientX,
          startY: e.clientY,
          origDx: tr.dx,
          origDy: tr.dy,
          altDup: Boolean(e.altKey),
          moved: false
        };
      } else if (el.dataset.boxId) {
        const id = el.dataset.boxId;
        const tr = { dx: 0, dy: 0, scale: 1, rot: 0, flipX: false, flipY: false, hidden: false, ...(b.boxes[id] || {}) };
        drag = {
          kind: 'box-move',
          el,
          snum,
          id,
          tr,
          startX: e.clientX,
          startY: e.clientY,
          origDx: tr.dx,
          origDy: tr.dy,
          altDup: Boolean(e.altKey),
          moved: false
        };
      } else if (el.dataset.editId) {
        const id = el.dataset.editId;
        const tr = { dx: 0, dy: 0, scale: 1, rot: 0, hidden: false, ...(b.texts[id] || {}) };
        drag = {
          kind: 'text-move',
          el,
          snum,
          id,
          tr,
          startX: e.clientX,
          startY: e.clientY,
          origDx: tr.dx,
          origDy: tr.dy,
          altDup: Boolean(e.altKey),
          moved: false
        };
      }
    });

    stage.addEventListener('dblclick', (e) => {
      if (!ed.active) return;
      const slot = e.target.closest('.img-slot');
      if (slot) {
        selectElement('asset', slot);
        openImagePicker({ mode: 'replace' });
      }
    });

    const resizeHandle = hud.querySelector('#edResizeHandle');
    resizeHandle.addEventListener('pointerdown', (e) => {
      if (!ed.active || !ed.selectedEl) return;
      e.preventDefault();
      e.stopPropagation();
      const el = ed.selectedEl;
      const snum = currentSlideNum();
      const b = ensureSlideBucket(snum);
      if (el.dataset.customId) {
        const item = getCustomItem(snum, el.dataset.customId);
        if (!item) return;
        drag = {
          kind: 'custom-resize',
          el,
          item,
          startX: e.clientX,
          startY: e.clientY,
          origScale: item.scale || 1,
          moved: false
        };
      } else if (el.dataset.assetId) {
        const id = el.dataset.assetId;
        const tr = { dx: 0, dy: 0, scale: 1, rot: 0, hidden: false, ...(b.transforms[id] || {}) };
        drag = {
          kind: 'asset-resize',
          el,
          snum,
          id,
          tr,
          startX: e.clientX,
          startY: e.clientY,
          origScale: tr.scale || 1,
          moved: false
        };
      } else if (el.dataset.boxId) {
        const id = el.dataset.boxId;
        const tr = { dx: 0, dy: 0, scale: 1, rot: 0, flipX: false, flipY: false, hidden: false, ...(b.boxes[id] || {}) };
        drag = {
          kind: 'box-resize',
          el,
          snum,
          id,
          tr,
          startX: e.clientX,
          startY: e.clientY,
          origScale: tr.scale || 1,
          moved: false
        };
      } else if (el.dataset.editId) {
        const id = el.dataset.editId;
        const tr = { dx: 0, dy: 0, scale: 1, rot: 0, hidden: false, ...(b.texts[id] || {}) };
        drag = {
          kind: 'text-resize',
          el,
          snum,
          id,
          tr,
          startX: e.clientX,
          startY: e.clientY,
          origScale: tr.scale || 1,
          moved: false
        };
      }
    });

    const startEdgeResize = (axis) => (e) => {
      if (!ed.active || !ed.selectedEl) return;
      e.preventDefault();
      e.stopPropagation();
      const el = ed.selectedEl;
      const snum = currentSlideNum();
      const b = ensureSlideBucket(snum);
      const box = getStageBox(el);
      if (!box) return;
      let targetObj = null;
      let storeKind = '';
      let id = null;
      if (el.dataset.customId) {
        targetObj = getCustomItem(snum, el.dataset.customId);
        storeKind = 'custom';
      } else if (el.dataset.boxId) {
        id = el.dataset.boxId;
        targetObj = { dx: 0, dy: 0, scale: 1, rot: 0, flipX: false, flipY: false, hidden: false, ...(b.boxes[id] || {}) };
        storeKind = 'box';
      } else if (el.dataset.assetId) {
        id = el.dataset.assetId;
        targetObj = { dx: 0, dy: 0, scale: 1, rot: 0, flipX: false, flipY: false, hidden: false, ...(b.transforms[id] || {}) };
        storeKind = 'asset';
      } else if (el.dataset.editId) {
        id = el.dataset.editId;
        targetObj = { dx: 0, dy: 0, scale: 1, rot: 0, flipX: false, flipY: false, hidden: false, ...(b.texts[id] || {}) };
        storeKind = 'text';
      }
      if (!targetObj) return;
      const elScale = Math.max(0.1, Math.abs(Number(targetObj.scale || 1)));
      drag = {
        kind: axis === 'h' ? 'edge-resize-h' : 'edge-resize-w',
        el,
        snum,
        id,
        storeKind,
        tr: targetObj,
        elScale,
        startX: e.clientX,
        startY: e.clientY,
        origBox: box,
        peers: collectSlidePeerBoxes(el),
        origH: Math.round(box.height / elScale),
        origW: Math.round(box.width / elScale),
        moved: false
      };
    };
    hud.querySelector('#edResizeH').addEventListener('pointerdown', startEdgeResize('h'));
    hud.querySelector('#edResizeW').addEventListener('pointerdown', startEdgeResize('w'));

    window.addEventListener('pointermove', (e) => {
      if (!drag) return;
      const sc = stageScale() || 1;
      const dx = (e.clientX - drag.startX) / sc;
      const dy = (e.clientY - drag.startY) / sc;
      if (!drag.moved && Math.hypot(dx, dy) > 5) {
        pushUndo();
        drag.moved = true;
        const isMoveKind = drag.kind === 'custom-move' || drag.kind === 'asset-move' || drag.kind === 'text-move' || drag.kind === 'box-move';
        if (isMoveKind && (drag.altDup || e.altKey)) {
          const snap = serializeElementToCustom(drag.el);
          const cloned = snap ? spawnCustomClone(snap, 0, 0) : null;
          if (cloned) {
            drag.kind = 'custom-move';
            drag.el = cloned.el;
            drag.item = cloned.item;
            drag.origX = cloned.item.x;
            drag.origY = cloned.item.y;
            drag.altCloned = true;
          }
        }
        if (drag.kind === 'custom-move' || drag.kind === 'asset-move' || drag.kind === 'text-move' || drag.kind === 'box-move') {
          drag.origBox = getStageBox(drag.el);
          drag.peers = collectSlidePeerBoxes(drag.el);
        } else if (drag.kind === 'custom-resize' || drag.kind === 'asset-resize' || drag.kind === 'text-resize' || drag.kind === 'box-resize') {
          drag.peers = collectSlidePeerBoxes(drag.el);
        }
        if ((drag.kind === 'text-move' || drag.kind === 'custom-move') && document.activeElement === drag.el) {
          drag.el.blur();
          window.getSelection().removeAllRanges();
        }
      }
      if (!drag.moved) return;

      let snapDx = 0;
      let snapDy = 0;
      if ((drag.kind === 'custom-move' || drag.kind === 'asset-move' || drag.kind === 'text-move' || drag.kind === 'box-move') && drag.origBox) {
        const candBox = {
          left: drag.origBox.left + dx,
          top: drag.origBox.top + dy,
          right: drag.origBox.right + dx,
          bottom: drag.origBox.bottom + dy,
          cx: drag.origBox.cx + dx,
          cy: drag.origBox.cy + dy,
          width: drag.origBox.width,
          height: drag.origBox.height
        };
        const gInfo = computeSnapAndGuides(candBox, drag.peers || [], e.ctrlKey || e.metaKey);
        snapDx = gInfo.snapDx;
        snapDy = gInfo.snapDy;
        renderSmartGuides(gInfo);
      }

      if (drag.kind === 'custom-move') {
        drag.item.x = Math.round(drag.origX + dx + snapDx);
        drag.item.y = Math.round(drag.origY + dy + snapDy);
        drag.el.style.left = `${drag.item.x}px`;
        drag.el.style.top = `${drag.item.y}px`;
      } else if (drag.kind === 'asset-move') {
        drag.tr.dx = Math.round(drag.origDx + dx + snapDx);
        drag.tr.dy = Math.round(drag.origDy + dy + snapDy);
        ensureSlideBucket(drag.snum).transforms[drag.id] = drag.tr;
        applyTransformStyle(drag.el, drag.tr);
      } else if (drag.kind === 'text-move') {
        drag.tr.dx = Math.round(drag.origDx + dx + snapDx);
        drag.tr.dy = Math.round(drag.origDy + dy + snapDy);
        ensureSlideBucket(drag.snum).texts[drag.id] = drag.tr;
        applyTransformStyle(drag.el, drag.tr);
      } else if (drag.kind === 'box-move') {
        drag.tr.dx = Math.round(drag.origDx + dx + snapDx);
        drag.tr.dy = Math.round(drag.origDy + dy + snapDy);
        ensureSlideBucket(drag.snum).boxes[drag.id] = drag.tr;
        applyTransformStyle(drag.el, drag.tr);
      } else if (drag.kind === 'custom-resize') {
        const nextScale = Math.max(0.1, Math.min(10.0, Number((drag.origScale + (dx + dy) / 260).toFixed(2))));
        drag.item.scale = nextScale;
        drag.el.style.transform = formatCustomTransform(drag.item);
        renderResizeSizeGuides(getStageBox(drag.el), drag.peers, 'both', null);
      } else if (drag.kind === 'asset-resize') {
        const nextScale = Math.max(0.1, Math.min(10.0, Number((drag.origScale + (dx + dy) / 260).toFixed(2))));
        drag.tr.scale = nextScale;
        ensureSlideBucket(drag.snum).transforms[drag.id] = drag.tr;
        applyTransformStyle(drag.el, drag.tr);
        renderResizeSizeGuides(getStageBox(drag.el), drag.peers, 'both', null);
      } else if (drag.kind === 'text-resize') {
        const nextScale = Math.max(0.1, Math.min(10.0, Number((drag.origScale + (dx + dy) / 260).toFixed(2))));
        drag.tr.scale = nextScale;
        ensureSlideBucket(drag.snum).texts[drag.id] = drag.tr;
        applyTransformStyle(drag.el, drag.tr);
        renderResizeSizeGuides(getStageBox(drag.el), drag.peers, 'both', null);
      } else if (drag.kind === 'box-resize') {
        const nextScale = Math.max(0.1, Math.min(10.0, Number((drag.origScale + (dx + dy) / 260).toFixed(2))));
        drag.tr.scale = nextScale;
        ensureSlideBucket(drag.snum).boxes[drag.id] = drag.tr;
        applyTransformStyle(drag.el, drag.tr);
        renderResizeSizeGuides(getStageBox(drag.el), drag.peers, 'both', null);
      } else if (drag.kind === 'edge-resize-h' || drag.kind === 'edge-resize-w') {
        const b = ensureSlideBucket(drag.snum);
        if (drag.storeKind !== 'custom') {
          captureFlowRect(drag.el, drag.tr);
        }
        let alignGuide = null;
        const SNAP_TOL = 6;
        if (drag.kind === 'edge-resize-h') {
          let rawStageH = Math.max(24, Math.min(880, drag.origH * drag.elScale + dy));
          if (!(e.ctrlKey || e.metaKey) && drag.peers && drag.origBox) {
            let bestDiff = SNAP_TOL + 1;
            let snappedH = rawStageH;
            drag.peers.forEach((p) => {
              const dSize = Math.abs(rawStageH - p.height);
              if (dSize < bestDiff) {
                bestDiff = dSize;
                snappedH = p.height;
                alignGuide = null;
              }
              const candBottom = drag.origBox.top + rawStageH;
              const dEdge = Math.abs(candBottom - p.bottom);
              if (dEdge < bestDiff) {
                bestDiff = dEdge;
                snappedH = Math.max(24, p.bottom - drag.origBox.top);
                alignGuide = { axis: 'h', y: p.bottom, left: Math.min(drag.origBox.left, p.left), right: Math.max(drag.origBox.right, p.right) };
              }
            });
            rawStageH = snappedH;
          }
          drag.tr.height = Math.max(24, Math.min(880, Math.round(rawStageH / drag.elScale)));
        } else {
          let rawStageW = Math.max(40, Math.min(1560, drag.origW * drag.elScale + dx));
          if (!(e.ctrlKey || e.metaKey) && drag.peers && drag.origBox) {
            let bestDiff = SNAP_TOL + 1;
            let snappedW = rawStageW;
            drag.peers.forEach((p) => {
              const dSize = Math.abs(rawStageW - p.width);
              if (dSize < bestDiff) {
                bestDiff = dSize;
                snappedW = p.width;
                alignGuide = null;
              }
              const candRight = drag.origBox.left + rawStageW;
              const dEdge = Math.abs(candRight - p.right);
              if (dEdge < bestDiff) {
                bestDiff = dEdge;
                snappedW = Math.max(40, p.right - drag.origBox.left);
                alignGuide = { axis: 'v', x: p.right, top: Math.min(drag.origBox.top, p.top), bottom: Math.max(drag.origBox.bottom, p.bottom) };
              }
            });
            rawStageW = snappedW;
          }
          drag.tr.width = Math.max(40, Math.min(1560, Math.round(rawStageW / drag.elScale)));
        }
        if (drag.storeKind === 'box') {
          b.boxes[drag.id] = drag.tr;
          applyBoxStyle(drag.el, drag.tr, ed.originals.boxes[drag.id]);
          syncBoxUI();
        } else if (drag.storeKind === 'asset') {
          b.transforms[drag.id] = drag.tr;
          const orig = drag.el.dataset.assetKind === 'slot' ? ed.originals.slots[drag.id] : ed.originals.assets[drag.id];
          applySizeStyle(drag.el, drag.tr, orig);
        } else if (drag.storeKind === 'text') {
          b.texts[drag.id] = drag.tr;
          applySizeStyle(drag.el, drag.tr, ed.originals.texts[drag.id]);
        } else if (drag.storeKind === 'custom') {
          if (drag.tr.height) drag.el.style.height = `${drag.tr.height}px`;
          if (drag.tr.width) drag.el.style.width = `${drag.tr.width}px`;
        }
        renderResizeSizeGuides(getStageBox(drag.el), drag.peers, drag.kind === 'edge-resize-h' ? 'h' : 'w', alignGuide);
      }
      refreshSelectionHud();
    });

    window.addEventListener('pointerup', () => {
      if (!drag) return;
      clearSmartGuides();
      if (drag.altCloned) showToast('📋 Alt+드래그로 복제했습니다');
      if (drag.moved) scheduleSave();
      drag = null;
    });

    stage.addEventListener('focusin', (e) => {
      if (!ed.active) return;
      const el = e.target.closest('[data-edit-id], .custom-text');
      if (!el) return;
      el.dataset.prevHtml = el.innerHTML;
      selectElement(el.dataset.customId ? 'custom-text' : 'text', el);
    });

    stage.addEventListener('paste', (e) => {
      if (!ed.active) return;
      const el = e.target.closest('[data-edit-id], .custom-text');
      if (!el) return;
      e.preventDefault();
      const plain = (e.clipboardData || window.clipboardData).getData('text/plain');
      if (el.dataset.prevHtml !== undefined) {
        pushUndo();
        delete el.dataset.prevHtml;
      }
      if (document.queryCommandSupported && document.queryCommandSupported('insertText')) {
        document.execCommand('insertText', false, plain);
      } else {
        const sel = window.getSelection();
        if (sel && sel.rangeCount) {
          sel.deleteFromDocument();
          sel.getRangeAt(0).insertNode(document.createTextNode(plain));
        }
      }
      recordTextEdit(el);
      refreshSelectionHud();
    });

    stage.addEventListener('input', (e) => {
      if (!ed.active) return;
      const el = e.target.closest('[data-edit-id], .custom-text');
      if (!el) return;
      if (el.dataset.prevHtml !== undefined) {
        pushUndo();
        delete el.dataset.prevHtml;
      }
      recordTextEdit(el);
      refreshSelectionHud();
    });

    window.addEventListener('keydown', (e) => {
      const anyModal = document.querySelector('.modal-backdrop.open');
      if (anyModal) return;
      const isFormInput = e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT';
      const isTyping = e.target.isContentEditable || isFormInput;

      if ((e.ctrlKey || e.metaKey) && (e.code === 'KeyS' || e.key.toLowerCase() === 's') && ed.active) {
        e.preventDefault();
        scheduleSave(true);
        showToast('💾 슬라이드 편집 내용을 저장했습니다!');
        return;
      }
      if ((e.ctrlKey || e.metaKey) && (e.code === 'KeyC' || e.key.toLowerCase() === 'c') && ed.active && !isFormInput && ed.selectedEl) {
        const selText = window.getSelection ? window.getSelection().toString() : '';
        if (!selText.length) {
          e.preventDefault();
          copySelectedElement();
          return;
        }
      }
      if ((e.ctrlKey || e.metaKey) && (e.code === 'KeyV' || e.key.toLowerCase() === 'v') && ed.active && !isTyping && ed.clipboard) {
        e.preventDefault();
        pasteClipboardElement();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && (e.code === 'KeyZ' || e.key.toLowerCase() === 'z') && ed.active && !isTyping) {
        e.preventDefault();
        undoLast();
        return;
      }
      if (e.key === 'Escape' && ed.active) {
        if (ed.eyedropActive) {
          stopEyedropper();
          showToast('스포이드를 취소했습니다');
          return;
        }
        const boxPop = document.getElementById('edBoxPopover');
        if (boxPop && boxPop.classList.contains('open')) {
          boxPop.classList.remove('open');
          return;
        }
        const rotPop = document.getElementById('edRotPopover');
        if (rotPop && rotPop.classList.contains('open')) {
          rotPop.classList.remove('open');
          return;
        }
        const cropPop = document.getElementById('edCropPopover');
        if (cropPop && cropPop.classList.contains('open')) {
          cropPop.classList.remove('open');
          return;
        }
        const shadowPop = document.getElementById('edShadowPopover');
        if (shadowPop && shadowPop.classList.contains('open')) {
          shadowPop.classList.remove('open');
          return;
        }
        const drawer = document.getElementById('edStickerDrawer');
        if (drawer && drawer.classList.contains('open')) {
          drawer.classList.remove('open');
          return;
        }
        if (ed.selectedEl) {
          if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
          clearSelection();
          return;
        }
        setEditMode(false);
        return;
      }
      if ((e.key === 'ArrowUp' || e.key === 'ArrowDown' || e.key === 'ArrowLeft' || e.key === 'ArrowRight') && ed.active && !isTyping && ed.selectedEl) {
        e.preventDefault();
        const step = e.shiftKey ? 16 : 4;
        const ddx = e.key === 'ArrowLeft' ? -step : (e.key === 'ArrowRight' ? step : 0);
        const ddy = e.key === 'ArrowUp' ? -step : (e.key === 'ArrowDown' ? step : 0);
        updateSelectedTransform((t, isCustom) => {
          if (isCustom) {
            t.x = (t.x || 0) + ddx;
            t.y = (t.y || 0) + ddy;
          } else {
            t.dx = (t.dx || 0) + ddx;
            t.dy = (t.dy || 0) + ddy;
          }
        });
        flashSmartGuidesForSelected();
        return;
      }
      if ((e.key === 'Delete' || e.key === 'Backspace') && ed.active && !isTyping && ed.selectedEl && ed.selectedType !== 'text') {
        e.preventDefault();
        deleteSelected();
        return;
      }
      if ((e.code === 'KeyI' || e.key === 'i' || e.key === 'I') && ed.active && !isTyping && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        startEyedropper();
        return;
      }
      if ((e.code === 'KeyE' || e.key === 'e' || e.key === 'E') && !isTyping && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        setEditMode(!ed.active);
      }
    });

    window.addEventListener('resize', refreshSelectionHud);

    const observer = new MutationObserver(() => {
      if (ed.active) {
        clearSelection();
      }
    });
    document.querySelectorAll('section.slide').forEach((s) => {
      observer.observe(s, { attributes: true, attributeFilter: ['class'] });
    });
  }

  async function initPersistence() {
    let serverData = null;
    if (location.protocol !== 'file:') {
      try {
        const ping = await fetch('/__api/ping', { cache: 'no-store' });
        if (ping.ok) {
          const pj = await ping.json();
          if (pj && pj.ok) ed.serverReady = true;
        }
      } catch (_) {}
    }

    if (location.protocol !== 'file:') {
      try {
        const res = await fetch('./slide-edits.json', { cache: 'no-store' });
        if (res.ok) {
          const j = await res.json();
          if (j && j.slides) serverData = j;
        }
      } catch (_) {}
    }

    let localData = null;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.slides) localData = parsed;
      }
    } catch (_) {}

    if (serverData && localData) {
      ed.data = (serverData.updatedAt || 0) >= (localData.updatedAt || 0) ? serverData : localData;
    } else if (serverData) {
      ed.data = serverData;
    } else if (localData) {
      ed.data = localData;
    }

    applyAllEdits();
    setStatus(ed.serverReady ? '✅ 파일 자동저장 연결됨' : '💾 브라우저 자동저장', true);
  }

  function boot() {
    tagAllSlides();
    buildEditorUI();
    initPersistence();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
