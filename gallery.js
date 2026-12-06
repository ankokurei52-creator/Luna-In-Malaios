// ===== Gallery: replay the ending illustrations and their quotes from the title screen =====
// Endings unlock when they are reached. Reaching the full-affection ending ("Luna stays") unlocks ALL of them.
const GAL_KEY = 'lunaInMalaios.gallery.v1', GAL_ORDER = ['stay', 'return', 'kill'];
const GAL_HINT = { stay: 'Reach full affection (250) before the last stage ends.', return: 'Finish the game with affection between ' + KILL_BELOW + ' and 249.', kill: 'Finish the game with affection below ' + KILL_BELOW + '.' };
const GAL = { sel: 0, view: -1, t: 0, un: (() => { try { return JSON.parse(localStorage.getItem(GAL_KEY)) || {}; } catch (e) { return {}; } })() };
const galBox = i => ({ x: 60 + i * 290, y: 120, w: 260, h: 330 });
const GAL_BACK = { x: 30, y: 482, w: 130, h: 36 };
function galSave() { try { localStorage.setItem(GAL_KEY, JSON.stringify(GAL.un)); } catch (e) {} }
function galleryUnlock(id) { GAL.un[id] = true; if (id === 'stay') for (const k of GAL_ORDER) GAL.un[k] = true; galSave(); }   // the full-affection ending opens everything
const galOpen = id => !!GAL.un[id];
function openGallery() { state = 'gallery'; GAL.sel = 0; GAL.view = -1; GAL.t = 0; document.getElementById('btn').style.display = 'none'; }
function closeGallery() { state = 'title'; const b = document.getElementById('btn'); b.textContent = 'START'; b.style.display = 'block'; }
function galleryEnter(i) { if (galOpen(GAL_ORDER[i])) { GAL.view = i; GAL.t = 0; sfx('blip'); } else { GAL.shake = 0.4; sfx('hurt'); } }
addEventListener('keydown', e => {
  if (state !== 'gallery') return; const k = e.key.toLowerCase(); e.preventDefault();
  if (GAL.view >= 0) { if (k === 'escape' || k === 'enter' || k === ' ' || k === 'backspace') GAL.view = -1; else if (k === 'arrowright' || k === 'd') { const n = (GAL.view + 1) % 3; if (galOpen(GAL_ORDER[n])) { GAL.view = n; GAL.sel = n; GAL.t = 0; } } else if (k === 'arrowleft' || k === 'a') { const n = (GAL.view + 2) % 3; if (galOpen(GAL_ORDER[n])) { GAL.view = n; GAL.sel = n; GAL.t = 0; } } return; }
  if (k === 'escape' || k === 'backspace') closeGallery(); else if (k === 'arrowright' || k === 'd') GAL.sel = (GAL.sel + 1) % 3; else if (k === 'arrowleft' || k === 'a') GAL.sel = (GAL.sel + 2) % 3; else if (k === 'enter' || k === ' ') galleryEnter(GAL.sel);
});
document.getElementById('c').addEventListener('click', e => {
  if (state !== 'gallery') return; const r = e.target.getBoundingClientRect(), mx = (e.clientX - r.left) * 960 / r.width, my = (e.clientY - r.top) * 540 / r.height, hit = (b) => mx >= b.x && mx <= b.x + b.w && my >= b.y && my <= b.y + b.h;
  if (GAL.view >= 0) { GAL.view = -1; return; }
  if (hit(GAL_BACK)) { closeGallery(); return; }
  GAL_ORDER.forEach((_, i) => { if (hit(galBox(i))) { GAL.sel = i; galleryEnter(i); } });
});
document.getElementById('btn4').addEventListener('click', () => { openGallery(); document.getElementById('btn4').blur(); });
function galImg(img, x, y, w, h) { if (img && img.complete && img.naturalWidth) ctx.drawImage(img, x, y, w, h); }
function drawGallery(dt) {
  GAL.t += dt; if (GAL.shake > 0) GAL.shake -= dt; ctx.fillStyle = '#05030a'; ctx.fillRect(0, 0, 960, 540);
  const g = ctx.createRadialGradient(480, 270, 80, 480, 270, 620); g.addColorStop(0, '#1a0a14'); g.addColorStop(1, '#030206'); ctx.fillStyle = g; ctx.fillRect(0, 0, 960, 540);
  if (GAL.view >= 0) return drawGalleryView();
  txt('GALLERY', 480, 70, '#ffe58a', 44, 'center');
  const got = GAL_ORDER.filter(galOpen).length; txt('Endings unlocked ' + got + ' / 3', 480, 98, '#cfd6e8', 15, 'center');
  GAL_ORDER.forEach((id, i) => { const b = galBox(i), on = i === GAL.sel, E = ENDINGS[id], open = galOpen(id), sh = on && GAL.shake > 0 ? Math.sin(GAL.t * 80) * 4 : 0;
    ctx.save(); ctx.translate(sh, 0); ctx.fillStyle = on ? '#2a0a14' : '#14060c'; ctx.fillRect(b.x, b.y, b.w, b.h);
    if (open) galImg(END_IMG[id], b.x + 8, b.y + 8, b.w - 16, b.w - 16);
    else { ctx.fillStyle = '#0a0408'; ctx.fillRect(b.x + 8, b.y + 8, b.w - 16, b.w - 16); txt('?', b.x + b.w / 2, b.y + 8 + (b.w - 16) / 2 + 36, '#3a2a34', 110, 'center'); }
    ctx.strokeStyle = on ? '#ffd04a' : '#6a3a44'; ctx.lineWidth = on ? 4 : 2; ctx.strokeRect(b.x, b.y, b.w, b.h);
    txt(open ? E.t : '???', b.x + b.w / 2, b.y + b.w + 26, open ? E.c : '#6a5a64', 18, 'center');
    if (!open) wrapText(GAL_HINT[id], b.w - 24, 12).forEach((w, j) => txt(w, b.x + b.w / 2, b.y + b.w + 46 + j * 16, '#8a7a84', 12, 'center'));
    else txt('click to view', b.x + b.w / 2, b.y + b.w + 48, 'rgba(207,214,232,.6)', 12, 'center');
    ctx.restore(); });
  const bk = GAL_BACK; ctx.fillStyle = '#35405a'; ctx.fillRect(bk.x, bk.y, bk.w, bk.h); ctx.strokeStyle = '#b8c4e8'; ctx.lineWidth = 2; ctx.strokeRect(bk.x, bk.y, bk.w, bk.h); txt('< BACK', bk.x + bk.w / 2, bk.y + 25, '#fff', 16, 'center');
  txt('A/D select    ENTER view    ESC back', 930, 506, 'rgba(207,214,232,.6)', 13, 'right');
  if (!galOpen('stay')) txt('Tip: the full-affection ending unlocks every ending.', 480, 478, '#ffe58a', 14, 'center');
}
function drawGalleryView() {
  const id = GAL_ORDER[GAL.view], E = ENDINGS[id], t = GAL.t, k = Math.min(1, t / 1.2);
  ctx.save(); ctx.globalAlpha = k; { const im = END_IMG[id]; if (im && im.complete && im.naturalWidth) ctx.drawImage(blurOnce('gal:' + id, im, 0, 0, im.naturalWidth, im.naturalHeight, 1080, 1080, 'blur(16px) brightness(.4)'), -60, -250); }
  ctx.save(); ctx.beginPath(); ctx.rect(30, 30, 480, 480); ctx.clip(); ctx.translate(270, 270); const z = 1 + Math.min(t, 8) * 0.01; ctx.scale(z, z); galImg(END_IMG[id], -240, -240, 480, 480); ctx.restore();
  ctx.strokeStyle = '#d4a017'; ctx.lineWidth = 3; ctx.strokeRect(30, 30, 480, 480);
  if (id === 'kill') { ctx.save(); ctx.beginPath(); ctx.rect(30, 30, 480, 480); ctx.clip(); ctx.fillStyle = 'rgba(120,0,10,' + (0.1 + 0.06 * Math.sin(t * 5)) + ')'; ctx.fillRect(30, 30, 480, 480); ctx.restore(); }
  ctx.restore();
  ctx.fillStyle = 'rgba(8,0,4,.88)'; ctx.fillRect(540, 30, 390, 480); goldFrame(540, 30, 390, 480);
  wrapText(E.t, 340, 30).forEach((w, j) => txt(w, 565, 92 + j * 36, E.c, 30));
  let ly = 150; E.l.forEach((l, i) => { ctx.globalAlpha = Math.max(0, Math.min(1, (t - 0.3 - i * 0.5) / 0.6)); const ws = wrapText(l, 335, 17); ws.forEach((w, j) => txt(w, 565, ly + j * 24, '#fff', 17)); ly += ws.length * 24 + 16; }); ctx.globalAlpha = 1;
  txt('A / D other ending    ENTER / ESC back', 735, 490, 'rgba(207,214,232,.7)', 13, 'center');
}
