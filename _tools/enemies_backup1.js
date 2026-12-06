// ===== Grim ghosts: pocong (rotting shrouded corpse), pontianak (hair-veiled banshee), grave-hand pocong, boss "Pocong Agung" =====
// Drawn with gradients + noise and only lightly posterised so they read as realistic and spooky next to Luna's anime style.
const EGY = 78;
const GH = { cloth: '#cfc9b2', clothL: '#e6e1cc', clothD: '#8f8a72', clothDD: '#4f4a3a', rot: '#5c6a56', rotD: '#2c352c', blood: '#6e0c0c', bloodL: '#a01414', mud: '#3b2f22', void: '#07060a', eye: '#ff2a1a' };
function grad(g, x0, y0, x1, y1, stops) { const gr = g.createLinearGradient(x0, y0, x1, y1); stops.forEach(s => gr.addColorStop(s[0], s[1])); return gr; }
function folds(g, cx, top, w, h, sway, seed) { // wrinkles + grime streaks
  const r = srand(seed);
  for (let i = 0; i < 9; i++) { const x = cx - w / 2 + 3 + r() * (w - 6), y0 = top + 18 + r() * 12, y1 = y0 + 14 + r() * (h - 36), b = sway * (y1 - top) / h * 0.6;
    g.strokeStyle = i % 3 ? 'rgba(60,55,40,.32)' : 'rgba(255,255,240,.22)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y0); g.quadraticCurveTo(x + (r() - .5) * 4, (y0 + y1) / 2, x + b, y1); g.stroke(); }
  for (let i = 0; i < 6; i++) { const x = cx - w / 2 + r() * w, y = top + 20 + r() * (h - 24); const gr = g.createRadialGradient(x, y, 0, x, y, 5 + r() * 6); gr.addColorStop(0, i % 2 ? 'rgba(90,60,25,.55)' : 'rgba(40,30,20,.5)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - 12, y - 12, 24, 24); }
  for (const bx of [cx + 5, cx - 6]) { const y = top + 26 + r() * 18; const gr = g.createLinearGradient(0, y, 0, y + 22); gr.addColorStop(0, 'rgba(120,10,10,.75)'); gr.addColorStop(1, 'rgba(120,10,10,0)'); g.fillStyle = gr; g.fillRect(bx - 1.2, y, 2.4, 22); } // blood drips
}
function shroud(g, cx, top, w, h, sway, hop) {
  const bot = top + h, top2 = top + 16, bw = w * 0.5;
  // body silhouette: narrow neck knot, bulging shoulders, tapering to bound feet, hem flared + torn
  const body = [[cx - bw * 0.55, top2], [cx - bw, top + h * 0.3], [cx - bw * 0.92 + sway * 0.3, top + h * 0.62], [cx - bw * 0.72 + sway * 0.7, bot - 4], [cx - bw * 0.5 + sway * 0.9, bot], [cx - bw * 0.3 + sway, bot - 3], [cx + sway, bot + 1], [cx + bw * 0.3 + sway, bot - 3], [cx + bw * 0.6 + sway * 0.9, bot], [cx + bw * 0.76 + sway * 0.7, bot - 4], [cx + bw * 0.94 + sway * 0.3, top + h * 0.62], [cx + bw, top + h * 0.3], [cx + bw * 0.55, top2]];
  poly(g, grad(g, cx - bw, 0, cx + bw, 0, [[0, GH.clothDD], [0.18, GH.clothD], [0.55, GH.cloth], [0.85, GH.clothL], [1, GH.clothD]]), body);
  // hooded head sack
  ell(g, grad(g, cx - 10, 0, cx + 10, 0, [[0, GH.clothD], [0.5, GH.cloth], [1, GH.clothD]]), cx, top + 9, bw * 0.62, 13.5);
  ell(g, 'rgba(255,255,245,.18)', cx - 3, top + 4, 4, 5);
  // tie ropes (bulge cloth at the ties like real pocong)
  for (const f of [0.0, 0.34, 0.66, 0.97]) { const y = f === 0 ? top + 20 : top + h * f, ww = f === 0 ? bw * 0.62 : (f > 0.9 ? bw * 0.62 : bw * 0.95); limb(g, GH.clothDD, cx - ww + sway * f * 0.5, y, cx + ww + sway * f * 0.5, y + 1, 2.2); limb(g, 'rgba(255,250,230,.35)', cx - ww + 1 + sway * f * 0.5, y - 1.1, cx + ww - 1 + sway * f * 0.5, y, 0.8); }
  poly(g, GH.clothD, [[cx - 4, top - 1], [cx + 4, top - 1], [cx + 8, top - 8 - hop * 0.3], [cx + 1, top - 3], [cx - 7, top - 7]]); // top knot flaps
  poly(g, GH.clothD, [[cx - 4, bot - 1], [cx + 4, bot - 1], [cx + 9 + sway, bot + 6], [cx + 2 + sway, bot + 2], [cx - 8 + sway, bot + 5]]); // foot knot
  folds(g, cx, top, bw * 2, h, sway, 11 + Math.round(h));
}
function pocongFace(g, cx, top, mood) { // sunken rotting face in a dark hood opening
  ell(g, GH.void, cx + 1, top + 9, 8.8, 9.5);
  const gr = g.createRadialGradient(cx + 1, top + 9, 1, cx + 1, top + 9, 9); gr.addColorStop(0, 'rgba(80,95,76,.9)'); gr.addColorStop(0.7, 'rgba(30,38,32,.9)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(cx + 1, top + 9, 8, 9, 0, 0, 7); g.fill();
  ell(g, GH.rotD, cx - 2.5, top + 10, 2.9, 3.4); ell(g, GH.rotD, cx + 5, top + 10, 2.9, 3.4); // eye sockets
  for (const ex of [cx - 2.5, cx + 5]) { ell(g, GH.eye, ex, top + 10.5, 1.5, 1.7); ell(g, '#ffd8a0', ex, top + 10.2, 0.6, 0.7); const gl = g.createRadialGradient(ex, top + 10.5, 0, ex, top + 10.5, 6); gl.addColorStop(0, 'rgba(255,40,20,.35)'); gl.addColorStop(1, 'rgba(255,40,20,0)'); g.fillStyle = gl; g.fillRect(ex - 6, top + 4, 12, 12); }
  poly(g, GH.rotD, [[cx + 0.3, top + 12], [cx + 1.5, top + 12], [cx + 1, top + 16]]); // nose hole
  ell(g, '#120608', cx + 1.2, top + 17, 3.8, mood ? 3.4 : 1.8); for (let i = -1; i <= 1; i++) limb(g, '#cdbf9a', cx + 1.2 + i * 1.5, top + 15.4, cx + 1.2 + i * 1.5, top + 16.6, 0.8);
  limb(g, GH.bloodL, cx + 3.8, top + 17, cx + 4.6, top + 25, 1); // blood from mouth
  limb(g, '#161a15', cx - 5, top + 5, cx - 1, top + 6.5, 1.2); limb(g, '#161a15', cx + 3, top + 6.5, cx + 7, top + 5, 1.2); // heavy brow
}
function drawPocong(g, f) {
  const hop = [0, 6, 13, 6, 0, 0][f % 6], sway = [0, -2.2, -4, -2, 1.5, 2.4][f % 6], cx = 40, top = 13 - hop;
  ell(g, 'rgba(0,0,0,.45)', cx, EGY + 1, 15 - hop * 0.5, 3);
  g.save(); g.translate(cx, EGY); g.rotate((sway * 0.7) * D2R); g.translate(-cx, -EGY); shroud(g, cx, top, 30, 62, sway, hop); pocongFace(g, cx - 1, top, 0); g.restore();
  // pale bound arm hint pressing the shroud
  if (f % 6 === 2) limb(g, 'rgba(240,235,215,.5)', cx + 10, top + 26, cx + 17, top + 34, 3);
}
function drawPocongAtk(g, f) {
  const t = f / 3, cx = 40 + t * 3, lean = 12 + t * 12;
  ell(g, 'rgba(0,0,0,.45)', cx + 4, EGY + 1, 17, 3);
  g.save(); g.translate(cx, EGY); g.rotate(lean * D2R); g.translate(-cx, -EGY); shroud(g, cx, 14, 30, 62, -4, 0); pocongFace(g, cx - 1, 14, 1);
  // shroud tears open: pale rotten arms thrust out
  for (const dy of [0, 7]) { const ay = 38 + dy; poly(g, GH.rot, [[cx + 8, ay - 2], [cx + 30 + t * 4, ay + 2], [cx + 30 + t * 4, ay + 5], [cx + 8, ay + 4]]);
    poly(g, GH.rotD, [[cx + 8, ay + 2], [cx + 30 + t * 4, ay + 4], [cx + 30 + t * 4, ay + 5], [cx + 8, ay + 4]]); for (let i = 0; i < 4; i++) limb(g, '#cfc7a8', cx + 30 + t * 4, ay + 2 + i * 0.8, cx + 37 + t * 4, ay + i * 2.2, 1); }
  g.restore();
}
function drawKunti(g, f, atk) {
  const ph = f / 6 * 6.283, bob = Math.sin(ph) * 2.2, sw = Math.sin(ph + 1) * 4, cx = 45, y = atk ? -1 : bob, spread = atk ? 1 : 0;
  ell(g, 'rgba(0,0,0,.3)', cx, EGY + 1, 12, 2);
  // wispy translucent trailing dress, no legs
  const hem = [[cx - 14 + sw, 70 + y], [cx - 10 + sw, 76 + y], [cx - 6 + sw, 68 + y], [cx - 2 + sw * 1.3, 79 + y], [cx + 3 + sw, 69 + y], [cx + 8 + sw * 1.2, 77 + y], [cx + 12 + sw, 68 + y], [cx + 16 + sw, 73 + y]];
  poly(g, grad(g, 0, 30 + y, 0, 78 + y, [[0, '#d8d6dc'], [0.55, 'rgba(176,176,190,.85)'], [1, 'rgba(120,120,140,.1)']]), [[cx - 8, 36 + y], [cx + 8, 36 + y], [cx + 14 + sw * 0.6, 54 + y]].concat(hem.slice().reverse(), [[cx - 14 + sw * 0.6, 54 + y]]));
  for (let i = 0; i < 6; i++) limb(g, 'rgba(80,80,96,.35)', cx - 6 + i * 2.5, 40 + y, cx - 10 + i * 4 + sw, 72 + y, 0.9);
  for (let i = 0; i < 4; i++) { const x = cx - 8 + i * 5, yy = 50 + i * 4 + y; const gr = g.createRadialGradient(x, yy, 0, x, yy, 4); gr.addColorStop(0, 'rgba(110,70,40,.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - 5, yy - 5, 10, 10); }
  limb(g, GH.blood, cx - 3, 44 + y, cx - 5, 62 + y, 3); limb(g, GH.bloodL, cx + 4, 42 + y, cx + 5, 54 + y, 1.4);
  // long black hair, strands streaming
  const rr = srand(5);
  for (let i = 0; i < 11; i++) { const bx = cx - 9 + i * 1.8, wob = Math.sin(ph + i) * 2.2 + sw * 0.5; const pts = []; for (let k = 0; k < 8; k++) pts.push([bx + (i - 5) * k * 0.9 + wob * k * 0.18 + (atk ? -k * 1.2 : 0), 14 + y + k * 8.2]);
    strip(g, i % 3 ? '#0a0a10' : '#17171f', pts, 3.2, 0.5); }
  // arms
  for (const s of [-1, 1]) { const sx = cx + s * 7, ex = cx + s * (atk ? 22 : 13), ey = (atk ? 32 : 46) + y + Math.sin(ph + s) * 2, hx = cx + s * (atk ? 36 : 17), hy = (atk ? 28 : 62) + y;
    strip(g, grad(g, 0, ey, 0, hy, [[0, '#b6bfb3'], [1, '#8d9a8e']]), [[sx, 40 + y], [ex, ey], [hx, hy]], 4.4, 2.8);
    for (let i = -1; i <= 1; i++) { const ang = (s > 0 ? 0.3 : 2.84) + i * 0.4 + (atk ? -0.4 * s : 0.6 * s), L = 9; limb(g, '#ebe7d6', hx, hy, hx + Math.cos(ang) * L, hy + Math.sin(ang) * L + 3, 1.1); } }
  // head: grey cadaver face under hair parting
  ell(g, grad(g, cx - 8, 0, cx + 8, 0, [[0, '#8c988e'], [0.5, '#c4cdc2'], [1, '#98a49a']]), cx, 24 + y, 8, 10.4);
  ell(g, 'rgba(40,52,44,.4)', cx - 4, 30 + y, 3, 5); ell(g, 'rgba(40,52,44,.35)', cx + 5, 29 + y, 2, 4);
  for (const ex of [cx - 3.5, cx + 3.5]) { ell(g, '#030305', ex, 22 + y, 3, 4); ell(g, GH.eye, ex, 22.6 + y, 1.1, 1.4); const gl = g.createRadialGradient(ex, 22.6 + y, 0, ex, 22.6 + y, 7); gl.addColorStop(0, 'rgba(255,30,20,.35)'); gl.addColorStop(1, 'rgba(255,30,20,0)'); g.fillStyle = gl; g.fillRect(ex - 7, 15 + y, 14, 14); }
  limb(g, '#222a24', cx - 6.5, 18.5 + y, cx - 1.5, 20 + y, 1.1); limb(g, '#222a24', cx + 1.5, 20 + y, cx + 6.5, 18.5 + y, 1.1);
  ell(g, '#0c0407', cx, 31 + y, atk ? 3.4 : 2.4, atk ? 5.5 : 2.4); for (const x of [-1.8, 0, 1.8]) limb(g, '#d9d0b0', cx + x, 28.8 + y, cx + x, 31 + y + (atk ? 2 : 0), 0.7);
  limb(g, GH.bloodL, cx - 1.8, 33 + y, cx - 2.4, 42 + y, 1.2); limb(g, GH.bloodL, cx + 1.8, 33 + y, cx + 2.4, 46 + y, 0.9);
  // hair parting over face
  poly(g, '#09090e', [[cx - 10, 26 + y], [cx - 10, 12 + y], [cx, 8 + y], [cx + 10, 12 + y], [cx + 10, 26 + y], [cx + 6.5, 17 + y], [cx + 3, 24 + y], [cx + 1, 15 + y], [cx - 2, 22 + y], [cx - 4.5, 15 + y], [cx - 7, 23 + y]]);
  for (let i = 0; i < 4; i++) limb(g, '#232330', cx - 6 + i * 4, 12 + y, cx - 7 + i * 4.4, 24 + y, 0.6);
}
function drawPenanggal(g, f, atk) { // floating severed head trailing lungs, stomach and entrails
  const ph = f / 6 * 6.283, bob = Math.sin(ph) * 2, cx = 45, hy = 26 + bob;
  ell(g, 'rgba(0,0,0,.3)', cx, EGY + 1, 11, 2);
  for (let i = 0; i < 5; i++) { const bx = cx - 8 + i * 4, pts = []; for (let k = 0; k < 7; k++) pts.push([bx + Math.sin(ph + i + k * 0.8) * (2 + k * 0.7) - (atk ? k * 0.8 : 0), hy + 12 + k * 7.5]); // dangling entrails
    strip(g, i % 2 ? GH.blood : '#9a3a4a', pts, 3.4, 1); }
  ell(g, '#7a2a36', cx - 4, hy + 30, 6, 8); ell(g, '#a04a58', cx + 6, hy + 26, 5, 7); // stomach + lungs
  limb(g, '#d9d0b0', cx, hy + 12, cx + 1, hy + 34, 2); // spine
  const rr = srand(9);
  for (let i = 0; i < 12; i++) { const bx = cx - 11 + i * 2, pts = []; for (let k = 0; k < 6; k++) pts.push([bx + (i - 6) * k * 0.5 + Math.sin(ph + i) * k * 0.5, hy - 6 + k * 7]); strip(g, '#0a0a10', pts, 3, 0.6); } // hair
  ell(g, grad(g, cx - 10, 0, cx + 10, 0, [[0, '#8c988e'], [0.5, '#c8d0c4'], [1, '#98a49a']]), cx, hy, 10, 12);
  for (const ex of [cx - 4, cx + 4]) { ell(g, '#030305', ex, hy - 2, 3, 3.8); ell(g, GH.eye, ex, hy - 1.5, 1.2, 1.5); const gl = g.createRadialGradient(ex, hy - 1.5, 0, ex, hy - 1.5, 7); gl.addColorStop(0, 'rgba(255,30,20,.4)'); gl.addColorStop(1, 'rgba(255,30,20,0)'); g.fillStyle = gl; g.fillRect(ex - 7, hy - 9, 14, 14); }
  ell(g, '#0c0407', cx, hy + 6, atk ? 4.5 : 2.6, atk ? 6 : 2.4); for (const x of [-2, 0, 2]) limb(g, '#e6dcb8', cx + x, hy + 3.5, cx + x, hy + 6.5, 0.8);
  limb(g, GH.bloodL, cx - 2, hy + 9, cx - 3, hy + 19, 1.2); limb(g, GH.bloodL, cx + 2, hy + 9, cx + 3, hy + 22, 1);
}
function drawGrabber(g, f, state) {
  const cx = 40;
  if (state === 'dirt') { for (let i = 0; i < 7; i++) { ell(g, GH.mud, cx - 16 + i * 5.4, EGY - 1 - (i % 2) * 2, 4.5, 2 + (i % 3)); ell(g, '#51402e', cx - 17 + i * 5.4, EGY - 2.5 - (i % 2) * 2, 2.5, 1.2); }
    limb(g, '#cfc7a8', cx - 2, EGY - 4, cx - 3, EGY - 8, 1); limb(g, '#cfc7a8', cx + 2, EGY - 3, cx + 4, EGY - 7, 1); return; }
  const rise = state === 'rise' ? Math.min(1, f / 4) : 1, hh = 62 * rise, top = EGY - hh;
  ell(g, '#050403', cx, EGY, 19, 4); ell(g, GH.mud, cx - 18, EGY - 1, 5, 2.6); ell(g, GH.mud, cx + 18, EGY - 1, 6, 3.2);
  g.save(); g.beginPath(); g.rect(0, 0, 80, EGY + 1); g.clip();
  const sway = state === 'hold' ? Math.sin(f * 1.8) * 2.4 : 0;
  shroud(g, cx, top, 28, 62, sway, 0); pocongFace(g, cx - 1, top, state === 'hold' ? 1 : 0);
  if (rise > 0.55) for (const s of [-1, 1]) { const ex = cx + s * (state === 'hold' ? 6 : 17), ey = top + (state === 'hold' ? 38 : 26), hx = ex + s * (state === 'hold' ? -2 : 9), hy = ey + (state === 'hold' ? 4 : 5);
    strip(g, grad(g, 0, top + 10, 0, ey, [[0, GH.rot], [1, '#7a8a74']]), [[cx + s * 11, top + 18], [ex, ey - 6], [hx, hy]], 6, 3.6);
    for (let i = -1; i <= 1; i++) limb(g, '#d4ccae', hx, hy, hx + s * 5 + (state === 'hold' ? -s * 3 : 0), hy + 4 + i * 2.6, 1.4); }
  g.restore();
}
function drawBoss(g, f, mode) {
  const cx = 62, ph = f / 8 * 6.283, bob = mode === 'walk' ? Math.abs(Math.sin(ph)) * 4 : Math.sin(ph) * 1.6, sw = Math.sin(ph) * 3, lunge = mode === 'slam' ? [0, 8, 16, 20, 10, 3][f % 6] : 0;
  ell(g, 'rgba(0,0,0,.5)', cx, EGY + 14, 32, 5);
  g.save(); g.translate(0, 14 - bob);
  // dark aura wisps rising behind
  for (let i = 0; i < 5; i++) { const x = cx - 40 + i * 20, pts = []; for (let k = 0; k < 6; k++) pts.push([x + Math.sin(ph + i + k * 0.7) * 6, 70 - k * 14]); strip(g, 'rgba(25,25,35,.5)', pts, 9, 1); }
  shroud(g, cx, -4, 56, 82, sw * 1.2, 0);
  // exposed rotten chest through torn shroud
  poly(g, GH.rotD, [[cx - 14, 40], [cx + 12, 38], [cx + 16, 56], [cx + 2, 62], [cx - 12, 56]]); poly(g, GH.rot, [[cx - 10, 42], [cx + 8, 41], [cx + 11, 52], [cx - 8, 54]]);
  for (let i = 0; i < 4; i++) limb(g, '#d9d2b4', cx - 11 + 2, 44 + i * 4, cx + 10, 43 + i * 4, 1.2);
  // chains + roots binding it
  for (const s of [-1, 1]) for (let k = 0; k < 6; k++) ell(g, '#555', cx + s * (14 + k * 3.5), 24 + k * 6 + sw, 2.8, 1.8, s * 0.6);
  // face
  ell(g, GH.void, cx + 2, 12, 20, 22); const fg = g.createRadialGradient(cx + 2, 14, 2, cx + 2, 14, 20); fg.addColorStop(0, 'rgba(86,104,84,.95)'); fg.addColorStop(0.65, 'rgba(32,42,34,.95)'); fg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = fg; g.beginPath(); g.ellipse(cx + 2, 12, 18, 20, 0, 0, 7); g.fill();
  for (const ex of [cx - 7, cx + 11]) { ell(g, '#050507', ex, 9, 6.2, 7); ell(g, '#ff1a10', ex, 9.4, 3, 3.6); ell(g, '#ffe0a0', ex, 9, 1.3, 1.5); const gl = g.createRadialGradient(ex, 9, 0, ex, 9, 14); gl.addColorStop(0, 'rgba(255,30,20,.45)'); gl.addColorStop(1, 'rgba(255,30,20,0)'); g.fillStyle = gl; g.fillRect(ex - 14, -5, 28, 28); }
  limb(g, '#10140f', cx - 14, 0, cx - 2, 3.5, 2); limb(g, '#10140f', cx + 18, 0, cx + 6, 3.5, 2);
  const open = mode === 'spit' ? 7 : 0; ell(g, '#0a0204', cx + 2, 25 + open * 0.4, 11, 4 + open); ell(g, '#3a0608', cx + 2, 27 + open, 7, 2 + open * 0.4);
  for (let i = -4; i <= 4; i++) { limb(g, '#d4c9a0', cx + 2 + i * 2.5, 22 + open * 0.2, cx + 2 + i * 2.5, 25 + open * 0.2 + Math.abs(i) % 2, 1.1); if (open) limb(g, '#d4c9a0', cx + 2 + i * 2.5, 26 + open, cx + 2 + i * 2.5, 29 + open - Math.abs(i) % 2, 1.1); }
  limb(g, GH.bloodL, cx - 6, 32, cx - 7, 56, 2); limb(g, GH.bloodL, cx + 10, 32, cx + 11, 48, 1.4);
  poly(g, '#6a5a22', [[cx - 13, -1], [cx - 9, -9], [cx - 4, -2], [cx, -11], [cx + 4, -2], [cx + 9, -9], [cx + 14, -1]]); // rusted crown
  // arms (long, sinewy)
  for (const s of [-1, 1]) { const sx = cx + s * 24, ex = cx + s * (36 + lunge * (s > 0 ? 0.6 : 0.1)), ey = 38 + (mode === 'slam' ? -lunge * 1.4 + (f % 6 >= 3 ? 40 : 0) : sw * s), hx = ex + s * 8, hy = ey + 12;
    strip(g, grad(g, 0, 30, 0, hy, [[0, '#7e8c78'], [1, '#56634f']]), [[sx, 30], [ex, ey], [hx, hy]], 11, 6); ell(g, GH.rotD, hx, hy, 5.5, 5.5);
    for (let i = -2; i <= 2; i++) limb(g, '#d9d1b0', hx, hy, hx + s * (8 + Math.abs(i)) , hy + 8 + i * 3, 1.6); }
  g.restore();
}
function buildAnim(w, h, n, fn, soft) { const a = []; for (let i = 0; i < n; i++) a.push(crisp(mk(w, h, (g) => fn(g, i)), { soft: true, outline: false, quant: 24 })); return a; }
const EN = {
  pocong: { walk: buildAnim(80, 90, 6, (g, i) => drawPocong(g, i)), atk: buildAnim(80, 90, 4, (g, i) => drawPocongAtk(g, i)) },
  kunti: { walk: buildAnim(90, 90, 6, (g, i) => drawKunti(g, i, false)), atk: buildAnim(90, 90, 4, (g, i) => drawKunti(g, i, true)) },
  penanggal: { walk: buildAnim(90, 90, 6, (g, i) => drawPenanggal(g, i, false)), atk: buildAnim(90, 90, 4, (g, i) => drawPenanggal(g, i, true)) },
  grabber: { dirt: buildAnim(80, 90, 1, (g, i) => drawGrabber(g, i, 'dirt')), rise: buildAnim(80, 90, 6, (g, i) => drawGrabber(g, i, 'rise')), hold: buildAnim(80, 90, 4, (g, i) => drawGrabber(g, i, 'hold')) },
  boss: { idle: buildAnim(130, 110, 8, (g, i) => drawBoss(g, i, 'idle')), walk: buildAnim(130, 110, 8, (g, i) => drawBoss(g, i, 'walk')),
    slam: buildAnim(130, 110, 6, (g, i) => drawBoss(g, i, 'slam')), spit: buildAnim(130, 110, 4, (g, i) => drawBoss(g, i, 'spit')) },
};
const EN_HIT = {}; for (const k in EN) { EN_HIT[k] = {}; for (const a in EN[k]) EN_HIT[k][a] = EN[k][a].map(flashOf); }
