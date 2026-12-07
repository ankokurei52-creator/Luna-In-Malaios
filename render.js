const IS_MOBILE_RENDER = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent || '') || (navigator.maxTouchPoints > 1 && /Macintosh/i.test(navigator.userAgent || '')) || (!!window.matchMedia && window.matchMedia('(pointer: coarse)').matches && ('ontouchstart' in window || navigator.maxTouchPoints > 0));
const cv = document.getElementById('c'), ctx = cv.getContext('2d', { alpha: false, desynchronized: true });   // opaque canvas + low-latency presentation: nothing here caps the frame rate (the loop runs at the display's refresh rate)
const HI = IS_MOBILE_RENDER ? 1 : 2; cv.width = 960 * HI; cv.height = 540 * HI; // 1x on mobile for 4x lower fill-rate; 2x on desktop for sharper lines/particles
ctx.imageSmoothingEnabled = false;
function makeGlow(c0, c1, c2) {
  return mk(128, 128, g => {
    const gr = g.createRadialGradient(64, 64, 2, 64, 64, 63);
    gr.addColorStop(0, c0); if (c1) gr.addColorStop(0.45, c1); gr.addColorStop(1, c2);
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  });
}
const GLOW_BLUE = makeGlow('rgba(110,190,255,.8)', 'rgba(60,120,255,.35)', 'rgba(40,80,255,0)');
const GLOW_PURPLE = makeGlow('rgba(160,80,255,.8)', null, 'rgba(100,30,220,0)');
const GLOW_FIRE = makeGlow('rgba(255,200,100,.95)', 'rgba(255,50,40,.45)', 'rgba(160,0,20,0)');
const GLOW_CYAN = makeGlow('rgba(255,255,255,1)', 'rgba(90,200,255,.75)', 'rgba(20,40,200,0)');
const GLOW_E_MAGIC = makeGlow('#f0ffd0', 'rgba(110,255,90,.9)', 'rgba(20,120,40,0)');
const GLOW_E_BLOOD = makeGlow('#ff5060', 'rgba(160,0,24,.95)', 'rgba(80,0,10,0)');
const GLOW_E_RED = makeGlow('#fff', 'rgba(255,40,60,.9)', 'rgba(120,0,30,0)');
const GLOW_RKUNTI = makeGlow('rgba(255,40,56,.85)', 'rgba(180,10,34,.45)', 'rgba(110,0,20,0)');
const titleImg = new Image(); titleImg.src = ASSET_TITLE;
const FONT = '"Courier New",monospace';

function blit(img, ax, ay, x, y, flip, s) { // ax, ay = anchor point inside the sprite (feet)
  s = s || PX; ctx.save(); ctx.translate(Math.round(x), Math.round(y)); if (flip) ctx.scale(-1, 1);
  ctx.drawImage(img, -ax * s, -ay * s, img.width * s, img.height * s); ctx.restore();
}
// ---- "live 2D" version of the title illustration (shared by the title and upgrade screens) ----
// The art is one flat 1024px picture, so it is animated in layers: Luna's hair / dress / ribbons sway and her chest breathes (the picture is re-drawn
// in thin rows into an off-screen layer, feathered into the still image), then moon + sword glow, rising embers, fog, motes, eye glints and bats on top.
// S = source rect in the 1024px art, D = destination rect on the canvas. Everything is stateless (a function of time only).
const LIVE = { cv: null, g: null, X: 130, Y: 325, W: 700, H: 699 };
const smooth01 = (a, b, v) => { const k = Math.max(0, Math.min(1, (v - a) / (b - a))); return k * k * (3 - 2 * k); };
function liveBat(x, y, s, f, dir) {
  ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1); ctx.fillStyle = '#06070b';
  for (const side of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, -2); ctx.quadraticCurveTo(side * s * 0.9, -s * (0.7 * f + 0.5), side * s * 1.8, s * 0.15 - s * 0.5 * f); ctx.quadraticCurveTo(side * s * 1.2, s * 0.1, side * s * 0.8, s * 0.45); ctx.quadraticCurveTo(side * s * 0.4, s * 0.15, 0, s * 0.35); ctx.closePath(); ctx.fill(); }
  ctx.beginPath(); ctx.ellipse(0, 2, s * 0.28, s * 0.42, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#ff2a3a'; ctx.fillRect(-s * 0.16, -s * 0.12, 3, 3); ctx.fillRect(s * 0.08, -s * 0.12, 3, 3); ctx.restore();
}
function drawLiveArt(S, D) {
  const img = titleImg; if (!(img.complete && img.naturalWidth)) return;
  const t = performance.now() / 1000, kx = D.w / S.w, ky = D.h / S.h;
  if (!LIVE.cv) { LIVE.cv = document.createElement('canvas'); LIVE.cv.width = LIVE.W; LIVE.cv.height = LIVE.H; LIVE.g = LIVE.cv.getContext('2d'); LIVE.g.imageSmoothingEnabled = false; }
  // 1) Luna layer: rows of the picture shifted sideways (hair / hem sway) and up/down (breathing), then feathered left + right
  const g = LIVE.g, X = LIVE.X, Y = LIVE.Y, W = LIVE.W, H = LIVE.H; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H);
  for (let y = Y; y < Y + H; y += 4) {
    const hair = y < 340 ? 0 : y < 620 ? 2.4 * Math.pow((y - 340) / 280, 1.4) : y < 720 ? 2.4 * (1 - (y - 620) / 100) : 0;
    const hem = y < 720 ? 0 : 3.6 * Math.pow(Math.min(1, (y - 720) / 220), 1.2) * (y > 950 ? Math.max(0, 1 - (y - 950) / 74) : 1);
    const dx = (hair + hem) * Math.sin(t * 1.7 + y * 0.02) + hem * 0.35 * Math.sin(t * 3.1 + y * 0.05);
    const dy = -1.8 * Math.sin(t * 1.9) * smooth01(345, 470, y) * (1 - smooth01(700, 780, y));
    g.drawImage(img, X, y, W, 5, dx, y - Y + dy, W, 5);
  }
  g.globalCompositeOperation = 'destination-in'; const m = g.createLinearGradient(0, 0, W, 0); m.addColorStop(0, 'rgba(0,0,0,0)'); m.addColorStop(0.1, '#000'); m.addColorStop(0.9, '#000'); m.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = m; g.fillRect(0, 0, W, H);
  // 2) draw everything in 1024px source space
  ctx.save(); ctx.beginPath(); ctx.rect(D.x, D.y, D.w, D.h); ctx.clip(); ctx.translate(D.x, D.y); ctx.scale(kx, ky); ctx.translate(-S.x, -S.y);
  ctx.drawImage(img, 0, 0);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';   // back fog + moon
  let mg = ctx.createRadialGradient(640, 210, 0, 640, 210, 240); const ma = 0.07 + 0.04 * Math.sin(t * 0.9); mg.addColorStop(0, 'rgba(190,220,255,' + ma + ')'); mg.addColorStop(1, 'rgba(190,220,255,0)'); ctx.fillStyle = mg; ctx.fillRect(400, 0, 480, 460);
  for (let k = 0; k < 3; k++) { const fx = ((t * (7 + k * 4) + k * 380) % 1500) - 250, fy = 800 + k * 55; ctx.save(); ctx.translate(fx, fy); ctx.scale(2.6, 0.5); const fg = ctx.createRadialGradient(0, 0, 0, 0, 0, 170); fg.addColorStop(0, 'rgba(130,175,200,.13)'); fg.addColorStop(1, 'rgba(130,175,200,0)'); ctx.fillStyle = fg; ctx.fillRect(-170, -170, 340, 340); ctx.restore(); }
  ctx.restore();
  // bats flapping across the sky, behind Luna
  for (let i = 0; i < 3; i++) { const dir = i % 2 ? -1 : 1, sp = 38 + i * 11, bx = dir > 0 ? ((t * sp + i * 420) % 1300) - 140 : 1160 - ((t * sp + i * 420) % 1300), by = 215 + i * 42 + Math.sin(t * 1.7 + i * 2) * 20; liveBat(bx, by, 17 + i * 3, Math.sin(t * 13 + i * 2), -dir); }
  ctx.drawImage(LIVE.cv, X, Y);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  // sword: pulsing red glow along the blade + embers rising off it
  const hx = 440, hy = 668, tx = 195, ty = 888, pu = 0.5 + 0.5 * Math.sin(t * 4.2) * Math.sin(t * 1.3 + 1); ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(255,40,60,' + (0.1 + 0.12 * pu) + ')'; ctx.lineWidth = 26; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(tx, ty); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,170,160,' + (0.12 + 0.14 * pu) + ')'; ctx.lineWidth = 7; ctx.stroke();
  glow(tx + 8, ty - 8, 70 + 14 * pu, '255,50,70', 0.28 + 0.14 * pu);
  for (let i = 0; i < 24; i++) { const life = (t * 0.32 + i * 0.137) % 1, a = (i * 0.618) % 1, px = hx + (tx - hx) * a + Math.sin(t * 2 + i * 3) * 14 * life + (i % 2 ? 1 : -1) * life * 12, py = hy + (ty - hy) * a - life * 180, al = Math.sin(Math.PI * life), r = 3.2 * (1 - life * 0.55) + 1;
    ctx.fillStyle = 'rgba(255,' + (90 + (i % 3) * 50) + ',80,' + 0.85 * al + ')'; ctx.fillRect(px - r / 2, py - r / 2, r, r); glow(px, py, r * 5, '255,60,60', 0.18 * al); }
  // eyes glint
  for (const ex of [488, 521]) glow(ex, 430, 22, '255,40,50', 0.15 + 0.12 * Math.sin(t * 3 + ex));
  // drifting motes
  for (let i = 0; i < 28; i++) { const mx = ((i * 97 + t * (6 + (i % 5) * 2)) % 1100) - 40, my = 260 + (i * 53) % 700 + Math.sin(t * 0.8 + i) * 18, al = 0.22 + 0.2 * Math.sin(t * 1.5 + i * 1.3); ctx.fillStyle = 'rgba(200,225,255,' + al + ')'; ctx.fillRect(mx, my, 2.5, 2.5); }
  ctx.restore();
  const fg2 = ctx.createLinearGradient(0, 900, 0, 1024); fg2.addColorStop(0, 'rgba(120,165,190,0)'); fg2.addColorStop(1, 'rgba(120,165,190,' + (0.1 + 0.04 * Math.sin(t * 0.7)) + ')'); ctx.fillStyle = fg2; ctx.fillRect(S.x, 900, S.w, 124);   // front mist at the feet
  ctx.restore();
}
// blur is the most expensive thing the canvas does: do it once per image and reuse the result (menu backdrops never change)
const BLURS = {};
function blurOnce(key, img, sx, sy, sw, sh, w, h, filter) {
  let c = BLURS[key]; if (c && c.w === w) return c.cv;
  const cv2 = mk(w, h, g => { g.filter = filter; g.drawImage(img, sx, sy, sw, sh, 0, 0, w, h); }); BLURS[key] = { cv: cv2, w }; return cv2;
}
function drawTitle() {
  ctx.fillStyle = '#04060b'; ctx.fillRect(0, 0, 960, 540);
  if (titleImg.complete && titleImg.naturalWidth) {
    const sy = 250, sh = 1024 - sy, dh = 540, dw = 1024 * dh / sh, dx = (960 - dw) / 2;
    ctx.drawImage(blurOnce('title', titleImg, 0, sy, 1024, sh, 1040, 580, 'blur(14px) brightness(.5)'), -40, -20);
    drawLiveArt({ x: 0, y: sy, w: 1024, h: sh }, { x: dx, y: 0, w: dw, h: dh });
  }
  const g = ctx.createLinearGradient(0, 0, 0, 160); g.addColorStop(0, 'rgba(0,0,0,.85)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 960, 160);
  drawScaryTitle('LUNA IN MALAIOS', 480, 92);
  if (typeof AU !== 'undefined' && (!AU.ctx || AU.ctx.state !== 'running')) { ctx.globalAlpha = 0.6 + 0.4 * Math.sin(performance.now() / 400); txt('Click or press any key to enable sound', 480, 480, '#ffe58a', 16, 'center'); ctx.globalAlpha = 1; }
  ctx.textAlign = 'left';
}
const GLYPHS = {};
function logoGlyph(c, w, size) { // one letter of the title logo, drawn once and reused every frame
  const k = c + size; if (GLYPHS[k]) return GLYPHS[k];
  return GLYPHS[k] = mk(Math.ceil(w) + 20, size + 30, g => { g.font = 'italic bold ' + size + 'px ' + HORROR_FONT; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round'; const ox = 10, oy = size + 6;
    g.fillStyle = '#2a0006'; g.fillText(c, ox + 4, oy + 5); g.strokeStyle = '#000'; g.lineWidth = 6; g.strokeText(c, ox, oy);
    const gr = g.createLinearGradient(0, oy - size * 0.8, 0, oy + 6); gr.addColorStop(0, '#ff6a7a'); gr.addColorStop(0.45, '#d4102c'); gr.addColorStop(1, '#6a0010'); g.fillStyle = gr; g.fillText(c, ox, oy);
    g.strokeStyle = 'rgba(255,200,200,.35)'; g.lineWidth = 1; g.strokeText(c, ox, oy - 1); });
}
const HORROR_FONT = '"Papyrus","Chiller","Creepster","Palatino Linotype","Book Antiqua",Georgia,serif';
function drawScaryTitle(s, cxm, y) { // gothic serif, wide-spaced letters that tremble and flicker, blood-red glow, dripping blood
  const t = performance.now() / 1000, size = 70, sp = 8; ctx.save(); ctx.font = 'italic bold ' + size + 'px ' + HORROR_FONT; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  const ws = [...s].map(c => ctx.measureText(c).width), total = ws.reduce((a, b) => a + b, 0) + sp * (s.length - 1); let x = cxm - total / 2;
  const rnd = srand(77);
  [...s].forEach((c, i) => {
    const r1 = rnd(), r2 = rnd(), flick = Math.sin(t * (3 + r1 * 5) + i * 1.7) > 0.93 ? 0.35 : 1, // occasional dying-bulb flicker
      jx = Math.sin(t * 23 + i * 5) * 1.2 * (r2 > 0.5 ? 1 : 0.4), jy = Math.sin(t * 17 + i * 3) * 1.6 + Math.sin(t * 1.3 + i) * 2.5, ang = Math.sin(t * 1.1 + i * 2.3) * 0.045 + (r1 - .5) * 0.07, w = ws[i];
    ctx.save(); ctx.translate(x + w / 2 + jx, y + jy); ctx.rotate(ang); ctx.globalAlpha = flick;
    if (c !== ' ') {
      { const gr = 40 + Math.sin(t * 2 + i) * 8; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.55; ctx.drawImage(HALO, -gr, -gr * 0.8 - 22, gr * 2, gr * 1.6); ctx.restore(); }   // red glow (cached sprite, no shadowBlur)
      ctx.drawImage(logoGlyph(c, w, size), -w / 2 - 10, -size - 6);   // shadow + outline + gradient + highlight, pre-rendered once per letter
      // blood drip from some letters, slowly growing and looping
      if (r1 > 0.35) { const ph = (t * (0.18 + r2 * 0.12) + r1 * 7) % 1, len = 6 + ph * (26 + r2 * 30), dx = (r2 - .5) * w * 0.5;
        ctx.fillStyle = '#9a0a1c'; ctx.fillRect(dx - 1.5, 4, 3, len); ctx.beginPath(); ctx.arc(dx, 4 + len, 3.2 - ph * 0.8, 0, 7); ctx.fill(); }
    }
    ctx.restore(); x += w + sp; });
  ctx.restore();
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; const m = ctx.createRadialGradient(cxm, y - 25, 10, cxm, y - 25, 420); m.addColorStop(0, 'rgba(120,0,20,' + (0.18 + Math.sin(t * 1.5) * 0.05) + ')'); m.addColorStop(1, 'rgba(120,0,20,0)'); ctx.fillStyle = m; ctx.fillRect(0, 0, 960, 200); ctx.restore(); // pulsing blood haze
}
function bar(x, y, w, h, frac, col, back) {
  ctx.fillStyle = '#000'; ctx.fillRect(x - 3, y - 3, w + 6, h + 6); ctx.fillStyle = back; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = col; ctx.fillRect(x, y, Math.max(0, w * Math.min(1, frac)), h);
}
function txt(s, x, y, col, size, align) { ctx.font = 'bold ' + (size || 18) + 'px ' + FONT; ctx.textAlign = align || 'left'; ctx.fillStyle = '#000'; ctx.fillText(s, x + 2, y + 2); ctx.fillStyle = col || '#fff'; ctx.fillText(s, x, y); ctx.textAlign = 'left'; }

function drawHUD() {
  const p = G.p;
  const MX = maxHp(), BW = 260, bx0 = 92, by0 = 14, bh = 20;
  txt('LUNA', 24, 32, '#fff'); bar(bx0, by0, BW, bh, p.hp / MX, p.hp > 30 ? '#d6203c' : '#ff6a3a', '#3a0a14');
  if (MX > CFG.playerHp) { // extra HP from Health upgrades: the segment past the base 100 HP glows red
    const x0 = bx0 + BW * CFG.playerHp / MX, x1 = bx0 + BW * Math.min(1, p.hp / MX), pulse = 0.55 + 0.25 * Math.sin(G.t * 4 + performance.now() / 300);
    ctx.save(); ctx.fillStyle = 'rgba(60,0,10,.55)'; ctx.fillRect(x0, by0, bx0 + BW - x0, bh); // empty extra segment
    if (x1 > x0) { ctx.fillStyle = '#e0102a'; ctx.fillRect(x0, by0, x1 - x0, bh);
      ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,20,40,' + (pulse * 0.55) + ')'; ctx.fillRect(x0 - 3, by0 - 4, x1 - x0 + 6, bh + 8); ctx.fillStyle = 'rgba(255,20,40,' + (pulse * 0.7) + ')'; ctx.fillRect(x0, by0 - 1, x1 - x0, bh + 2);
      const g = ctx.createLinearGradient(0, by0, 0, by0 + bh); g.addColorStop(0, 'rgba(255,120,120,.35)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(x0, by0, x1 - x0, bh); }
    ctx.strokeStyle = '#ffd0d8'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0, by0 - 3); ctx.lineTo(x0, by0 + bh + 3); ctx.stroke(); ctx.restore(); }
  txt(Math.ceil(p.hp) + ' / ' + MX, 102, 31, '#fff', 16);
  { const hw = p.atk ? p.atk.wpn : heldWpn(), lv = wLevel(hw === 'spear' ? 'spear' : 'scythe'); if (hw !== 'sword') { const n = hw === 'spear' ? 'SPEAR' : 'SCYTHE', lock = lv < 5 && p.hp < WPN_MIN_HP;
    txt(n + (lock ? '  (HP < ' + WPN_MIN_HP + ': LOCKED)' : lv >= 5 ? '  (free)' : '  (-' + WPN_COST[lv] + ' HP)'), 24, 148, lock ? '#ff8a8a' : '#ffd04a', 13); } }
  if (p.regen > 0.5) txt('regen +' + Math.ceil(p.regen), 362, 31, '#7dffa0', 12);
  txt('SOULS ' + G.upgSouls + '  (kills ' + G.kills + ')', 24, 62, '#cfd6e8', 16); txt(G.endless ? 'ENDLESS  wave ' + (G.wave || 0) + (META.pe ? '   [K] title' : '   [K] leave') : G.spar ? 'SPARRING' : 'STAGE ' + curStage, 24, 168, '#ffe58a', 14);
  const prog = Math.min(1, p.x / BOSS_TRIGGER); if (!(G.endless || G.spar)) bar(380, 18, 200, 8, prog, '#8a7bd0', '#1a1630'); txt('BOSS', 590, 28, '#ff6a85', 14);
  ctx.fillStyle = '#fff'; ctx.fillRect(380 + 200 * prog - 2, 14, 4, 16);
  if (p.swordHold > 0 && p.chOK) { const f = p.swordHold / CFG.swordChargeTime; bar(24, 78, 130, 8, f, f >= 1 ? '#4aa0ff' : '#2a6ad0', '#222'); txt(f >= 1 ? 'SWORD READY!' : 'SWORD', 162, 87, '#fff', 12); }
  if (p.bulletHold > 0) { const h = p.bulletHold, st = h >= CFG.bulletStageTimes[1] ? 3 : h >= CFG.bulletStageTimes[0] ? 2 : 1;
    bar(24, 96, 130, 8, h / CFG.bulletStageTimes[1], ['#ff3b5c', '#a45cff', '#3a8dff'][st - 1], '#222'); txt('MAGIC STAGE ' + st, 162, 105, '#fff', 12); }
  txt(p.dashCd <= 0 ? 'DASH [U] READY' : 'DASH ...', 24, 126, p.dashCd <= 0 ? '#9fe6ff' : '#667', 12);
  if (G.boss && !G.boss.dead) { const b = G.boss, w = 520; bar(220, 500, w, 16, b.hp / b.maxHp, b.rage ? '#ff3030' : '#b01030', '#2a0610'); txt(BOSS_NAMES[bossKey(G.boss)], 480, 494, '#ffd0d8', 16, 'center'); }
  if (p.clingers && p.clingers.length) { const f = (p.cmash || 0) / CFG.mashNeed;
    ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(250, 150, 460, 120); txt('TUYUL CLINGING x' + p.clingers.length + '  MASH [ J ]', 480, 190, '#9aff9a', 26, 'center'); bar(290, 215, 380, 26, f, '#7dffa0', '#222'); txt('draining 5 blood / 0.5s', 480, 235, '#fff', 14, 'center'); }
  if (p.grab) { // button-mash prompt
    const f = p.mash / CFG.mashNeed, sh = (Math.random() - .5) * 4;
    ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(250, 150, 460, 120);
    txt('GRABBED!  MASH  [ J ]', 480 + sh, 190, '#ffd04a', 28, 'center');
    bar(290, 215, 380, 26, f, f > 0.66 ? '#7dffa0' : '#ff5a70', '#222'); txt(Math.round(p.mash) + ' / ' + CFG.mashNeed, 480, 235, '#fff', 16, 'center');
  }
}

function drawSlashFx(s) { // impact flash at the hit point (sword arcs are drawn by drawTrail)
  if (s.arc) return; const k = s.t / 0.3;
  if (s.spear || s.scythe) { drawWeaponImpact(s, k); return; }
  ctx.save(); ctx.translate(s.x - G.camX, s.y); ctx.rotate(s.a); ctx.globalAlpha = 1 - k; const L = (s.big ? 90 : 55) * (0.6 + k * 0.6);
  ctx.globalCompositeOperation = 'lighter';
  const slash = (len, w, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-len, 0); ctx.lineTo(0, -w); ctx.lineTo(len, 0); ctx.lineTo(0, w); ctx.closePath(); ctx.fill(); }; // tapered needle
  slash(L * 1.3, 9 * (1 - k), s.big ? 'rgba(255,190,50,.8)' : 'rgba(255,50,90,.8)');
  slash(L, 3.5 * (1 - k), '#fff');
  ctx.rotate(1.1); slash(L * 0.7, 2.5 * (1 - k), s.big ? '#ffe9a0' : '#ffc0cc'); ctx.rotate(-2.2); slash(L * 0.6, 2 * (1 - k), '#fff');
  ctx.restore();
}

