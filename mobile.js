// ===== Mobile / Android detection, 8-way D-pad, action buttons, star pause & double-tap menu interact =====
(function () {
  function detectMobile() {
    const ua = navigator.userAgent || '';
    if (/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua)) return true;
    if (navigator.maxTouchPoints > 1 && /Macintosh/i.test(ua)) return true;
    if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches && ('ontouchstart' in window || navigator.maxTouchPoints > 0)) return true;
    return false;
  }

  let IS_MOBILE = detectMobile();
  window.isMobileDevice = () => IS_MOBILE;
  window.detectMobile = detectMobile;
  addEventListener('resize', () => { IS_MOBILE = detectMobile(); });
  if (window.matchMedia) {
    const mq = window.matchMedia('(pointer: coarse)');
    if (mq.addEventListener) mq.addEventListener('change', () => { IS_MOBILE = detectMobile(); });
  }

  const wrap = document.getElementById('mobileControls');
  const dpad = document.getElementById('dpad');
  const knob = document.getElementById('dpadKnob');
  const dirs = Array.from(dpad.querySelectorAll('.dpad-dir'));
  const starBtn = document.getElementById('btnPauseStar');
  const installBtn = document.getElementById('btnInstall');

  // ---- PWA / Offline Mobile Download (Service Worker + Install Prompt) ----
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
  let deferredPrompt = null;
  const isStandalone = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const isIOS = () => /iPhone|iPad|iPod/i.test(navigator.userAgent || '') || (navigator.maxTouchPoints > 1 && /Macintosh/i.test(navigator.userAgent || ''));

  addEventListener('beforeinstallprompt', e => {
    e.preventDefault();
    deferredPrompt = e;
  });
  addEventListener('appinstalled', () => {
    deferredPrompt = null;
    if (installBtn) installBtn.style.display = 'none';
  });
  if (installBtn) {
    installBtn.addEventListener('click', async () => {
      if (deferredPrompt) {
        deferredPrompt.prompt();
        await deferredPrompt.userChoice.catch(() => {});
        deferredPrompt = null;
      } else if (isIOS()) {
        alert('To install: tap the Share button in Safari, then choose "Add to Home Screen".');
      }
      installBtn.blur();
    });
  }

  const activeMobileKeys = new Set();
  function setVirtualKey(k, down) {
    if (down) {
      if (!keys[k]) pressed[k] = true;
      keys[k] = true;
      activeMobileKeys.add(k);
    } else if (activeMobileKeys.has(k)) {
      keys[k] = false;
      activeMobileKeys.delete(k);
    }
  }

  // ---- 8-way D-Pad (Up=W, Down=S, Left=A, Right=D) ----
  const SECTOR_MAP = {
    '0':  { code: 'd',  w: false, d: true,  s: false, a: false },
    '1':  { code: 'sd', w: false, d: true,  s: true,  a: false },
    '2':  { code: 's',  w: false, d: false, s: true,  a: false },
    '3':  { code: 'sa', w: false, d: false, s: true,  a: true  },
    '4':  { code: 'a',  w: false, d: false, s: false, a: true  },
    '-4': { code: 'a',  w: false, d: false, s: false, a: true  },
    '-3': { code: 'wa', w: true,  d: false, s: false, a: true  },
    '-2': { code: 'w',  w: true,  d: false, s: false, a: false },
    '-1': { code: 'wd', w: true,  d: true,  s: false, a: false },
  };

  let dpadPid = null;
  function updateDpad(clientX, clientY) {
    const r = dpad.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    const half = r.width / 2 || 101.5;
    const nx = (clientX - cx) / half;
    const ny = (clientY - cy) / half;
    const dist = Math.hypot(nx, ny);
    const maxN = 0.58;
    const scale = dist > maxN ? maxN / dist : 1;
    knob.style.transform = 'translate(' + (nx * scale * 101.5).toFixed(1) + 'px,' + (ny * scale * 101.5).toFixed(1) + 'px)';

    if (dist < 0.22) {
      applyDir(null);
      return;
    }
    const sector = String(Math.round(Math.atan2(ny, nx) / (Math.PI / 4)));
    applyDir(SECTOR_MAP[sector] || null);
  }

  function applyDir(m) {
    setVirtualKey('w', !!(m && m.w));
    setVirtualKey('s', !!(m && m.s));
    setVirtualKey('a', !!(m && m.a));
    setVirtualKey('d', !!(m && m.d));
    const code = m ? m.code : '';
    for (const el of dirs) el.classList.toggle('on', el.dataset.dir === code);
  }

  function resetDpad() {
    dpadPid = null;
    knob.style.transform = '';
    applyDir(null);
  }

  dpad.addEventListener('pointerdown', e => {
    e.preventDefault();
    e.stopPropagation();
    dpadPid = e.pointerId;
    if (dpad.setPointerCapture) dpad.setPointerCapture(e.pointerId);
    updateDpad(e.clientX, e.clientY);
  });
  dpad.addEventListener('pointermove', e => {
    if (e.pointerId !== dpadPid) return;
    e.preventDefault();
    updateDpad(e.clientX, e.clientY);
  });
  dpad.addEventListener('pointerup', e => {
    if (e.pointerId !== dpadPid) return;
    e.preventDefault();
    resetDpad();
  });
  dpad.addEventListener('pointercancel', e => {
    if (e.pointerId !== dpadPid) return;
    resetDpad();
  });

  // ---- Right-side 4 action buttons ----
  const buttonResetters = [];
  function bindActionBtn(id, key) {
    const el = document.getElementById(id);
    const pids = new Set();
    const release = () => {
      pids.clear();
      el.classList.remove('on');
      setVirtualKey(key, false);
    };
    buttonResetters.push(release);

    el.addEventListener('pointerdown', e => {
      e.preventDefault();
      e.stopPropagation();
      if (el.setPointerCapture) el.setPointerCapture(e.pointerId);
      pids.add(e.pointerId);
      el.classList.add('on');
      setVirtualKey(key, true);
    });
    const end = e => {
      if (!pids.has(e.pointerId)) return;
      e.preventDefault();
      pids.delete(e.pointerId);
      if (pids.size === 0) {
        el.classList.remove('on');
        setVirtualKey(key, false);
      }
    };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
  }

  bindActionBtn('mbJump', ' ');
  bindActionBtn('mbSword', 'j');
  bindActionBtn('mbFire', 'i');
  bindActionBtn('mbDash', 'u');

  // ---- Star pause button (= Enter during stage/battle) ----
  starBtn.addEventListener('pointerdown', e => {
    e.preventDefault();
    e.stopPropagation();
    if (typeof state !== 'undefined' && state === 'play' && typeof PAUSE !== 'undefined' && !PAUSE.on) {
      pauseOpen();
    }
  });

  function releaseAllMobileInputs() {
    if (dpadPid !== null || activeMobileKeys.size > 0) {
      resetDpad();
      for (const fn of buttonResetters) fn();
    }
  }

  addEventListener('blur', releaseAllMobileInputs);

  // ---- Visibility sync: show only on mobile while in stage/battle (not paused) ----
  window.mobileSync = function () {
    const inBattle = typeof state !== 'undefined' && state === 'play' && !(typeof PAUSE !== 'undefined' && PAUSE.on);
    const show = IS_MOBILE && inBattle;
    if (wrap.style.display !== (show ? 'block' : 'none')) {
      wrap.style.display = show ? 'block' : 'none';
    }
    if (!show) releaseAllMobileInputs();

    if (installBtn) {
      const onTitle = typeof state !== 'undefined' && state === 'title';
      const canInstall = !isStandalone() && (!!deferredPrompt || (IS_MOBILE && isIOS()));
      const showInst = onTitle && canInstall;
      if (installBtn.style.display !== (showInst ? 'block' : 'none')) {
        installBtn.style.display = showInst ? 'block' : 'none';
      }
    }
  };

  // ---- Double-tap on screen to interact with menu ----
  let lastTapT = 0, lastTapX = 0, lastTapY = 0;
  document.addEventListener('pointerup', e => {
    if (!IS_MOBILE) return;
    if (e.pointerType && e.pointerType !== 'touch' && e.pointerType !== 'pen') return;
    const inBattle = typeof state !== 'undefined' && state === 'play' && !(typeof PAUSE !== 'undefined' && PAUSE.on);
    if (inBattle) return;
    if (e.target.closest('#mobileControls, button, input, label, #set, #term')) return;

    const now = performance.now();
    const dt = now - lastTapT;
    const dist = Math.hypot(e.clientX - lastTapX, e.clientY - lastTapY);
    if (dt > 0 && dt < 360 && dist < 48) {
      lastTapT = 0;
      if (typeof state !== 'undefined' && state === 'story' && typeof S !== 'undefined' && S && typeof STORY !== 'undefined' && STORY[S.i] && STORY[S.i].k === 'name' && !playerName.trim()) {
        const entered = prompt('Enter your name:', 'Human');
        if (entered !== null) {
          playerName = entered.trim().slice(0, 12) || 'Human';
          S.nameDone = true;
        }
        return;
      }
      dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', bubbles: true }));
      dispatchEvent(new KeyboardEvent('keyup', { key: 'Enter', code: 'Enter', bubbles: true }));
    } else {
      lastTapT = now;
      lastTapX = e.clientX;
      lastTapY = e.clientY;
    }
  });
})();