// ---- Luna rig stepping + sword trail ----
let lrig = new LunaRig(), trail = [], prevAtk = null, prevAtkT = 0, trailBrk = true, trailOrd = 0;
function resetLuna() { lrig = new LunaRig(); trail = []; prevAtk = null; trailBrk = true; }
const TRAIL_LIFE = 0.3, RAMP = 18; // each slash fades in: low opacity at the start of the swing -> full at the end
function bladeWorld(p) { // current blade base/tip in world coords (x world, y screen)
  const s = lrig.sk, fy = GROUND_Y - p.y + 6, f = p.face;
  const tr = q => [p.x + f * q[0] * LS, fy + q[1] * LS];
  return { b: tr(s.base), t: tr(s.tip) };
}
let shown = null; // last blade pose actually shown (pose-to-pose holds), used to smear the trail across each snap
function lunaStep(dt) {
  const p = G.p; if (G.hitstop > 0) return;
  const ext = { vx: p.vx * p.face, vy: p.dead ? 0 : p.vy }, P = poseFor(p);
  if (p.atk && p.atk !== prevAtk) { trail = []; trailBrk = true; trailOrd = 0; shown = null; } // every swing gets its own fresh trail: nothing carries over from the previous slash
  prevAtk = p.atk;
  if (p.atk && !p.dead) {
    lrig.solve(P); const cur = bladeWorld(p), curSw = P.sw, curArm = P.armU || 0;
    const kk = p.atk.t / p.atk.def.dur, live = p.atk.wpn === 'sword' && kk >= 0.38 && kk <= 0.85; // trail only during the strike itself, not the wind-up or the recovery swing back
    if (shown && live) {
      const moved = Math.hypot(cur.t[0] - shown.w.t[0], cur.t[1] - shown.w.t[1]);
      if (moved > 55) { // the sword snapped to a new key pose: sweep the blade through the arc between the two poses
        const K = Math.max(6, Math.min(24, Math.round(moved / 7))); // more samples = smooth curved arc, not blocky segments
        if (trailBrk) { trail.push({ b: shown.w.b, t: shown.w.t, age: dt, big: p.atk.charged, brk: true, ord: 0 }); trailOrd = 1; trailBrk = false; }
        for (let k = 1; k <= K; k++) {
          const f = k / K, Q = Object.assign({}, P, { sw: shown.sw + (curSw - shown.sw) * f, armU: shown.arm + (curArm - shown.arm) * f });
          lrig.solve(Q); const w = bladeWorld(p);
          trail.push({ b: w.b, t: w.t, age: dt * (1 - f), big: p.atk.charged, brk: false, ord: trailOrd++ });
          const sparkN = IS_MOBILE_RENDER ? 1 : 2;
          for (let q = 0; q < sparkN; q++) { const an = Math.random() * 6.283, sp = 200 + Math.random() * 380; // sharp fast sparks flung off the blade tip
            G.fx.push({ x: w.t[0], y: w.t[1], vx: Math.cos(an) * sp + p.face * 120, vy: Math.sin(an) * sp - 60, t: 0, life: 0.18 + Math.random() * 0.2, col: p.atk.charged ? (Math.random() < .5 ? '#8a4aff' : '#3a8dff') : (Math.random() < .5 ? '#ff2040' : '#8a0014'), s: 2 + (Math.random() * 2 | 0), g: 300 }); }
          if (Math.random() < (IS_MOBILE_RENDER ? 0.35 : 0.7)) G.fx.push({ x: w.t[0], y: w.t[1], vx: (Math.random() - .5) * 160 + p.face * 60, vy: -40 - Math.random() * 90, t: 0, life: 0.4, col: Math.random() < .5 ? '#d01030' : '#ff6a85', s: 3 + (Math.random() * 3 | 0), g: 800 });
        }
        lrig.solve(P);
      } else if (moved >= 1.5) { // smooth animation (no snaps): one trail sample per frame along the blade's real path, at any frame rate
        if (trailBrk) { trail.push({ b: shown.w.b, t: shown.w.t, age: dt, big: p.atk.charged, brk: true, ord: 0 }); trailOrd = FS; trailBrk = false; }
        trail.push({ b: cur.b, t: cur.t, age: 0, big: p.atk.charged, brk: false, ord: trailOrd }); trailOrd += FS;   // ord counts 60 Hz frames, so the fade-in takes the same time at every rate
        for (let q = per(IS_MOBILE_RENDER ? 1 : 2); q-- > 0;) { const an = Math.random() * 6.283, sp = 200 + Math.random() * 380; G.fx.push({ x: cur.t[0], y: cur.t[1], vx: Math.cos(an) * sp + p.face * 120, vy: Math.sin(an) * sp - 60, t: 0, life: 0.18 + Math.random() * 0.2, col: p.atk.charged ? (Math.random() < .5 ? '#8a4aff' : '#3a8dff') : (Math.random() < .5 ? '#ff2040' : '#8a0014'), s: 2 + (Math.random() * 2 | 0), g: 300 }); }
        if (per(IS_MOBILE_RENDER ? 0.35 : 0.7)) G.fx.push({ x: cur.t[0], y: cur.t[1], vx: (Math.random() - .5) * 160 + p.face * 60, vy: -40 - Math.random() * 90, t: 0, life: 0.4, col: Math.random() < .5 ? '#d01030' : '#ff6a85', s: 3 + (Math.random() * 3 | 0), g: 800 });
      } else if (moved < 6 && !trailBrk && trail.length && trail[trail.length - 1].age > 0.09) { trailBrk = true; trailOrd = 0; }
    }
    shown = { sw: curSw, arm: curArm, w: cur };
  } else { shown = null; trailBrk = true; trailOrd = 0; }
  lrig.step(dt, P, ext); weaponVfxStep(dt);
  for (const t of trail) t.age += dt; trail = trail.filter(t => t.age < TRAIL_LIFE);
}
function drawTrail() {
  if (trail.length < 2) return;
  const cx = G.camX, mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  // [from-fraction along blade, colour normal, colour charged, alpha, blend]
  const layers = IS_MOBILE_RENDER
    ? [[0.08, '#8a0518', '#1538a0', 0.82, 'source-over'], [0.45, '#e8102e', '#3a8dff', 0.95, 'source-over'], [0.78, '#ff5a70', '#9fd0ff', 0.9, 'source-over']]
    : [[0.05, '#5a0010', '#0a1a6a', 0.75, 'source-over'], [0.25, '#b0051c', '#1f4fd0', 0.9, 'source-over'], [0.5, '#e8102e', '#3a8dff', 0.95, 'source-over'], [0.78, '#ff5a70', '#9fd0ff', 0.9, 'source-over'], [0.4, '#7a1fd0', '#7a2fe0', 0.22, 'source-over']]; // wider: layers start much closer to the hilt
  ctx.save(); ctx.lineJoin = 'round';
  for (const L of layers) { ctx.globalCompositeOperation = L[4];
    for (let i = 1; i < trail.length; i++) {
      const a = trail[i - 1], b = trail[i]; if (b.brk) continue;
      const age = (a.age + b.age) / 2 / TRAIL_LIFE, ramp = 0.06 + 0.94 * Math.pow(Math.min(1, b.ord / RAMP), 1.5), al = Math.pow(1 - Math.min(1, age), 1.1) * L[3] * ramp;
      if (L[2] === '#7a2fe0' && !b.big) continue;
      const A0 = mix(a.b, a.t, L[0]), B0 = mix(b.b, b.t, L[0]);
      ctx.globalAlpha = al; ctx.fillStyle = b.big ? L[2] : L[1];
      ctx.beginPath(); ctx.moveTo(A0[0] - cx, A0[1]); ctx.lineTo(a.t[0] - cx, a.t[1]); ctx.lineTo(b.t[0] - cx, b.t[1]); ctx.lineTo(B0[0] - cx, B0[1]); ctx.closePath(); ctx.fill();
    } }
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 1; i < trail.length; i++) { const a = trail[i - 1], b = trail[i]; if (b.brk) continue;
    const al = (1 - Math.min(1, (a.age + b.age) / 2 / TRAIL_LIFE)) * (0.06 + 0.94 * Math.pow(Math.min(1, b.ord / RAMP), 1.5)); ctx.lineCap = 'round';
    ctx.globalAlpha = al * 0.9; ctx.strokeStyle = b.big ? '#d8f0ff' : '#ff3050'; ctx.lineWidth = b.big ? 5 : 3; ctx.beginPath(); ctx.moveTo(a.t[0] - cx, a.t[1]); ctx.lineTo(b.t[0] - cx, b.t[1]); ctx.stroke();
    if (!IS_MOBILE_RENDER) { ctx.globalAlpha = al * 0.3; ctx.strokeStyle = b.big ? '#6a3aff' : '#a00020'; ctx.lineWidth = b.big ? 12 : 7; ctx.beginPath(); ctx.moveTo(a.t[0] - cx, a.t[1]); ctx.lineTo(b.t[0] - cx, b.t[1]); ctx.stroke(); }
    ctx.globalAlpha = Math.min(1, al * 1.4); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = b.big ? 2.5 : 1.5; ctx.beginPath(); ctx.moveTo(a.t[0] - cx, a.t[1]); ctx.lineTo(b.t[0] - cx, b.t[1]); ctx.stroke(); } // crisp white razor edge
  ctx.restore();
}

const PIT_GRAD = ctx.createLinearGradient(0, GROUND_Y - 4, 0, 545); PIT_GRAD.addColorStop(0, '#120a10'); PIT_GRAD.addColorStop(1, '#000');
function drawTerrain(cx) {
  for (const t of PITS) { const x = t.x - cx; if (x > 980 || x + t.w < -20) continue;
    // landslide: the lips slump inward along sloped, jagged walls that narrow into a dark hollow
    const top = GROUND_Y - 4, bot = 545, sl = Math.min(40, t.w * 0.25), rnd = srand(Math.round(t.x)), d = [];
    for (let k = 0; k <= 8; k++) d.push([Math.pow(k / 8, 0.6) * sl + (k > 0 ? (rnd() - .5) * 8 : 0), top + (k / 8) * (bot - top)]); // [inset, y] per wall step
    const L = d.map(e => [x + e[0], e[1]]), R = d.map(e => [x + t.w - e[0], e[1]]);
    const hole = () => { ctx.beginPath(); ctx.moveTo(x, top - 2); for (const q of L) ctx.lineTo(q[0], q[1]); for (let k = R.length - 1; k >= 0; k--) ctx.lineTo(R[k][0], R[k][1]); ctx.lineTo(x + t.w, top - 2); ctx.closePath(); };
    ctx.fillStyle = PIT_GRAD; hole(); ctx.fill();
    for (const W of [L, R]) { const sd = W === L ? 1 : -1; // earthy slope surface hugging each wall
      ctx.fillStyle = '#3b2a1f'; ctx.beginPath(); ctx.moveTo(W[0][0] - sd * 6, top - 2); for (const q of W) ctx.lineTo(q[0], q[1]); for (let k = W.length - 1; k >= 0; k--) ctx.lineTo(W[k][0] + sd * (14 + (k % 2) * 6) * (1 - k / 10), W[k][1]); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#6a4c34'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(W[0][0], top - 2); for (const q of W) ctx.lineTo(q[0], q[1]); ctx.stroke(); // lit crumbling edge
      ctx.fillStyle = '#25402c'; for (let i = 0; i < 3; i++) ctx.fillRect(W[0][0] - sd * (8 + i * 8) - (sd > 0 ? 0 : 5), top - 4, 5, 4); // grass tufts on the lip
      for (let i = 1; i <= 5; i++) { const q = W[i]; ctx.fillStyle = i % 2 ? '#5a4330' : '#2e2118'; ctx.beginPath(); ctx.ellipse(q[0] + sd * (6 + rnd() * 8), q[1] - 3, 4 + rnd() * 5, 3 + rnd() * 3, rnd(), 0, 7); ctx.fill(); } } // loose clods
    // fireflies drifting and blinking around the pit
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 14; i++) { const s = i * 7.31 + t.x, tt = G.t * (0.4 + (i % 4) * 0.12) + s,
      fx = x + t.w / 2 + Math.sin(tt) * (t.w / 2 + 50) * (0.5 + (i % 3) * 0.25), fy = GROUND_Y - 30 - ((i * 37) % 90) + Math.sin(tt * 1.7 + i) * 18, bl = 0.5 + 0.5 * Math.sin(G.t * 3 + i * 2.1);
      const gr = ctx.createRadialGradient(fx, fy, 0, fx, fy, 14); gr.addColorStop(0, 'rgba(210,255,120,' + (0.9 * bl) + ')'); gr.addColorStop(1, 'rgba(160,255,80,0)');
      ctx.fillStyle = gr; ctx.fillRect(fx - 14, fy - 14, 28, 28); ctx.fillStyle = 'rgba(255,255,200,' + bl + ')'; ctx.fillRect(fx - 1, fy - 1, 3, 3); }
    ctx.restore(); }
  for (const b of BLOCKS) { const x = b.x - cx; if (x > 980 || x + b.w < -20) continue; const top = GROUND_Y - b.h;
    // built from the same ground tile as the floor: grassy top strip, then the soil body repeated downward
    ctx.save(); ctx.beginPath(); ctx.rect(x, top - 6, b.w, b.h + 16); ctx.clip();
    const T = BG.ground, x0 = Math.floor(b.x / TILE) * TILE - cx;
    for (let tx = x0; tx < x + b.w; tx += TILE) {
      ctx.drawImage(T, tx, top, TILE, 70); // top 70px incl. grass strip
      for (let yy = top + 70; yy < GROUND_Y + 10; yy += 64) ctx.drawImage(T, 0, 8, TILE, 62, tx, yy, TILE, 62); // body, skipping the grass strip
    }
    ctx.restore();
    ctx.fillStyle = '#25402c'; ctx.fillRect(x, top - 2, b.w, 3); // grass lip along the top edge
    ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fillRect(x, top + 6, 3, b.h); ctx.fillRect(x + b.w - 5, top + 6, 5, b.h); } // side shading
  for (const s of SPIKES) { const x = s.x - cx; if (x > 980 || x + s.w < -20) continue; const n = Math.max(2, Math.round(s.w / 22)), sw = s.w / n;
    ctx.fillStyle = '#1a1210'; ctx.fillRect(x, GROUND_Y - 3, s.w, 8); // dug-in base plank
    ctx.fillStyle = '#3a2616'; ctx.fillRect(x, GROUND_Y - 6, s.w, 4); ctx.fillStyle = '#5a3a20'; ctx.fillRect(x, GROUND_Y - 6, s.w, 1);
    for (let i = 0; i < n; i++) { const sx = x + i * sw, cxm = sx + sw / 2, h = 40 + ((i * 7 + s.x) % 3) * 6, lean = (((i + s.x / 10) % 3) - 1) * 3, tipx = cxm + lean; // sharpened wooden stakes, slightly uneven
      ctx.fillStyle = '#5a3a20'; ctx.beginPath(); ctx.moveTo(sx + 3, GROUND_Y - 4); ctx.lineTo(tipx, GROUND_Y - h); ctx.lineTo(sx + sw - 3, GROUND_Y - 4); ctx.fill();   // stake body
      ctx.fillStyle = '#7a5230'; ctx.beginPath(); ctx.moveTo(sx + 3, GROUND_Y - 4); ctx.lineTo(tipx, GROUND_Y - h); ctx.lineTo(cxm - 1, GROUND_Y - 4); ctx.fill();         // lit side
      ctx.fillStyle = '#2e1c0e'; ctx.fillRect(Math.round(cxm + 2), GROUND_Y - 26, 1, 20); ctx.fillRect(Math.round(cxm - 3), GROUND_Y - 18, 1, 12);                          // wood grain
      ctx.fillStyle = '#d8c8a0'; ctx.beginPath(); ctx.moveTo(tipx, GROUND_Y - h); ctx.lineTo(tipx - 3, GROUND_Y - h + 9); ctx.lineTo(tipx + 3, GROUND_Y - h + 9); ctx.fill(); // bare sharp tip
      ctx.fillStyle = '#8a0818'; ctx.beginPath(); ctx.moveTo(tipx, GROUND_Y - h + 1); ctx.lineTo(tipx - 4, GROUND_Y - h + 14); ctx.lineTo(tipx + 4, GROUND_Y - h + 14); ctx.fill(); // blood soaked tip
      ctx.fillStyle = '#c0102a'; ctx.fillRect(Math.round(tipx - 1), GROUND_Y - h + 12, 2, 8 + (i * 5 % 9)); ctx.fillRect(Math.round(cxm - 4), GROUND_Y - h + 18, 2, 6); // dripping streaks
      ctx.fillStyle = '#ff3050'; ctx.fillRect(Math.round(tipx - 1), GROUND_Y - h + 3, 1, 4); }                                                                                    // wet highlight
    ctx.fillStyle = '#6a0a14'; for (let i = 0; i < s.w; i += 14) ctx.fillRect(Math.round(x + i + (i * 3 % 7)), GROUND_Y - 1, 6, 2); } // blood pooled at the base
}
const VIGNETTE = mk(480, 270, g => { const v = g.createRadialGradient(240, 135, 120, 240, 135, 320); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.6)'); g.fillStyle = v; g.fillRect(0, 0, 480, 270); });   // smooth, so half resolution is invisible
// ---- contact shadow: lands on whatever surface is under the feet (ground or the top of a raised block) and is cut off at the surface's edges, so it never hangs in the air
// or spreads over a pit. worldX = the creature's x, feet = height of its feet above the ground (0 on the ground), rx/ry = shadow radii, a = opacity. ----
function groundShadow(worldX, feet, rx, ry, a) {
  const cx = G.camX; let surf = 0, sL = -1e9, sR = 1e9;   // surface height under the feet, and its left / right edge
  for (const b of BLOCKS) if (worldX >= b.x - 2 && worldX <= b.x + b.w + 2 && feet >= b.h - 6) { if (b.h > surf) { surf = b.h; sL = b.x; sR = b.x + b.w; } }
  if (surf === 0) { for (const t of PITS) if (worldX > t.x + 8 && worldX < t.x + t.w - 8) return;   // over an open pit there is no floor to cast on
    for (const b of BLOCKS) { if (worldX > b.x - rx && worldX < b.x) sR = Math.min(sR, b.x); if (worldX < b.x + b.w + rx && worldX > b.x + b.w) sL = Math.max(sL, b.x + b.w); } }   // beside a block: keep it off the block's wall
  const h = Math.max(0, feet - surf), k = 1 / (1 + h / 160), sx = worldX - cx, sy = GROUND_Y + 8 - surf;   // higher above the surface = smaller and fainter
  ctx.save(); ctx.beginPath(); ctx.rect(sL - cx, sy - 40, sR - sL, 60); ctx.clip();
  ctx.fillStyle = 'rgba(0,0,0,' + (a * (0.35 + 0.65 * k)) + ')'; ctx.beginPath(); ctx.ellipse(sx, sy, rx * (0.55 + 0.45 * k), ry * (0.55 + 0.45 * k), 0, 0, 7); ctx.fill(); ctx.restore();
}
function drawWorld() {
  const p = G.p, cx = G.camX, sh = G.shake;
  ctx.save(); ctx.translate((Math.random() - .5) * sh, (Math.random() - .5) * sh);
  drawBackground(ctx, cx);
  drawTerrain(cx); drawSplats(cx);
  // start / arena markers
  if (cx < 400) { ctx.fillStyle = '#26202c'; ctx.fillRect(60 - cx, GROUND_Y - 90, 6, 90); txt('GO >>', 90 - cx, GROUND_Y - 100, '#8a7bd0', 22); }
  if (cx > 5800) { for (const x of [ARENA_L - 70, ARENA_R + 70]) { ctx.fillStyle = '#2a1018'; ctx.fillRect(x - cx - 5, GROUND_Y - 220, 10, 220); ctx.fillStyle = '#d3112c'; ctx.fillRect(x - cx - 9, GROUND_Y - 230, 18, 12); } }
  // traps (dirt mound hint + pocong)
  for (const tr of G.traps) {
    const x = tr.x - cx; if (x < -100 || x > 1060 || tr.st === 'gone') continue;
    if (tr.st === 'idle') { const d = EN.grabber.dirt[0]; blit(d, 40, EGY, x, GROUND_Y + 8, false, 2.4); continue; }
    const set = tr.st === 'hold' ? EN.grabber.hold : EN.grabber.rise, f = tr.st === 'hold' ? tr.f : Math.max(0, tr.f);
    blit(set[Math.min(set.length - 1, f)], 40, EGY, x, GROUND_Y + 8, false, 3.2);
  }
  // enemies
  drawGalahWorld(cx);
  for (const e of G.enemies) {
    if (e.galah || e.type === 'ghand') continue;
    const sx = e.x - cx, hy = e.hy || 0;
    if (!e.boss && (sx < -180 || sx > 1140)) continue;
    let spr, s = 3, ax, ay, y = GROUND_Y + 8;
    if (e.type === 'rkunti') { const m = e.mode || 'idle', set = (e.hit > 0 ? EN_HIT : EN).rkunti[m]; spr = set[Math.max(0, Math.min(set.length - 1, e.af || 0))]; s = 4.2; ax = 45; ay = EGY; y = GROUND_Y + 8 - (e.hy || 0); if (e.st === 'intro') ctx.globalAlpha = Math.min(1, e.stT / 1.2); }
    else if (NEWT[e.type]) { const m = newMode(e), set = (e.hit > 0 ? EN_HIT : EN)[e.type][m]; spr = set[Math.max(0, Math.min(set.length - 1, e.af || 0))]; const d = NEWT[e.type]; s = d.s; ax = d.ax; ay = d.ay; y = GROUND_Y + 8 - hy; }
    else if (e.boss) { const m = e.st === 'slam' ? 'slam' : e.st === 'spit' ? 'spit' : e.st === 'walk' ? 'walk' : 'idle'; const set = (e.hit > 0 ? EN_HIT : EN).boss[m];
      spr = set[Math.max(0, Math.min(set.length - 1, e.af || 0))]; s = 3.4; ax = 62; ay = 92; if (e.st === 'intro') ctx.globalAlpha = Math.min(1, e.stT / 1.2); }
    else { const kind = e.type, strike = e.st === 'strike' || (e.st === 'wind' && false); const m = strike ? 'atk' : 'walk'; const set = (e.hit > 0 ? EN_HIT : EN)[kind][m];
      spr = set[Math.max(0, Math.min(set.length - 1, e.af || 0))]; ax = kind === 'pocong' ? 40 : 45; ay = EGY; y = GROUND_Y + 8 - hy; }
    if (e.type === 'rkunti') drawRKuntiAura(e, sx, y, false);
    groundShadow(e.x, e.boss ? 0 : (e.feet || 0), e.boss ? 80 : 36, 7, 0.4);
    ctx.save(); if (e.pop > 0) ctx.translate(0, -Math.sin(Math.min(1, (0.5 - e.pop) / 0.5) * Math.PI) * 80); if (e.dead) { ctx.globalAlpha = Math.max(0, 1 - e.dead / (e.boss ? 2.5 : 0.5)); ctx.translate(0, -e.dead * (e.boss ? 10 : 50)); }
    if (e.st === 'wind') { ctx.translate((Math.random() - .5) * 5, 0); drawHalo(sx, y - (e.boss ? 150 : 100), e.boss ? 150 : 95, 0.8); }
    if (e.st === 'sumn') drawHalo(sx, y - (e.boss ? 150 : 100), e.boss ? 190 : 120, 1);
    blit(spr, ax, ay, sx, y, e.face < 0 ? false : true, s); ctx.restore(); ctx.globalAlpha = 1;
    if (e.type === 'rkunti') drawRKuntiAura(e, sx, y, true);
    if (!e.dead && !e.boss && e.st !== 'cling') { const bh = NEWT[e.type] ? NEWT[e.type].bh : 78 * 3; bar(sx - 34, y - bh + 10, 68, 6, e.hp / e.maxHp, '#c01030', '#300'); }
    if (e.st === 'wind' && !e.dead && !NEWT[e.type]) txt('!', sx, y - 78 * 3 - 6, '#ff2040', 30, 'center');
  }
  if (p.clingers) for (const t of p.clingers) { const set = EN.tuyul.cling, spr = set[(t.af || 0) % set.length]; blit(spr, 30, 52, p.x - cx + p.face * 6, py() - 40, p.face < 0, 3.2); }
  // Luna (skeletal rig -> sprite)
  const blink = p.inv > 0 && p.dash <= 0 && Math.floor(p.inv * 20) % 2 === 0 && !p.dead && p.hurtT <= 0;
  const img = renderLuna(lrig, false), fx0 = p.x - cx, fy0 = py() + 6;
  for (const f of G.fx) if (f.img) { ctx.globalAlpha = 0.35 * (1 - f.t / f.life); ctx.save(); ctx.translate(f.x - cx, f.y + 6); if (f.face < 0) ctx.scale(-1, 1); ctx.drawImage(img, -LOX * LS, -LGY * LS, LW * LS, LH * LS); ctx.restore(); ctx.globalAlpha = 1; }
  groundShadow(p.x, p.y, 36, 6, 0.4);
  ctx.save(); ctx.globalAlpha = p.dash > 0 ? 0.8 : blink ? 0.35 : 1; if (p.grab) ctx.translate((Math.random() - .5) * 4, 0);
  ctx.translate(fx0, fy0); if (p.face < 0) ctx.scale(-1, 1); const rot = lrig.P.rot || 0; if (rot) { ctx.translate(0, -14); ctx.rotate(rot * D2R); }
  ctx.drawImage(img, -LOX * LS, -LGY * LS, LW * LS, LH * LS); ctx.restore();
  if (p.swordHold >= CFG.swordChargeTime) { const r = 100 + Math.sin(G.t * 25) * 10; ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.65; ctx.drawImage(GLOW_BLUE, p.x - cx - r, py() - 90 - r, r * 2, r * 2); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
  if (p.atk && p.atk.charged) { const k = Math.sin(Math.min(1, p.atk.t / p.atk.def.dur) * Math.PI); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 0.35 * k; ctx.drawImage(GLOW_PURPLE, p.x - cx - 150, py() - 240, 300, 300); ctx.globalAlpha = 1; }
  drawTrail(); drawWeaponVfx();
  for (const s of G.slashes) drawSlashFx(s);
  // crescent slash waves (fade out over the last 0.6s of their 2.5s life)
  ctx.globalCompositeOperation = 'lighter';
  for (const c of G.cres) { const R = 70, al = Math.min(1, c.life / 0.6);
    ctx.save(); ctx.translate(c.x - cx, c.y); ctx.scale(c.d, 1);
    for (const L of [[1.25, 'rgba(40,110,255,.35)'], [1, 'rgba(110,190,255,.7)'], [0.6, 'rgba(235,248,255,.95)']]) {
      const k = L[0]; ctx.globalAlpha = al; ctx.fillStyle = L[1]; ctx.beginPath(); ctx.arc(0, 0, R * k, -1.2, 1.2); ctx.quadraticCurveTo(R * 0.45 * k, 0, R * k * Math.cos(1.2), -R * k * Math.sin(1.2)); ctx.fill(); }
    ctx.restore(); }
  ctx.globalCompositeOperation = 'source-over';
  for (const sp of G.spears) { ctx.save(); ctx.translate(sp.x - cx, sp.y); ctx.scale(sp.d, 1); drawGaleFlame(sp.t);
    ctx.drawImage(GLOW_BLUE, -20, -60, 120, 120);
    ctx.fillStyle = '#5a3320'; ctx.fillRect(-70, -2.5, 100, 5); ctx.fillStyle = '#8a5a38'; ctx.fillRect(-70, -2.5, 100, 1.5);
    ctx.fillStyle = '#d4a017'; ctx.fillRect(24, -5, 5, 10); ctx.fillStyle = '#e4eaf4'; ctx.beginPath(); ctx.moveTo(28, -10); ctx.lineTo(74, 0); ctx.lineTo(28, 10); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.fillRect(30, -1, 38, 2); ctx.restore(); }
  ctx.globalAlpha = 1;
  // bullets
  for (const b of G.bullets) { const r = [14, 26, 42][b.stage], x = b.x - cx, d = Math.sign(b.vx);
    if (b.stage === 1) { // red flame: a teardrop of fire that flickers, with a hot white core, licking tongues and a glittering halo
      ctx.save(); ctx.translate(x, b.y); ctx.scale(d, 1);
      const fl = 1 + Math.sin(b.t * 38) * 0.1 + Math.sin(b.t * 23 + 1) * 0.07;
      ctx.globalCompositeOperation = 'lighter';
      ctx.drawImage(GLOW_FIRE, 14 - 58 * fl, -58 * fl, 116 * fl, 116 * fl);
      const flameLayers = IS_MOBILE_RENDER
        ? [[88, 20, 'rgba(235,50,30,.85)'], [48, 9, 'rgba(255,220,120,.98)']]
        : [[92, 21, 'rgba(210,20,30,.8)'], [72, 15, 'rgba(255,80,30,.88)'], [52, 10, 'rgba(255,170,50,.95)'], [34, 5.5, 'rgba(255,245,200,1)']];
      for (const [len, wd, col] of flameLayers) { // nested flame layers, hottest inside
        ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(34, 0);
        for (let i = 0; i <= 8; i++) { const k = i / 8, X = 34 - k * len * fl, Y = -wd * Math.sin(Math.PI * Math.pow(k, 0.65)) * (1 + 0.16 * Math.sin(b.t * 34 + i * 1.9 + len)); ctx.lineTo(X, Y); }
        for (let i = 8; i >= 0; i--) { const k = i / 8, X = 34 - k * len * fl, Y = wd * Math.sin(Math.PI * Math.pow(k, 0.65)) * (1 + 0.16 * Math.sin(b.t * 31 + i * 2.3 + len)); ctx.lineTo(X, Y); }
        ctx.closePath(); ctx.fill(); }
      for (let i = 0; i < (IS_MOBILE_RENDER ? 2 : 3); i++) { const k = (b.t * 2.6 + i / 3) % 1, ty = Math.sin(b.t * 14 + i * 2.1) * 14; ctx.fillStyle = 'rgba(255,' + (80 + i * 40) + ',40,' + (1 - k) * 0.7 + ')'; ctx.beginPath(); ctx.moveTo(-30 - k * 50, ty - 3); ctx.lineTo(-90 - k * 50, ty * 1.6 - 14 * k); ctx.lineTo(-30 - k * 50, ty + 3); ctx.closePath(); ctx.fill(); } // tongues of flame trailing behind
      ctx.restore(); continue; }
    if (b.stage === 2) { // twisting fireball
      ctx.save(); ctx.translate(x, b.y); ctx.scale(d * 1.7, 1.7);
      const pts = IS_MOBILE_RENDER ? 5 : 9;
      for (let s = 0; s < 3; s++) { const ph = b.t * 14 + s * 2.094; // 3 spiralling energy strands wrapped around the body (render-only twist)
        for (let i = 0; i < pts; i++) { const k = i / pts, px = 30 - k * 95, a = ph - k * 7, py2 = Math.sin(a) * (14 + k * 6), dep = Math.cos(a);
          ctx.fillStyle = (s === 1 ? 'rgba(170,90,255,' : 'rgba(120,200,255,') + (1 - k) * (0.55 + dep * 0.3) + ')'; ctx.beginPath(); ctx.arc(px, py2, (1 - k) * (3.5 + dep * 1.5) + 1, 0, 7); ctx.fill(); } }
      ctx.drawImage(GLOW_CYAN, -60, -60, 120, 120);
      // sharp oval body: pointed at both ends
      ctx.fillStyle = 'rgba(40,130,255,.9)'; ctx.beginPath(); ctx.moveTo(-48, 0); ctx.quadraticCurveTo(-8, -22, 52, 0); ctx.quadraticCurveTo(-8, 22, -48, 0); ctx.fill();
      ctx.fillStyle = 'rgba(200,240,255,1)'; ctx.beginPath(); ctx.moveTo(-26, 0); ctx.quadraticCurveTo(0, -10, 38, 0); ctx.quadraticCurveTo(0, 10, -26, 0); ctx.fill();
      ctx.restore(); continue; }
    ctx.drawImage(GLOW_FIRE, x - r * 2.2, b.y - r * 2.2, r * 4.4, r * 4.4); ctx.fillStyle = 'rgba(255,40,80,.5)'; ctx.fillRect(d > 0 ? x - r * 5 : x, b.y - r * 0.5, r * 5, r); }
  for (const b of G.eproj) { const x = b.x - cx;
    if (b.ground) { ctx.fillStyle = 'rgba(255,40,70,.55)'; ctx.fillRect(x - 30, GROUND_Y - 60, 60, 60); }
    else if (b.magic) ctx.drawImage(GLOW_E_MAGIC, x - 34, b.y - 34, 68, 68);
    else if (b.blood) ctx.drawImage(GLOW_E_BLOOD, x - 22, b.y - 22, 44, 44);
    else ctx.drawImage(GLOW_E_RED, x - 40, b.y - 40, 80, 80); }
  ctx.globalCompositeOperation = 'source-over';
  for (const f of G.fx) { if (f.img) continue; const fx = f.x - cx; if (fx < -20 || fx > 980) continue; const k = f.t / f.life, s = Math.max(1, Math.round(f.s * (1 - k * 0.6))), q = 0.5; // crisp half-pixel-grid squares that shrink as they fade
    ctx.globalAlpha = k > 0.7 ? 1 - (k - 0.7) / 0.3 : 1; ctx.fillStyle = f.col; ctx.fillRect(Math.round(fx / q) * q, Math.round(f.y / q) * q, s, s); } ctx.globalAlpha = 1;
  for (const r of G.rings) { const k = r.t / r.life; ctx.globalAlpha = 1 - k; ctx.strokeStyle = r.col; ctx.lineWidth = 4 * (1 - k) + 1; ctx.beginPath(); ctx.ellipse(r.x - cx, r.y, r.r + k * 70, (r.r + k * 70) * 0.8, 0, 0, 7); ctx.stroke(); } ctx.globalAlpha = 1;
  for (const t of G.texts) txt(t.s, t.x - cx, t.y - t.t * 55, t.col, t.big ? 32 : 22, 'center');
  drawForeground(ctx, cx);
  ctx.restore();
  ctx.drawImage(VIGNETTE, 0, 0, 960, 540);
  if (p.hurtT > 0) { ctx.fillStyle = 'rgba(200,0,30,' + p.hurtT * 0.5 + ')'; ctx.fillRect(0, 0, 960, 540); }
  if (G.flash > 0) { ctx.fillStyle = 'rgba(255,240,230,' + Math.min(0.5, G.flash) + ')'; ctx.fillRect(0, 0, 960, 540); }
  if (state === 'play' && G.bossOn && G.boss && G.boss.st === 'intro') { txt(BOSS_NAMES[bossKey(G.boss)], 480, 200, '#ff3a58', 54, 'center'); }
  if (G.rush && G.rush.phase === 'waves' && state === 'play') txt('SURVIVE  ' + Math.max(0, Math.ceil(RUSH_TIME - G.rush.t)) + 's', 480, 90, '#ff6a85', 30, 'center');
  drawHUD();
}
function drawCongrats() { // shown after the Red Kuntilanak falls at the end of the stage 3 boss rush
  const k = Math.min(1, G.over / 1.2), pulse = 0.5 + 0.5 * Math.sin(G.over * 4); ctx.fillStyle = 'rgba(0,0,0,' + 0.7 * k + ')'; ctx.fillRect(0, 0, 960, 540);
  ctx.save(); ctx.globalAlpha = k; if (!IS_MOBILE_RENDER) { ctx.shadowColor = '#ffd04a'; ctx.shadowBlur = 24 + 16 * pulse; } txt('Congratulation!', 480, 235, '#ffd04a', 84, 'center'); ctx.restore();
  ctx.save(); ctx.globalAlpha = Math.max(0, Math.min(1, (G.over - 0.6) / 0.8)); txt('You are the "Best Player" of this Game!', 480, 300, '#ffffff', 30, 'center'); ctx.restore();
  if (G.over > 1.5) txt('Press Enter / Space or click to continue', 480, 360, 'rgba(207,214,232,' + (0.5 + 0.4 * pulse) + ')', 18, 'center');
  document.getElementById('btn').style.display = 'none'; }
function endScreen(title, col, sub) {
  ctx.fillStyle = 'rgba(0,0,0,.65)'; ctx.fillRect(0, 0, 960, 540);
  txt(title, 480, 230, col, 56, 'center'); txt(sub, 480, 280, '#fff', 22, 'center');
  if (G.over > 1.2) txt(META.pe && state === 'over' ? 'R / Enter: try again     T / Esc: back to title' : 'Press R / Enter or click the button', 480, 320, '#cfd6e8', 18, 'center');
  if (canCallLuna()) { const c = CALL_BOX; ctx.fillStyle = '#35405a'; ctx.fillRect(c.x, c.y, c.w, c.h); ctx.strokeStyle = '#b8c4e8'; ctx.lineWidth = 3; ctx.strokeRect(c.x, c.y, c.w, c.h); txt('CALL LUNA BACK  [L]  (-10 affection)', 480, c.y + 29, '#fff', 16, 'center'); }
  const b = document.getElementById('btn'); b.style.display = G.over > 1.2 ? 'block' : 'none'; b.style.right = '385px'; b.style.bottom = '130px';
}

function goldFrame(x, y, w, h) {
  const g = ctx.createLinearGradient(x, y, x + w, y + h); g.addColorStop(0, '#fff0a0'); g.addColorStop(.5, '#d4a017'); g.addColorStop(1, '#8a5e08');
  ctx.strokeStyle = g; ctx.lineWidth = 6; ctx.strokeRect(x, y, w, h);
  ctx.strokeStyle = '#ffe58a'; ctx.lineWidth = 1.5; ctx.strokeRect(x + 7, y + 7, w - 14, h - 14);
  ctx.fillStyle = '#ffd04a'; for (const [cx, cy] of [[x, y], [x + w, y], [x, y + h], [x + w, y + h]]) { ctx.save(); ctx.translate(cx, cy); ctx.rotate(Math.PI / 4); ctx.fillRect(-7, -7, 14, 14); ctx.restore(); }
}
// ---- upgrade menu tooltip: hover a node to see what it changes (current value -> value after this node), its status and its price ----
function upgTip(name, i) { // i = node index 0..4 (the node gives level i+1); returns the effect lines
  const pc = n => Math.round(n * 100) + '%', L = [];
  if (name === 'Scythe' || name === 'Spear') {
    const sc = name === 'Scythe', key = sc ? 'W' : 'S';
    if (i === 0) L.push('Unlocks the ' + name.toLowerCase() + ' (hold ' + key + ' + J)', 'HP cost per swing: ' + WPN_COST[1]); else L.push('HP cost per swing: ' + WPN_COST[i] + ' -> ' + WPN_COST[i + 1] + (i === 4 ? ' (free)' : ''));
    L.push('Combo damage: ' + (sc ? SC_DMG : SP_DMG).join(' / '));
    if (i === 4) L.push(sc ? 'Unlocks charged slash (hold J)' : 'Unlocks charged throw (hold J)', (sc ? 'Charged damage: ' + SC_CHARGE_DMG : 'Throw damage: ' + SP_THROW_DMG + ', pierces'), 'No minimum HP needed'); else L.push('Needs ' + WPN_MIN_HP + '+ HP to swing');
  } else if (name === 'Health') L.push('Max HP: ' + (CFG.playerHp + HP_ADD[i]) + ' -> ' + (CFG.playerHp + HP_ADD[i + 1]), 'Heals 20 HP when bought');
  else if (name === 'Damage') L.push('Bonus damage: +' + DMG_ADD[i] + ' -> +' + DMG_ADD[i + 1], 'Added to every hit (all weapons)');
  else L.push('Crit chance: ' + pc(CRIT[i]) + ' -> ' + pc(CRIT[i + 1]) + '  (x2 dmg)', 'Heal per melee hit: +' + SK_HEAL[i] + ' -> +' + SK_HEAL[i + 1], 'Attack speed: +' + pc(ASPD[i]) + ' -> +' + pc(ASPD[i + 1]));
  return L;
}
function drawUpgradeTip() {
  if (MOUSE.x < 0) return; let hit = null;
  UPG.forEach((name, r) => { for (let i = 0; i < UPG_NODES; i++) { const q = upgNodePos(r, i); if (Math.hypot(MOUSE.x - q.x, MOUSE.y - q.y) < 20) hit = { name, i, q }; } });
  cv.style.cursor = hit && hit.i === G.upg[hit.name] && G.upgSouls >= upgCost(hit.name, hit.i) ? 'pointer' : '';
  if (!hit) return; const { name, i, q } = hit, cur = G.upg[name], owned = i < cur, next = i === cur, cost = upgCost(name, i), can = G.upgSouls >= cost;
  const lines = upgTip(name, i), w = 300, h = 58 + lines.length * 19 + (owned ? 0 : 22), x = Math.max(16, Math.min(944 - w, q.x - w / 2)), y = q.y + 28 + h < 520 ? q.y + 28 : q.y - 28 - h;
  ctx.save(); ctx.fillStyle = 'rgba(10,0,4,.95)'; ctx.fillRect(x, y, w, h); ctx.strokeStyle = owned ? '#ff6a85' : next ? '#ffd04a' : '#6a3a44'; ctx.lineWidth = 2; ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
  txt(name.toUpperCase() + '  node ' + (i + 1) + '/' + UPG_NODES, x + 12, y + 24, '#ffe58a', 15);
  txt(owned ? 'OWNED' : next ? 'NEXT UPGRADE' : 'LOCKED', x + w - 12, y + 24, owned ? '#ff8a9a' : next ? '#7dffa0' : '#9a8a90', 12, 'right');
  ctx.fillStyle = '#7a1a28'; ctx.fillRect(x + 12, y + 32, w - 24, 1);
  lines.forEach((l, k) => txt(l, x + 12, y + 54 + k * 19, '#fff', 13));
  if (!owned) txt(next ? 'Cost: ' + cost + ' souls' + (can ? '  - click to buy' : '  (not enough souls)') : 'Cost: ' + cost + ' souls  (buy earlier nodes first)', x + 12, y + h - 10, next ? (can ? '#7dffa0' : '#ff8a8a') : '#9a8a90', 12);
  ctx.restore();
}
function drawUpgrade() {
  document.getElementById('btn').style.display = 'none';
  const bg = ctx.createRadialGradient(480, 270, 60, 480, 270, 620); bg.addColorStop(0, '#5a0a14'); bg.addColorStop(1, '#1f0307');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 960, 540);
  goldFrame(10, 10, 940, 520);
  // Luna illustration (left), cropped from the title art
  if (titleImg.complete && titleImg.naturalWidth) {
    // source crop keeps the panel's 260:480 ratio exactly (no stretching): 422x779 from the 1024px art, centred on Luna, below the logo text, down to her feet
    ctx.save(); ctx.beginPath(); ctx.rect(30, 30, 260, 480); ctx.clip();
    drawLiveArt({ x: 309, y: 245, w: 422, h: 779 }, { x: 30, y: 30, w: 260, h: 480 });
    const fade = ctx.createLinearGradient(0, 440, 0, 510); fade.addColorStop(0, 'rgba(31,3,7,0)'); fade.addColorStop(1, 'rgba(31,3,7,.92)'); ctx.fillStyle = fade; ctx.fillRect(30, 440, 260, 70);
    const vig = ctx.createRadialGradient(160, 270, 150, 160, 270, 330); vig.addColorStop(0, 'rgba(0,0,0,0)'); vig.addColorStop(1, 'rgba(0,0,0,.45)'); ctx.fillStyle = vig; ctx.fillRect(30, 30, 260, 480);
    ctx.restore(); goldFrame(30, 30, 260, 480);
  }
  txt('LUNA', 160, 497, '#ffe58a', 24, 'center');
  // menu box: left half = report, right half = upgrade nodes
  const bx = 310, by = 30, bw = 620, bh = 480, mid = bx + bw / 2;
  ctx.fillStyle = 'rgba(10,0,3,.6)'; ctx.fillRect(bx, by, bw, bh); goldFrame(bx, by, bw, bh);
  ctx.strokeStyle = '#d4a017'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(mid, by + 20); ctx.lineTo(mid, by + bh - 20); ctx.stroke();
  const p = G.p, st = G.st, gold = '#ffe58a';
  txt('BATTLE REPORT', bx + bw / 4, 78, gold, 28, 'center');
  const rows = [['STATUS', ''], ['Health', Math.ceil(p.hp) + ' / ' + maxHp()], ['Damage received', st.dmg], ['ATTACKS USED', ''], ['Sword slashes', st.slash], ['Charged slashes', st.charged], ['Bullets shot', st.bullets], ['SOULS', ''], ['Souls (total)', G.upgSouls]];
  let y = 120;
  for (const [k, v] of rows) {
    if (v === '') { y += 8; txt(k, bx + 28, y, '#ff8a9a', 18); ctx.fillStyle = '#7a1a28'; ctx.fillRect(bx + 28, y + 6, bw / 2 - 56, 2); y += 30; }
    else { txt(k, bx + 36, y, '#e8d8dc', 17); txt(String(v), mid - 28, y, '#fff', 17, 'right'); y += 30; }
  }
  const hw = bw / 2 - 56, hf = Math.max(0, p.hp / maxHp());
  ctx.fillStyle = '#2a0a10'; ctx.fillRect(bx + 28, y + 6, hw, 12); ctx.fillStyle = '#d3112c'; ctx.fillRect(bx + 28, y + 6, hw * hf, 12); ctx.strokeStyle = gold; ctx.lineWidth = 1.5; ctx.strokeRect(bx + 28, y + 6, hw, 12);
  txt('UPGRADES', mid + bw / 4, 78, gold, 28, 'center'); txt('Souls: ' + G.upgSouls, mid + bw / 4, 106, '#cfd6e8', 16, 'center');
  const EFFECT = {
    Scythe: i => 'Scythe  ' + ['', '-25 HP', '-20 HP', '-15 HP', '-5 HP', 'CHARGE + FREE'][i + 1],
    Spear: i => 'Spear  ' + ['', '-25 HP', '-20 HP', '-15 HP', '-5 HP', 'THROW + FREE'][i + 1],
    Health: i => 'Health  +' + HP_ADD[i + 1] + ' HP',
    Damage: i => 'Damage  +' + DMG_ADD[i + 1],
    Skills: i => 'Skills ' + Math.round(CRIT[i + 1] * 100) + '%cr +' + SK_HEAL[i + 1] + 'hp +' + Math.round(ASPD[i + 1] * 100) + '%as' };
  let hover = null;
  UPG.forEach((name, r) => {
    const q0 = upgNodePos(r, 0); const cur = G.upg[name];
    txt(cur >= UPG_NODES ? name + '  MAX' : EFFECT[name](cur), mid + 24, q0.y - 24, cur >= UPG_NODES ? '#ffd04a' : '#fff', cur >= UPG_NODES ? 17 : 12);
    if (cur < UPG_NODES) txt(upgCost(name, cur) + ' souls', mid + bw / 2 - 20, q0.y - 24, G.upgSouls >= upgCost(name, cur) ? '#7dffa0' : '#ff8a8a', 12, 'right');
    for (let i = 0; i < UPG_NODES; i++) {
      const q = upgNodePos(r, i), on = i < G.upg[name], next = i === G.upg[name] && G.upgSouls >= upgCost(name, i);
      if (i) { ctx.strokeStyle = on ? '#ff3a58' : '#4a2a32'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(q.x - 55 + 15, q.y); ctx.lineTo(q.x - 15, q.y); ctx.stroke(); }
      ctx.beginPath(); ctx.arc(q.x, q.y, 15, 0, 7); ctx.fillStyle = on ? '#d3112c' : '#1a0c10'; ctx.fill();
      ctx.lineWidth = 3; ctx.strokeStyle = on ? '#ffd0d8' : next ? '#ffd04a' : '#6a3a44'; ctx.stroke();
    }
  });
  txt('click the next node to upgrade', mid + bw / 4, 432, '#cfd6e8', 13, 'center');
  { const t = UPG_TITLE; ctx.fillStyle = '#2a0a10'; ctx.fillRect(t.x, t.y, t.w, t.h); ctx.strokeStyle = '#ffd04a'; ctx.lineWidth = 3; ctx.strokeRect(t.x, t.y, t.w, t.h); txt('BACK TO', t.x + t.w / 2, t.y + 22, '#fff', 14, 'center'); txt('TITLE', t.x + t.w / 2, t.y + 40, '#fff', 14, 'center'); }
  const n = UPG_NEXT; ctx.fillStyle = '#8a0f24'; ctx.fillRect(n.x, n.y, n.w, n.h); ctx.strokeStyle = '#ffd04a'; ctx.lineWidth = 3; ctx.strokeRect(n.x, n.y, n.w, n.h);
  txt('TO LUNA >', n.x + n.w / 2, n.y + 34, '#fff', 20, 'center');
  // REPEAT / ENDLESS are hidden when opened from the apartment (Endless lives under Fight mobs there)
  if (!IA.visit) for (const [b, l, c] of [[UPG_REPEAT, 'REPEAT', '#4a3406'], [UPG_ENDLESS, 'ENDLESS', '#1a2030']]) { ctx.fillStyle = c; ctx.fillRect(b.x, b.y, b.w, b.h); ctx.strokeStyle = '#ffd04a'; ctx.lineWidth = 3; ctx.strokeRect(b.x, b.y, b.w, b.h); txt(l, b.x + b.w / 2, b.y + 33, '#fff', 20, 'center'); }
  drawUpgradeTip();
  txt('Stage ' + curStage + ' reward: +' + (G.lastReward || 0) + ' souls  |  repeat / endless: summoned +2, summoner +5, others +' + KILL_SOULS[curStage], 480, 522, '#cfd6e8', 12, 'center');
}

// ---- FPS counter: press F3 to show / hide (remembered). Shows frames per second and the average + worst frame time over the last second. ----
const FPSC = { on: false, n: 0, t0: 0, fps: 0, avg: 0, worst: 0, sum: 0, prev: 0 };
try { FPSC.on = localStorage.getItem('lunaInMalaios.fps') === '1'; } catch (e) {}
addEventListener('keydown', e => { if (e.key === 'F3') { FPSC.on = !FPSC.on; try { localStorage.setItem('lunaInMalaios.fps', FPSC.on ? '1' : '0'); } catch (err) {} e.preventDefault(); } });
function fpsTick(now) {
  if (FPSC.prev) { const d = now - FPSC.prev; FPSC.sum += d; FPSC.worst = Math.max(FPSC.worst, d); }
  FPSC.prev = now; FPSC.n++; FPSC.d = (FPSC.d || 0) + 1;
  if (!FPSC.t0) { FPSC.t0 = now; FPSC.n = 0; FPSC.d = 0; FPSC.sum = 0; FPSC.worst = 0; return; }   // the first frame only starts the clock
  if (now - FPSC.t0 >= 1000) { FPSC.fps = FPSC.n * 1000 / (now - FPSC.t0); FPSC.avg = (now - FPSC.t0) / FPSC.n; FPSC.shown = FPSC.worst; FPSC.n = 0; FPSC.d = 0; FPSC.sum = 0; FPSC.worst = 0; FPSC.t0 = now; }
}
function drawFps() {
  if (!FPSC.on) return; ctx.save(); ctx.setTransform(HI, 0, 0, HI, 0, 0);
  const f = Math.round(FPSC.fps), col = f >= 110 ? '#7dffa0' : f >= 55 ? '#ffe58a' : '#ff8a8a', w = 150, x = 960 - w - 52, y = 10;   // sits left of the fullscreen button
  ctx.fillStyle = 'rgba(8,0,4,.78)'; ctx.fillRect(x, y, w, 40); ctx.strokeStyle = 'rgba(212,160,23,.7)'; ctx.lineWidth = 1; ctx.strokeRect(x + .5, y + .5, w - 1, 39);
  txt(f + ' FPS', x + 10, y + 19, col, 17); txt(FPSC.avg.toFixed(1) + ' ms  max ' + (FPSC.shown || 0).toFixed(0), x + 10, y + 34, '#cfd6e8', 11);
  ctx.restore();
}
let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame); // schedule the next frame FIRST so one bad frame can never kill the loop
  try { fpsTick(now); frameBody(now); drawFps(); } catch (e) { if (!frame.warned) { frame.warned = true; console.error('frame error:', e); } }
}
function frameBody(now) {
  const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now;   // clamp: a long tab-out never causes one giant step
  ctx.setTransform(HI, 0, 0, HI, 0, 0); ctx.imageSmoothingEnabled = false;
  if (typeof audioScene === 'function') audioScene();
  document.getElementById('btn2').style.display = state === 'title' && hasSave() ? 'block' : 'none';
  document.getElementById('btn4').style.display = state === 'title' ? 'block' : 'none';
  if (typeof termSync === 'function') termSync(state === 'title');   // reset terminal (D button): title screen only
  if (typeof mobileSync === 'function') mobileSync();                // mobile D-pad & controls: stage/battle only
  { const b5 = document.getElementById('btn5'); b5.style.display = state === 'title' && endlessUnlocked() ? 'block' : 'none'; b5.style.bottom = hasSave() ? '320px' : '250px'; }   // Endless Battle: unlocked by the "Luna stays" ending
  document.getElementById('btn3').style.display = state === 'title' ? 'block' : 'none'; if (state !== 'title' && !(PAUSE.on && state === 'play')) document.getElementById('set').style.display = 'none'; // Settings stays open while paused
  if (state === 'title') document.getElementById('btn').style.bottom = hasSave() ? '250px' : '180px'; else document.getElementById('btn').style.bottom = '110px';
  if (state === 'title') drawTitle();
  else if (state === 'story') { if (S) drawStory(dt); }
  else if (state === 'interact') drawInteract(dt);
  else if (state === 'ending') drawEnding(dt);
  else if (state === 'gallery') drawGallery(dt);
  else {
    const paused = PAUSE.on && state === 'play'; if (PAUSE.on && state !== 'play') PAUSE.on = false;
    if (paused) { /* frozen: no update, no animation step */ }
    else { if (state === 'over' || state === 'win' || state === 'upgrade') { G.over += dt; update(dt * 0.4); } else update(dt); lunaStep(dt); }
    drawWorld();
    if (state === 'play' && !paused) drawTutorial(dt);
    if (paused) drawPause();
    if (state === 'upgrade') drawUpgrade();
    if (state === 'over') endScreen('LUNA HAS FALLEN', '#ff3a58', G.spar ? 'Sparring lost' : 'Souls: ' + G.upgSouls);
    if (state === 'win' && G.winCongrats) drawCongrats();
    else if (state === 'win') endScreen('THE FOREST IS FREE', '#7dffa0', 'Souls: ' + G.upgSouls);
  }
  resetInput();
}
if (document.readyState === 'complete') requestAnimationFrame(frame); else addEventListener('load', () => requestAnimationFrame(frame)); // start only once every script (audio.js loads last) is in

// ---- red kuntilanak aura (drawn live around the sprite): a pulsing crimson glow, a blood-mist pool on the ground, rising embers, and drops of blood orbiting her ----
const frac = v => v - Math.floor(v);
// ---- cheap glow: the red "wind-up / summon" halo behind an enemy is a pre-rendered sprite drawn additively (shadowBlur re-blurs the whole sprite every frame and cost ~1.5 ms per enemy) ----
const HALO = mk(256, 256, g => { const r = g.createRadialGradient(128, 128, 8, 128, 128, 126); r.addColorStop(0, 'rgba(255,40,30,.55)'); r.addColorStop(0.5, 'rgba(255,0,0,.22)'); r.addColorStop(1, 'rgba(255,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); });
function drawHalo(x, y, r, a) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a; ctx.drawImage(HALO, x - r, y - r, r * 2, r * 2); ctx.restore(); }
function rkuntiFade(e) { return e.dead ? Math.max(0, 1 - e.dead / 2.5) : e.st === 'intro' ? Math.min(1, e.stT / 1.2) : 1; }
function drawRKuntiAura(e, sx, y, front) {
  const fade = rkuntiFade(e); if (fade <= 0) return; const t = G.t, rage = e.rage ? 1 : 0, cast = e.mode === 'sumn' || e.mode === 'plunge' ? 1 : 0, cy = y - 139;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  if (!front) {
    const gy = GROUND_Y + 8, near = 1 - Math.min(1, (e.hy || 0) / 260);   // ground pool shrinks as she floats away
    ctx.save(); ctx.translate(sx, gy); ctx.scale(1, 0.18); ctx.globalAlpha = (0.45 + 0.1 * Math.sin(t * 3)) * fade * (0.45 + near * 0.55); ctx.drawImage(GLOW_RKUNTI, -190, -190, 380, 380); ctx.restore();
    const R = (200 + cast * 50 + rage * 40) * (1 + 0.07 * Math.sin(t * 2.4) + 0.03 * Math.sin(t * 5.3));
    ctx.globalAlpha = (0.38 + cast * 0.14 + rage * 0.12) * fade; ctx.drawImage(GLOW_RKUNTI, sx - R, cy - R, R * 2, R * 2); ctx.globalAlpha = 1;
    const embN = IS_MOBILE_RENDER ? 12 : 26;
    for (let i = 0; i < embN; i++) { const life = frac(t * (0.3 + (i % 4) * 0.05) + i * 0.173), px = sx + (frac(i * 0.618) - 0.5) * 190 + Math.sin(t * 2 + i) * 14 * life, py = y - 6 - life * 340, a = Math.sin(Math.PI * life) * fade, sz = 5 * (1 - life) + 1.5;
      ctx.fillStyle = 'rgba(255,' + (50 + (i % 3) * 36) + ',56,' + 0.85 * a + ')'; ctx.fillRect(Math.round(px), Math.round(py), sz, sz); if (!IS_MOBILE_RENDER && i % 3 === 0) glow(px, py, sz * 5, '255,40,60', 0.16 * a); }   // blood-red embers rising off her
  } else {
    const orbN = IS_MOBILE_RENDER ? 6 : 12, drpN = IS_MOBILE_RENDER ? 5 : 10;
    for (let i = 0; i < orbN; i++) { const a = t * 1.15 + i * 6.283 / orbN, c = Math.cos(a), s = Math.sin(a); if (s < 0) continue;   // only the half passing in front of her
      const px = sx + c * (120 + rage * 14), py = cy + 20 + s * 42 - Math.sin(t * 2 + i) * 16;
      ctx.fillStyle = 'rgba(255,60,70,' + 0.9 * fade + ')'; ctx.fillRect(Math.round(px) - 2, Math.round(py) - 3, 4, 6); if (!IS_MOBILE_RENDER) glow(px, py, 16, '255,30,50', 0.3 * fade); }
    for (let i = 0; i < drpN; i++) { const life = frac(t * 0.9 + i * 0.137), px = sx + (frac(i * 0.381 + 0.1) - 0.5) * 120, py = cy + 90 + life * 160; ctx.fillStyle = 'rgba(190,10,32,' + (1 - life) * 0.9 * fade + ')'; ctx.fillRect(Math.round(px), Math.round(py), 3, 5 + life * 6); }   // drops falling away from her
  }
  ctx.restore();
}
const NEWT = { tuyul: { s: 3, ax: 30, ay: 58, bh: 190 }, nenek: { s: 3, ax: 45, ay: EGY, bh: 78 * 3 }, polong: { s: 3, ax: 45, ay: EGY, bh: 78 * 3 }, raya: { s: 3.2, ax: 60, ay: 96, bh: 320 } };
function drawGalahWorld(cx) {
  const b = G.boss; if (!b || !b.galah) return; const fade = b.st === 'intro' ? Math.min(1, b.stT / 1.2) : b.dead ? Math.max(0, 1 - b.dead / 2.5) : 1; ctx.save(); ctx.globalAlpha = fade;
  for (const fx of [ARENA_L + 220, ARENA_R - 220]) { ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.beginPath(); ctx.ellipse(fx - cx, GROUND_Y + 8, 130, 14, 0, 0, 7); ctx.fill(); ctx.drawImage(HG.foot, fx - cx - 165, GROUND_Y + 12 - 540 * 2 + 40, 330, 1080); } // feet only: the rest of the giant is above the screen
  for (const h of G.hands) { const hx = h.hx - cx, fist = h.st === 'wind' || h.st === 'slam' || h.st === 'stuck', img = fist ? (h.hit > 0 ? HG.fistHit : HG.fist) : (h.hit > 0 ? HG.openHit : HG.open), ty = h.tipY;
    ctx.fillStyle = 'rgba(90,94,110,.9)'; ctx.fillRect(hx - 18, -10, 36, Math.max(0, ty - 100)); // arm descending from above
    ctx.save(); ctx.translate(hx, ty); ctx.rotate(Math.PI / 2); ctx.drawImage(img, -img.width * 0.7, -img.height * 0.7, img.width * 1.4, img.height * 1.4); ctx.restore();
    if (h.st === 'wind') { const k = Math.min(1, h.stT / 0.8); ctx.strokeStyle = 'rgba(255,40,50,' + (0.3 + 0.4 * k) + ')'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(hx, GROUND_Y + 6, 95 * (1.2 - k * 0.2), 16, 0, 0, 7); ctx.stroke(); txt('!', hx, 80, '#ff2040', 40, 'center'); }
    if (h.st === 'stuck') { txt('STUCK! HIT IT', hx, GROUND_Y - 190, '#ffd04a', 20, 'center'); bar(hx - 40, GROUND_Y - 170, 80, 6, 1 - h.stT / GALAH_STUCK, '#ffd04a', '#300'); } }
  ctx.restore();
}

// ================= weapon attack VFX (physics-driven, anchored to the weapon) =================
// Everything is positioned from the weapon's real hand->tip geometry (so it always matches the current size).
// Spear streak: anchored to the shaft axis, strength = a smooth envelope over the attack's hit window (never from jittery velocity).
// Scythe ribbon: swept area of the real blade tip, short-lived so it hugs the blade. Impact bursts are pre-rendered pixel sprites.
function weaponTip(p, kind) { // screen-space points: t = business end, b = base of the head on the shaft, h = hand
  const s = lrig.sk, fy = GROUND_Y - p.y + 6, f = p.face, L = s.bladeLen, h = s.hF2, d = s.dd, n = [d[1], -d[0]], k = WSC[kind] || 1;
  const W = q => [p.x + f * q[0] * LS, fy + q[1] * LS];
  const t = kind === 'scythe' ? [h[0] + (d[0] * L * 1.12 + n[0] * 70) * k, h[1] + (d[1] * L * 1.12 + n[1] * 70) * k] : [h[0] + d[0] * L * 1.26 * k, h[1] + d[1] * L * 1.26 * k];
  return { t: W(t), b: W([h[0] + d[0] * L * 0.8 * k, h[1] + d[1] * L * 0.8 * k]), h: W(h) };
}
const spearEnv = a => { // 0..1 bump over the thrust / upswing window (spin uses the swept trail instead)
  if (!a || a.wpn !== 'spear' || a.charged || a.i !== 0 || !a.def.win || !a.def.win.length) return 0;
  const k = a.t / a.def.dur, w = a.def.win[0], k0 = w.k[0] - 0.06, k1 = w.k[1] + 0.06; return k < k0 || k > k1 ? 0 : Math.sin(Math.PI * (k - k0) / (k1 - k0));
};
let wpts = [], wprev = null, wv = [0, 0], wframe = 0, wAtk = null;
const wLife = k => k === 'spear' ? 0.26 : 0.28;
let flt = [];   // flame trail puffs along the spear tip: they grow, rise and fade over the attack
// trail palette: spear red; scythe purple+red; any fully charged weapon blue+purple
function trailCol(kind, big, layer, u) {
  if (big) return ['#1a1470', '#5a3aff', '#a8d4ff'][layer];
  if (kind === 'scythe') return [['#3a0a5a', '#7a1a9a'][u > 0.5 ? 1 : 0], ['#b0102c', '#d02a8a'][u > 0.5 ? 1 : 0], '#ff7a9a'][layer];
  return big ? ['#2a0a6a', '#7a2aff', '#ffb0ff'][layer] : ['#4a0008', '#b0081c', '#ff4a5a'][layer];   // spear: blood red body with a hot flame edge
}
// ---- scythe sparkles: twinkling 4-point glints that are born along the blade / swept trail and on hits, then drift, fall and fade ----
function sparkle(x, y, big, vx, vy, hit, palette) { const S = G.spk || (G.spk = []); if (S.length > 260) S.shift();
  const pal = palette || big ? palette ||['#ffffff', '#9ad0ff', '#b06aff', '#6a8aff'] : ['#ffffff', '#ff5a78', '#d04aff', '#ff2a48'];
  S.push({ x, y, vx: vx + (Math.random() - .5) * (hit ? 520 : 150), vy: vy + (Math.random() - .5) * (hit ? 520 : 150) - 30, t: 0, life: (hit ? 0.5 : 0.35) + Math.random() * 0.4, r: (hit ? 7 : 4) + Math.random() * (big ? 8 : 5), col: pal[Math.random() * pal.length | 0], ph: Math.random() * 6.283 }); }
function sparkleStep(dt) { const S = G.spk; if (!S) return; for (const s of S) { s.t += dt; s.x += s.vx * dt; s.y += s.vy * dt; const dk = Math.exp(-2.2 * dt); s.vx *= dk; s.vy = s.vy * dk + 260 * dt; } G.spk = S.filter(s => s.t < s.life); }
function drawSparkles(cx) { const S = G.spk; if (!S || !S.length) return; ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const s of S) { const k = s.t / s.life, tw = 0.55 + 0.45 * Math.sin(s.t * 40 + s.ph), r = s.r * (1 - k * 0.7) * (0.7 + 0.5 * tw), x = Math.round(s.x - cx), y = Math.round(s.y); ctx.globalAlpha = Math.max(0, 1 - k * k) * (0.6 + 0.4 * tw);
    ctx.fillStyle = s.col; ctx.beginPath(); ctx.moveTo(x, y - r); ctx.lineTo(x + r * 0.16, y - r * 0.16); ctx.lineTo(x + r, y); ctx.lineTo(x + r * 0.16, y + r * 0.16); ctx.lineTo(x, y + r); ctx.lineTo(x - r * 0.16, y + r * 0.16); ctx.lineTo(x - r, y); ctx.lineTo(x - r * 0.16, y - r * 0.16); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.fillRect(x - 1, y - 1, 2, 2); }
  ctx.restore(); }
function weaponVfxStep(dt) {
  FS = Math.min(dt, 0.05) * 60; sparkleStep(dt); const p = G.p; for (const f of flt) { f.age += dt; f.x += f.vx * dt + Math.sin(f.age * f.fr + f.ph) * f.wob * dt; f.y += f.vy * dt; f.vx *= Math.exp(-1.6 * dt); f.vy = f.vy * Math.exp(-1.2 * dt) - 150 * dt; } flt = flt.filter(f => f.age < f.life); for (const o of wpts) o.age += dt; wpts = wpts.filter(o => o.age < wLife(o.kind));
  const a = p.atk, kind = a && a.wpn;
  if (a !== wAtk) { wAtk = a; wpts = []; wprev = null; wv = [0, 0]; } // each swing starts with a clean trail
  if (a && kind === 'spear' && a.charged && !p.dead && dt > 0) { const w0 = weaponTip(p, 'spear'); for (let n = per(3); n-- > 0;) G.fx.push({ x: w0.t[0] + (Math.random() - .5) * 26, y: w0.t[1] + (Math.random() - .5) * 26, vx: (Math.random() - .5) * 140, vy: -100 - Math.random() * 260, t: 0, life: 0.3 + Math.random() * 0.4, col: PAL_FIRE[Math.random() * 4 | 0], s: 3 + (Math.random() * 5 | 0), g: -300, dr: 1.4 }); }
  if (!a || p.dead || (kind !== 'scythe' && kind !== 'spear') || !a.def.win || !a.def.win.length || dt <= 0) { wprev = null; wv[0] *= decay(0.7); wv[1] *= decay(0.7); return; }
  const k = a.t / a.def.dur, live = a.def.win.some(q => k >= q.k[0] - 0.1 && k <= q.k[1] + 0.05), w = weaponTip(p, kind);
  if (wprev) { const tx = (w.t[0] - wprev.t[0]) / dt, ty = (w.t[1] - wprev.t[1]) / dt; const sm = 1 - decay(0.65); let sx = wv[0] + (tx - wv[0]) * sm, sy = wv[1] + (ty - wv[1]) * sm; const m = Math.hypot(sx, sy); if (m > 4200) { sx *= 4200 / m; sy *= 4200 / m; } wv[0] = sx; wv[1] = sy; }
  const speed = Math.hypot(wv[0], wv[1]), last = wpts[wpts.length - 1]; // thrust uses the shaft streak; spin + upswing use the swept arc
  const sbase = kind === 'spear' ? w.h : w.b, sample = (x, y, age) => wpts.push({ x, y, bx: sbase[0], by: sbase[1], age, kind, big: !!a.charged });
  if (live) {
    if (last && last.age < 0.1 && Math.hypot(last.x - w.t[0], last.y - w.t[1]) > 14) { // pose snapped: sweep around the hand so the trail is one smooth curve
      const a0 = Math.atan2(last.y - w.h[1], last.x - w.h[0]), a1 = Math.atan2(w.t[1] - w.h[1], w.t[0] - w.h[0]), r0 = Math.hypot(last.x - w.h[0], last.y - w.h[1]), r1 = Math.hypot(w.t[0] - w.h[0], w.t[1] - w.h[1]);
      let da = a1 - a0; while (da > Math.PI) da -= 6.283; while (da < -Math.PI) da += 6.283; const K = Math.min(28, Math.max(4, Math.round(Math.hypot(last.x - w.t[0], last.y - w.t[1]) / 8)));
      for (let q = 1; q < K; q++) { const u = q / K, an = a0 + da * u, rr = r0 + (r1 - r0) * u; sample(w.h[0] + Math.cos(an) * rr, w.h[1] + Math.sin(an) * rr, dt * (1 - u)); }
    }
    if (!last || last.age > 0.1 || Math.hypot(last.x - w.t[0], last.y - w.t[1]) > 2) sample(w.t[0], w.t[1], 0);
  }
  if (live && kind === 'scythe' && speed > 450) { wframe += FS; if (wframe >= 3) { wframe -= 3; G.fx.push({ x: w.t[0], y: w.t[1], vx: wv[0] * 0.3 + (Math.random() - .5) * 120, vy: wv[1] * 0.3 + (Math.random() - .5) * 120 - 80, t: 0, life: 0.5 + Math.random() * 0.5, col: (a.charged ? ['#6a8aff', '#8a3aff', '#3a2a9a'] : ['#ff3a52', '#c0102c', '#8a2ab0'])[Math.random() * 3 | 0], s: 3 + (Math.random() * 3 | 0), g: 1200, bn: 0.25, splat: !a.charged }); } } // droplets leave along the swing's tangent
  if (live && kind === 'scythe' && speed > 350) for (let n = per(2), i = 0; i < n; i++) { const an = Math.random() * 6.283, sp = 150 + Math.random() * 500; G.fx.push({ x: w.t[0] + (Math.random() - .5) * 30, y: w.t[1] + (Math.random() - .5) * 30, vx: wv[0] * 0.15 + Math.cos(an) * sp, vy: wv[1] * 0.15 + Math.sin(an) * sp, t: 0, life: 0.15 + Math.random() * 0.25, col: i ? '#ffffff' : a.charged ? (Math.random() < .5 ? '#9ad0ff' : '#b06aff') : (Math.random() < .5 ? '#ff2a48' : '#c04aff'), s: 2 + (Math.random() * 2 | 0), g: 500, dr: 1.5, bn: 0.3 }); } // flashy sparks
  if (live && kind === 'spear') { const big = !!a.charged, pv = wprev ? wprev.t : w.t, st = Math.max(1, Math.min(6, Math.round(Math.hypot(w.t[0] - pv[0], w.t[1] - pv[1]) / 18))); // flame puffs along the tip path
    const sx = w.t[0] - pv[0], sy = w.t[1] - pv[1], lim = big ? 4 : 3; // pyro particles are shed along the tip path and along the hand->tip shaft
    for (let q = 1, nq = Math.max(1, rc(st * lim * FS)); q <= nq; q++) { const u = Math.random(), onShaft = Math.random() < 0.4, bx = onShaft ? w.h[0] + (w.t[0] - w.h[0]) * (0.5 + Math.random() * 0.5) : pv[0] + sx * u, by = onShaft ? w.h[1] + (w.t[1] - w.h[1]) * (0.5 + Math.random() * 0.5) : pv[1] + sy * u;
      flt.push({ x: bx + (Math.random() - .5) * 14, y: by + (Math.random() - .5) * 14, vx: wv[0] * 0.05 + (Math.random() - .5) * 160, vy: wv[1] * 0.05 + (Math.random() - .5) * 120 - 40, ph: Math.random() * 6.283, fr: 10 + Math.random() * 14, wob: 60 + Math.random() * 140, age: 0, life: 0.45 + Math.random() * 0.5, r: (big ? 15 : 12) + Math.random() * 11, big }); } if (flt.length > 320) flt.splice(0, flt.length - 320); }
  if (live && kind === 'spear') for (const o of wpts) if (o.kind === 'spear' && o.age < 0.1 && per(0.3)) { const u = 0.35 + Math.random() * 0.65; G.fx.push({ x: o.bx + (o.x - o.bx) * u, y: o.by + (o.y - o.by) * u, vx: wv[0] * 0.04 + (Math.random() - .5) * 90, vy: -60 - Math.random() * 180, t: 0, life: 0.3 + Math.random() * 0.35, col: a.charged ? ['#ffffff', '#b06aff', '#7a2aff'][Math.random() * 3 | 0] : ['#ff8a8a', '#e0182a', '#8a0418'][Math.random() * 3 | 0], s: 3 + (Math.random() * 4 | 0), g: -380, dr: 1.4 }); }   // flame licks rise off the slash
  if (live && kind === 'spear' && !a.heavy) { a.heavy = true; G.shake = Math.max(G.shake, 6); dust(p.x + p.face * 40, 8); ring(w.t[0], w.t[1], 16, '#ff5a70', 0.3); }   // heavy wind-up thud
  if (live && kind === 'spear' && (speed > 350 || a.i === 0)) for (let n = per(2), i = 0; i < n; i++) { const an = Math.random() * 6.283, sp = 120 + Math.random() * 420; G.fx.push({ x: w.t[0], y: w.t[1], vx: wv[0] * 0.12 + Math.cos(an) * sp, vy: wv[1] * 0.12 + Math.sin(an) * sp, t: 0, life: 0.15 + Math.random() * 0.25, col: ['#ffffff', '#ff2a48', '#ff6a82'][i + (Math.random() < .4 ? 1 : 0)], s: 2 + (Math.random() * 2 | 0), g: 500, dr: 1.5, bn: 0.3 }); }
  if (live && kind === 'scythe') { const big = !!a.charged, n = rc((big ? 3 : 2) * FS); // along the blade edge (hand->tip) and on the freshest part of the swept trail
    for (let i = 0; i < n; i++) { const u = 0.55 + Math.random() * 0.45; sparkle(w.h[0] + (w.t[0] - w.h[0]) * u, w.h[1] + (w.t[1] - w.h[1]) * u, big, wv[0] * 0.08, wv[1] * 0.08); }
    for (const o of wpts) if (o.kind === 'scythe' && o.age < 0.12 && per(big ? 0.35 : 0.2)) sparkle(o.x + (o.bx - o.x) * Math.random() * 0.6, o.y + (o.by - o.y) * Math.random() * 0.6, big, wv[0] * 0.05, wv[1] * 0.05); }
  const env = spearEnv(a);
  if (env > 0.25) { const ax = w.t[0] - w.h[0], ay = w.t[1] - w.h[1], L = Math.hypot(ax, ay) || 1, ux = ax / L, uy = ay / L; // sparks fly along the shaft axis and then obey drag + gravity
    for (let n = per(2), i = 0; i < n; i++) { const sp = 350 + Math.random() * 650, sd = (Math.random() - .5) * 0.5, c = Math.cos(sd), sn = Math.sin(sd); G.fx.push({ x: w.t[0], y: w.t[1], vx: (ux * c - uy * sn) * sp, vy: (ux * sn + uy * c) * sp - 40, t: 0, life: 0.25 + Math.random() * 0.3, col: Math.random() < .5 ? '#ffffff' : '#ff3a58', s: 2 + (Math.random() * 2 | 0), g: 900, dr: 1.4, bn: 0.4 }); }
    if (env > 0.7 && !a.vfxRing) { a.vfxRing = true; ring(w.t[0], w.t[1], 10, '#ffffff', 0.2); G.shake = Math.max(G.shake, 5); } }
  wprev = w;
}
function addSplat(x, col, s, y) { (G.splats || (G.splats = [])).push({ x, y: y === undefined ? GROUND_Y + 10 : y, w: 4 + s * 1.6 + Math.random() * 5, t: 0, col }); /* y = screen height of the surface it landed on */ if (G.splats.length > 90) G.splats.shift(); }
function drawSplats(cx) {
  const sp = G.splats; if (!sp) return; ctx.save();
  for (const s of sp) { const x = s.x - cx; if (x < -40 || x > 1000) continue; ctx.globalAlpha = Math.max(0, Math.min(1, (5 - s.t) / 2)) * 0.85; ctx.fillStyle = s.col; ctx.beginPath(); ctx.ellipse(x, s.y, s.w, s.w * 0.28, 0, 0, 7); ctx.fill(); }
  ctx.restore();
}
// twisting gale (pale helices) wrapped around a flame core, drawn in the thrown spear's local space (+x = flight direction)
function drawGaleFlame(t) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
  const flame = [[58, 'rgba(40,60,255,.32)'], [38, 'rgba(70,150,255,.5)'], [20, 'rgba(210,240,255,.8)']];
  for (const [h, c] of flame) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(78, 0); for (let x = 70; x >= -190; x -= 10) ctx.lineTo(x, -h * (0.25 + (70 - x) / 330) * (0.75 + 0.3 * Math.sin(t * 40 + x * 0.1) + 0.12 * Math.sin(t * 91 + x * 0.23))); for (let x = -190; x <= 70; x += 10) ctx.lineTo(x, h * (0.25 + (70 - x) / 330) * (0.75 + 0.3 * Math.sin(t * 38 + x * 0.12) + 0.12 * Math.sin(t * 83 + x * 0.19))); ctx.closePath(); ctx.fill(); }
  for (let s = 0; s < 4; s++) { const ph = s * Math.PI / 2, col = s % 2 ? 'rgba(255,90,120,.95)' : 'rgba(255,40,60,.95)'; ctx.strokeStyle = col; ctx.lineWidth = s % 2 ? 4 : 3; ctx.beginPath();
    for (let x = 80; x >= -200; x -= 5) { const k = (80 - x) / 280, amp = 12 + 34 * k, y = Math.sin(x * 0.075 - t * 26 + ph) * amp; if (x === 80) ctx.moveTo(x, y); else ctx.lineTo(x, y); } ctx.globalAlpha = 0.9; ctx.stroke(); }
  ctx.restore(); }
function drawWeaponVfx() {
  const cx = G.camX, p = G.p; drawSparkles(cx);
  if (flt.length) { ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const f of flt) { const k = f.age / f.life, a = Math.pow(1 - k, 1.25), fl = 0.75 + 0.25 * Math.sin(f.age * 55 + f.ph), r = f.r * (0.55 + 0.9 * Math.sin(Math.min(1, k * 1.6) * 1.57)) * (1 - 0.55 * k) * fl, x = f.x - cx, y = f.y, g = ctx.createRadialGradient(x, y, 0, x, y, r);
      if (f.big) { g.addColorStop(0, 'rgba(255,215,255,' + 0.95 * a + ')'); g.addColorStop(0.3, 'rgba(200,70,255,' + 0.8 * a + ')'); g.addColorStop(0.7, 'rgba(100,20,200,' + 0.4 * a + ')'); }
      else { g.addColorStop(0, 'rgba(255,170,150,' + 0.95 * a + ')'); g.addColorStop(0.3, 'rgba(230,24,42,' + 0.85 * a + ')'); g.addColorStop(0.7, 'rgba(120,4,20,' + 0.45 * a + ')'); }
      g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); }
    ctx.restore(); }
  if (wpts.length > 1) { // layered sweep following the real tip path, inset toward the shaft by a fixed fraction of the (scaled) blade
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    for (const L of [[1.0, 0, 0.75], [0.62, 1, 0.9], [0.3, 2, 0.95]]) for (let i = 1; i < wpts.length; i++) {
      const a = wpts[i - 1], b = wpts[i]; if (a.kind !== b.kind) continue;
      const ag = Math.min(1, ((a.age + b.age) / 2) / wLife(b.kind)), al = Math.pow(1 - ag, 1.6) * L[2], ins = (b.kind === 'scythe' ? (b.big ? 0.98 : 0.8) : 0.9) * L[0];
      ctx.globalAlpha = al; ctx.fillStyle = trailCol(b.kind, b.big, L[1], i / wpts.length); ctx.beginPath();
      ctx.moveTo(a.x + (a.bx - a.x) * ins - cx, a.y + (a.by - a.y) * ins); ctx.lineTo(a.x - cx, a.y); ctx.lineTo(b.x - cx, b.y); ctx.lineTo(b.x + (b.bx - b.x) * ins - cx, b.y + (b.by - b.y) * ins); ctx.closePath(); ctx.fill();
    }
    for (let i = 1; i < wpts.length; i++) { const a = wpts[i - 1], b = wpts[i]; if (a.kind !== b.kind) continue; ctx.globalAlpha = Math.pow(1 - Math.min(1, ((a.age + b.age) / 2) / wLife(b.kind)), 1.2); ctx.strokeStyle = b.kind === 'scythe' && b.big ? '#cfe4ff' : '#ffffff'; ctx.lineWidth = b.kind === 'scythe' ? 1.8 : 2.6; ctx.beginPath(); ctx.moveTo(a.x - cx, a.y); ctx.lineTo(b.x - cx, b.y); ctx.stroke(); }
    ctx.restore();
  }
}
// ---- impact sprites, pre-rendered once as 8-frame pixel-art sheets (256px, drawn centred on the hit point) ----
function buildImpactSprites() {
  const spike = (g, ang, len, w, col) => { g.save(); g.rotate(ang); g.fillStyle = col; g.beginPath(); g.moveTo(0, -w); g.lineTo(len, 0); g.lineTo(0, w); g.lineTo(-len * 0.25, 0); g.closePath(); g.fill(); g.restore(); };
  const px = fn => { const a = []; for (let i = 0; i < 8; i++) a.push(crisp(mk(256, 256, g => { g.translate(128, 128); fn(g, i / 7); }), { soft: false, outline: false, quant: 16 })); return a; };
  const sp = kind => px((g, k) => { const R = 36 + k * 62, base = kind === 2 ? -Math.PI / 2 + 0.35 : 0;
    if (kind === 1) for (let i = 0; i < 8; i++) spike(g, i * Math.PI / 4 + 0.2, R * (i % 2 ? 0.7 : 1.1), 6 * (1 - k * 0.8), i % 2 ? '#b0102a' : '#ff3a58');
    else { for (let i = -2; i <= 2; i++) spike(g, base + i * 0.26, R * (1.4 - Math.abs(i) * 0.25), 6 * (1 - k * 0.8), i % 2 ? '#b0102a' : '#ff3a58'); spike(g, base + Math.PI, R * 0.5, 4 * (1 - k * 0.8), '#b0102a'); }
    spike(g, base, R * 1.9, 7 * (1 - k * 0.8), '#ffffff'); });
  const scy = (c0, c1, c2, edge) => px((g, k) => { const R = 52 + Math.min(1, k * 2.2) * 56, an0 = 1.25;
    g.fillStyle = c0; g.beginPath(); g.arc(-R * 0.35, 0, R, -an0, an0); g.arc(-R * 0.02, 0, R * 0.9, an0, -an0, true); g.closePath(); g.fill();
    g.fillStyle = c1; g.beginPath(); g.arc(-R * 0.35, 0, R * 0.99, -an0 * 0.85, an0 * 0.85); g.arc(-R * 0.2, 0, R * 0.93, an0 * 0.85, -an0 * 0.85, true); g.closePath(); g.fill();
    g.strokeStyle = edge; g.lineWidth = 2.4 * (1 - k * 0.7); g.beginPath(); g.arc(-R * 0.35, 0, R, -1.05, 1.05); g.stroke();
    for (let i = 0; i < 7; i++) { const an = -0.95 + i * 0.317, L = R * (0.4 + 0.5 * ((i * 7) % 3) / 2) * (0.5 + k), sx = -R * 0.35 + Math.cos(an) * R, sy = Math.sin(an) * R, ex = sx + Math.cos(an) * L, ey = sy + Math.sin(an) * L, qx = -Math.sin(an) * 3, qy = Math.cos(an) * 3;
      g.fillStyle = i % 2 ? c2 : c1; g.beginPath(); g.moveTo(sx + qx, sy + qy); g.lineTo(ex, ey); g.lineTo(sx - qx, sy - qy); g.closePath(); g.fill(); } });
  const sc = scy('#6a0f8a', '#c0102c', '#8a2ab0', '#ffe0f0'), scC = scy('#2a1a9a', '#7a4aff', '#4a8aff', '#d8ecff');
  return { spear: [sp(0), sp(1), sp(2)], scythe: sc, scytheC: scC };
}
const IMP = buildImpactSprites();
function drawWeaponImpact(s, k) { // hit flash where the weapon lands on the enemy
  const set = s.scythe ? (s.big ? IMP.scytheC : IMP.scythe) : IMP.spear[s.kind | 0], fi = Math.min(7, Math.floor(k * 8)), sc = s.scythe ? (s.big ? 1.6 : 1.2) : 1.05;
  ctx.save(); ctx.translate(s.x - G.camX, s.y); ctx.globalAlpha = Math.max(0, 1 - k * k); if ((s.face || 1) < 0) ctx.scale(-1, 1);
  ctx.imageSmoothingEnabled = false; ctx.drawImage(set[fi], -128 * sc, -128 * sc, 256 * sc, 256 * sc); ctx.restore();
}
