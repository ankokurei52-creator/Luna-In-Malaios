// ===== Grim ghosts: pocong (rotting shrouded corpse), pontianak (hair-veiled banshee), grave-hand pocong, boss "Pocong Agung" =====
// Drawn with gradients + noise and only lightly posterised so they read as realistic and spooky next to Luna's anime style.
const EGY = 78;
const GH = { cloth: '#bdb8a2', clothL: '#d4cfba', clothD: '#79755f', clothDD: '#3a362a', rot: '#5c6a56', rotD: '#2c352c', blood: '#6e0c0c', bloodL: '#a01414', mud: '#3b2f22', void: '#07060a', eye: '#ff2a1a' };
function grad(g, x0, y0, x1, y1, stops) { const gr = g.createLinearGradient(x0, y0, x1, y1); stops.forEach(s => gr.addColorStop(s[0], s[1])); return gr; }
function folds(g, cx, top, w, h, sway, seed) { // wrinkles + grime streaks
  const r = srand(seed);
  for (let i = 0; i < 9; i++) { const x = cx - w / 2 + 3 + r() * (w - 6), y0 = top + 18 + r() * 12, y1 = y0 + 14 + r() * (h - 36), b = sway * (y1 - top) / h * 0.6;
    g.strokeStyle = i % 3 ? 'rgba(60,55,40,.32)' : 'rgba(255,255,240,.22)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y0); g.quadraticCurveTo(x + (r() - .5) * 4, (y0 + y1) / 2, x + b, y1); g.stroke(); }
  for (let i = 0; i < 6; i++) { const x = cx - w / 2 + r() * w, y = top + 20 + r() * (h - 24); const gr = g.createRadialGradient(x, y, 0, x, y, 5 + r() * 6); gr.addColorStop(0, i % 2 ? 'rgba(90,60,25,.55)' : 'rgba(40,30,20,.5)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - 12, y - 12, 24, 24); }
  for (const bx of [cx + 5, cx - 6]) { const y = top + 26 + r() * 18; const gr = g.createLinearGradient(0, y, 0, y + 22); gr.addColorStop(0, 'rgba(120,10,10,.75)'); gr.addColorStop(1, 'rgba(120,10,10,0)'); g.fillStyle = gr; g.fillRect(bx - 1.2, y, 2.4, 22); } // blood drips
}
function shroud(g, cx, top, w, h, sway, hop) {
  // kain kafan pulled tight over a thin corpse: narrow shoulders, a long taper to the bound feet, tied off above the head, at the neck, the waist and the ankles
  const bot = top + h, top2 = top + 15, bw = w * 0.36;
  const body = [[cx - bw * 0.5, top2], [cx - bw * 0.95, top + h * 0.26], [cx - bw * 0.8 + sway * 0.3, top + h * 0.6], [cx - bw * 0.52 + sway * 0.7, bot - 6], [cx - bw * 0.38 + sway * 0.9, bot], [cx - bw * 0.18 + sway, bot - 2], [cx + sway, bot + 1], [cx + bw * 0.2 + sway, bot - 2], [cx + bw * 0.44 + sway * 0.9, bot], [cx + bw * 0.56 + sway * 0.7, bot - 6], [cx + bw * 0.82 + sway * 0.3, top + h * 0.6], [cx + bw * 0.95, top + h * 0.26], [cx + bw * 0.5, top2]];
  poly(g, grad(g, cx - bw, 0, cx + bw, 0, [[0, GH.clothDD], [0.2, GH.clothD], [0.55, GH.cloth], [0.85, GH.clothL], [1, GH.clothD]]), body);
  // the shape of the body shows through the wet cloth: collarbones, ribs, the hollow of the belly
  for (const s of [-1, 1]) { limb(g, 'rgba(40,36,26,.35)', cx + s * 1.5, top + 19, cx + s * bw * 0.8, top + 22, 0.9); for (let i = 0; i < 3; i++) limb(g, 'rgba(40,36,26,.22)', cx + s * 1.2, top + 25 + i * 3.2, cx + s * (bw * 0.7 - i * 0.6), top + 26 + i * 3.4, 0.7); }
  // hooded head: a tall narrow sack pinched shut at the top
  ell(g, grad(g, cx - 8, 0, cx + 8, 0, [[0, GH.clothD], [0.5, GH.cloth], [1, GH.clothD]]), cx, top + 9, bw * 0.68, 13.5);
  ell(g, 'rgba(255,255,245,.14)', cx - 2.5, top + 3, 2.6, 4.5);
  for (const f of [0.0, 0.3, 0.64, 0.97]) { const y = f === 0 ? top + 20 : top + h * f, ww = f === 0 ? bw * 0.68 : (f > 0.9 ? bw * 0.58 : bw * 0.92); limb(g, GH.clothDD, cx - ww + sway * f * 0.5, y, cx + ww + sway * f * 0.5, y + 1, 1.8); limb(g, 'rgba(255,250,230,.3)', cx - ww + 1 + sway * f * 0.5, y - 1, cx + ww - 1 + sway * f * 0.5, y, 0.7); }
  poly(g, GH.clothD, [[cx - 2.5, top - 1], [cx + 2.5, top - 1], [cx + 6, top - 10 - hop * 0.3], [cx + 0.5, top - 4], [cx - 6, top - 9]]);   // the long tied-off tail above the head
  poly(g, GH.clothD, [[cx - 3, bot - 1], [cx + 3, bot - 1], [cx + 8 + sway, bot + 7], [cx + 2 + sway, bot + 2], [cx - 7 + sway, bot + 6]]);   // foot knot
  folds(g, cx, top, bw * 2, h, sway, 11 + Math.round(h));
  // grave dirt, rot and old blood soaked up from the hem
  for (let i = 0; i < 7; i++) { const x = cx + sway * 0.8 + (i - 3) * bw * 0.22, y = bot - 3 - (i * 5) % 13; ell(g, i % 2 ? 'rgba(58,40,24,.5)' : 'rgba(34,26,18,.45)', x, y, 2.6 + (i % 3), 2 + (i % 2)); }
  limb(g, 'rgba(46,10,8,.5)', cx - bw * 0.3, top + h * 0.5, cx - bw * 0.35 + sway * 0.4, bot - 8, 1.6);   // old stain running down the cloth
}
function pocongFace(g, cx, top, mood) { // cloth stretched over a gaunt skull: sunken sockets, pinprick eyes, a stitched slit of a mouth
  const fx = cx + 1, fy = top + 10;
  ell(g, 'rgba(22,22,20,.6)', fx, fy, 6.4, 9.6);
  const gr = g.createRadialGradient(fx, fy, 1, fx, fy, 9); gr.addColorStop(0, 'rgba(120,128,112,.5)'); gr.addColorStop(0.75, 'rgba(38,44,36,.7)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(fx, fy, 6.2, 9.4, 0, 0, 7); g.fill();
  limb(g, 'rgba(14,14,12,.6)', fx - 0.2, fy, fx - 0.6, fy + 4.2, 0.9);   // the nose, pressing through the cloth
  for (const ex of [fx - 2.7, fx + 2.7]) { ell(g, '#040405', ex, fy - 1.2, 2.3, 3.7); ell(g, GH.eye, ex, fy - 0.7, 0.85, 1.05); ell(g, '#ffd8c0', ex, fy - 0.9, 0.32, 0.4); const gl = g.createRadialGradient(ex, fy - 0.7, 0, ex, fy - 0.7, 5); gl.addColorStop(0, 'rgba(255,40,20,.22)'); gl.addColorStop(1, 'rgba(255,40,20,0)'); g.fillStyle = gl; g.fillRect(ex - 5, fy - 6, 10, 10); }
  ell(g, '#090305', fx, fy + 7, mood ? 2.3 : 1.6, mood ? 3.4 : 1.1);
  for (let i = -1; i <= 1; i++) limb(g, '#6e6c58', fx + i * 1.1, fy + (mood ? 4.2 : 5.8), fx + i * 1.1, fy + (mood ? 5.8 : 8), 0.5);   // stitches over the mouth
  limb(g, '#4a0a0a', fx + 0.8, fy + 8, fx + 1.3, fy + 16, 0.9); limb(g, GH.bloodL, fx + 0.8, fy + 8, fx + 1.3, fy + 11, 0.6);   // black fluid seeping from the mouth
}
function drawPocong(g, f) {
  const hop = [0, 6, 13, 6, 0, 0][f % 6], sway = [0, -2.2, -4, -2, 1.5, 2.4][f % 6], cx = 40, top = 13 - hop;
  ell(g, 'rgba(0,0,0,.45)', cx, EGY + 1, 15 - hop * 0.5, 3);
  g.save(); g.translate(cx, EGY); g.rotate((sway * 0.7) * D2R); g.translate(-cx, -EGY); shroud(g, cx, top, 30, 62, sway, hop); pocongFace(g, cx - 1, top, 0); g.restore();
  // pale bound arm hint pressing the shroud
  if (f % 6 === 2) { const hx = cx + 7, hy = top + 30; limb(g, 'rgba(70,74,62,.55)', cx + 2, top + 24, hx, hy, 2); limb(g, 'rgba(150,152,134,.7)', cx + 2, top + 24, hx, hy, 1.2); for (let i = -1; i <= 1; i++) limb(g, 'rgba(200,196,170,.75)', hx, hy, hx + 3 + i * 0.4, hy + 5 + i * 1.6, 0.6); }   // a thin hand pressing out through the cloth
}
function drawPocongAtk(g, f) {
  const t = f / 3, cx = 40 + t * 3, lean = 12 + t * 12;
  ell(g, 'rgba(0,0,0,.45)', cx + 4, EGY + 1, 14, 3);
  g.save(); g.translate(cx, EGY); g.rotate(lean * D2R); g.translate(-cx, -EGY); shroud(g, cx, 14, 30, 62, -4, 0); pocongFace(g, cx - 1, 14, 1);
  // the shroud rips open and two thin, grey, over-long arms reach out; the fingers are far too long
  for (const dy of [0, 8]) { const ay = 37 + dy, ex = cx + 36 + t * 5;
    strip(g, grad(g, cx, 0, ex, 0, [[0, GH.rotD], [1, '#7c8a74']]), [[cx + 6, ay], [cx + 20, ay + 1], [ex, ay + 4]], 3.4, 1.8);
    for (let i = 0; i < 4; i++) limb(g, '#cfc7a8', ex, ay + 4 + i * 0.7, ex + 9 + t * 2 + (i % 2), ay + 2 + i * 2.6, 0.8); }
  g.restore();
}
function drawKunti(g, f, atk) {
  // pontianak: a tall, thin woman in a stained white dress, hair to the ground, face never quite visible; the arms are too long, the neck is bent, the feet never touch the earth
  const ph = f / 6 * 6.283, bob = Math.sin(ph) * 2, sw = Math.sin(ph + 1) * 4, cx = 45, y = atk ? -1 : bob, tilt = atk ? 0 : Math.sin(ph * 0.5) * 1.6;
  ell(g, 'rgba(0,0,0,.28)', cx, EGY + 1, 9, 1.8);
  // the dress: a narrow shift that hangs from the shoulders and frays to rags well above the ground
  const hem = []; for (let i = 0; i < 9; i++) hem.push([cx - 11 + i * 2.75 + sw * (0.8 + (i % 3) * 0.12), 69 + y + ((i * 7) % 5) * 2.4]);
  poly(g, grad(g, 0, 30 + y, 0, 78 + y, [[0, '#cdccd2'], [0.5, 'rgba(168,168,182,.88)'], [1, 'rgba(110,110,128,.08)']]), [[cx - 6, 34 + y], [cx + 6, 34 + y], [cx + 9 + sw * 0.5, 52 + y]].concat(hem.slice().reverse(), [[cx - 9 + sw * 0.5, 52 + y]]));
  for (let i = 0; i < 7; i++) limb(g, 'rgba(70,72,88,.32)', cx - 6 + i * 2, 38 + y, cx - 9 + i * 3 + sw, 71 + y, 0.8);
  for (let i = 0; i < 5; i++) { const x = cx - 7 + i * 3.6, yy = 46 + i * 5 + y; const gr = g.createRadialGradient(x, yy, 0, x, yy, 4.5); gr.addColorStop(0, 'rgba(96,56,30,.6)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - 5, yy - 5, 10, 10); }   // grave-dirt stains
  limb(g, GH.blood, cx - 2, 40 + y, cx - 3.5, 66 + y, 2.4); limb(g, GH.bloodL, cx + 3.5, 41 + y, cx + 4.5, 57 + y, 1.1);   // blood down the front
  // hair: far longer than the body, hanging in thick wet ropes that nearly reach the ground
  const rr = srand(5);
  for (let i = 0; i < 12; i++) { const bx = cx - 8 + i * 1.5, wob = Math.sin(ph + i) * 2 + sw * 0.4; const pts = []; for (let k = 0; k < 9; k++) pts.push([bx + (i - 5.5) * k * 0.62 + wob * k * 0.16 + (atk ? -k * 1.4 : 0), 13 + y + k * 8.2]);
    strip(g, i % 3 ? '#07070c' : '#14141c', pts, 2.6, 0.4); }
  // arms: spindly, jointed too many times, far too long; the hands hang almost to the knees
  for (const s of [-1, 1]) { const sx = cx + s * 5, ex = cx + s * (atk ? 24 : 9), ey = (atk ? 31 : 50) + y + Math.sin(ph + s) * 2, hx = cx + s * (atk ? 42 : 12), hy = (atk ? 25 : 71) + y + (atk ? 0 : Math.sin(ph + s * 2) * 1.5);
    strip(g, grad(g, 0, ey, 0, hy, [[0, '#b2bab0'], [1, '#8a968a']]), [[sx, 39 + y], [ex, ey], [hx, hy]], 2.6, 1.5);
    limb(g, '#6f7a70', ex, ey, ex + s * 1.2, ey + 0.2, 2.2);   // an extra knobbly joint
    for (let i = -2; i <= 2; i++) { const ang = (s > 0 ? 0.35 : 2.8) + i * 0.3 + (atk ? -0.35 * s : 0.5 * s), L = 12 + Math.abs(i) * -1; limb(g, '#e6e1cf', hx, hy, hx + Math.cos(ang) * L, hy + Math.sin(ang) * L + 4, 0.7); } }
  // the head: slightly too long, tilted, behind a curtain of hair; only a sliver of grey face and two wrong eyes
  g.save(); g.translate(cx, 26 + y); g.rotate((tilt + (atk ? 0 : 5)) * D2R); g.translate(-cx, -(26 + y));
  limb(g, '#9aa498', cx, 33 + y, cx, 38 + y, 3);   // long thin neck
  ell(g, grad(g, cx - 6, 0, cx + 6, 0, [[0, '#7a867c'], [0.5, '#c0c9bd'], [1, '#8f9b92']]), cx, 24 + y, 6.4, 11.2);
  ell(g, 'rgba(40,52,44,.4)', cx - 3, 31 + y, 2.4, 5);
  for (const ex of [cx - 2.9, cx + 3.1]) { ell(g, '#030305', ex, 22 + y, 2.5, 4.4); ell(g, GH.eye, ex, 22.6 + y, 0.95, 1.5); const gl = g.createRadialGradient(ex, 22.6 + y, 0, ex, 22.6 + y, 6); gl.addColorStop(0, 'rgba(255,30,20,.32)'); gl.addColorStop(1, 'rgba(255,30,20,0)'); g.fillStyle = gl; g.fillRect(ex - 6, 15 + y, 12, 14); }
  ell(g, '#0c0407', cx, 31.5 + y, atk ? 3 : 1.7, atk ? 6.2 : 2.6); for (const x of [-1.4, 0, 1.4]) limb(g, '#d9d0b0', cx + x, 29.2 + y, cx + x, 31.4 + y + (atk ? 2.4 : 0), 0.6);
  limb(g, GH.bloodL, cx - 1.4, 34 + y, cx - 2, 45 + y, 0.9);
  poly(g, '#07070c', [[cx - 8, 28 + y], [cx - 8, 11 + y], [cx, 7 + y], [cx + 8, 11 + y], [cx + 8, 28 + y], [cx + 5, 18 + y], [cx + 2.4, 27 + y], [cx + 0.8, 16 + y], [cx - 1.6, 24 + y], [cx - 3.6, 15 + y], [cx - 6, 25 + y]]);   // the parting that hides most of her face
  g.restore();
}
function drawPenanggal(g, f, atk) { // penanggalan: a woman's head floating free of her body, the neck torn open, lungs, stomach and a long ribbon of intestine trailing beneath it
  const ph = f / 6 * 6.283, bob = Math.sin(ph) * 2.4, cx = 45, hy = 25 + bob, wig = Math.sin(ph * 0.5) * 1.5;
  ell(g, 'rgba(0,0,0,.25)', cx, EGY + 1, 8, 1.6);
  // a thin trailing glow of marsh light: penanggal are seen as a drifting light at night
  const gl0 = g.createRadialGradient(cx, hy + 6, 0, cx, hy + 6, 36); gl0.addColorStop(0, 'rgba(255,200,120,.12)'); gl0.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = gl0; g.fillRect(cx - 36, hy - 30, 72, 72);
  for (let i = 0; i < 4; i++) { const bx = cx - 5 + i * 3.2, pts = []; for (let k = 0; k < 9; k++) pts.push([bx + Math.sin(ph + i * 1.3 + k * 0.7) * (1.6 + k * 0.8) - (atk ? k * 1.1 : 0), hy + 12 + k * 6.2]);   // long, wet, pale intestine
    strip(g, i % 2 ? '#6e1420' : '#a85468', pts, 2.6, 1); }
  limb(g, '#d4cdb0', cx + wig * 0.3, hy + 11, cx + 1 + wig, hy + 27, 1.2); for (let i = 0; i < 5; i++) limb(g, '#cfc7aa', cx - 2 + wig * 0.3, hy + 14 + i * 2.6, cx + 3 + wig * 0.3, hy + 14 + i * 2.6, 0.6);   // a string of exposed vertebrae
  ell(g, '#6a2230', cx - 4, hy + 27, 3.6, 5.6); ell(g, '#8c3c4a', cx + 4.5, hy + 24, 3.2, 5);   // the lungs, thin and shrunken
  const rr = srand(9);
  for (let i = 0; i < 13; i++) { const bx = cx - 9 + i * 1.5, pts = []; for (let k = 0; k < 8; k++) pts.push([bx + (i - 6) * k * 0.44 + Math.sin(ph + i) * k * 0.55, hy - 5 + k * 6.6]); strip(g, '#0a0a10', pts, 2.4, 0.4); }   // hair streaming down behind
  ell(g, grad(g, cx - 8, 0, cx + 8, 0, [[0, '#8c988e'], [0.5, '#c6cfc2'], [1, '#96a298']]), cx, hy, 7.6, 10.6);   // narrow, slightly long face
  for (const ex of [cx - 3.2, cx + 3.2]) { ell(g, '#030305', ex, hy - 2, 2.4, 3.8); ell(g, GH.eye, ex, hy - 1.5, 1, 1.3); const gl = g.createRadialGradient(ex, hy - 1.5, 0, ex, hy - 1.5, 6); gl.addColorStop(0, 'rgba(255,30,20,.34)'); gl.addColorStop(1, 'rgba(255,30,20,0)'); g.fillStyle = gl; g.fillRect(ex - 6, hy - 8, 12, 12); }
  ell(g, '#0c0407', cx, hy + 5.4, atk ? 3.6 : 2, atk ? 5.6 : 1.8); for (const x of [-1.5, 0, 1.5]) limb(g, '#e6dcb8', cx + x, hy + 3.2, cx + x, hy + 5.8, 0.6);
  limb(g, GH.bloodL, cx - 1.6, hy + 9, cx - 2.2, hy + 17, 0.9); limb(g, GH.bloodL, cx + 1.6, hy + 9, cx + 2.2, hy + 20, 0.8);
  limb(g, '#2a0508', cx - 5.5, hy + 8, cx + 5.5, hy + 9, 1.8);   // the torn, ragged neck
}
function drawGrabber(g, f, state) {
  const cx = 40;
  if (state === 'dirt') { for (let i = 0; i < 7; i++) { ell(g, GH.mud, cx - 16 + i * 5.4, EGY - 1 - (i % 2) * 2, 4.5, 2 + (i % 3)); ell(g, '#51402e', cx - 17 + i * 5.4, EGY - 2.5 - (i % 2) * 2, 2.5, 1.2); }
    for (const q of [[-2, -3, -12], [2, 4, -10], [-6, -7, -8]]) limb(g, '#cfc7a8', cx + q[0], EGY - 3, cx + q[1], EGY + q[2], 0.9);   // fingertips and a scrap of cloth poking up through the soil
    poly(g, '#8a8672', [[cx + 5, EGY - 2], [cx + 7, EGY - 9], [cx + 10, EGY - 2]]); return; }
  const rise = state === 'rise' ? Math.min(1, f / 4) : 1, hh = 62 * rise, top = EGY - hh;
  ell(g, '#050403', cx, EGY, 15, 3.4); ell(g, GH.mud, cx - 15, EGY - 1, 4.5, 2.4); ell(g, GH.mud, cx + 15, EGY - 1, 5, 3);
  g.save(); g.beginPath(); g.rect(0, 0, 80, EGY + 1); g.clip();
  const sway = state === 'hold' ? Math.sin(f * 1.8) * 2.4 : 0;
  shroud(g, cx, top, 28, 62, sway, 0); pocongFace(g, cx - 1, top, state === 'hold' ? 1 : 0);
  if (rise > 0.55) for (const s of [-1, 1]) { const ex = cx + s * (state === 'hold' ? 5 : 14), ey = top + (state === 'hold' ? 38 : 28), hx = ex + s * (state === 'hold' ? -2 : 10), hy = ey + (state === 'hold' ? 4 : 6);
    strip(g, grad(g, 0, top + 10, 0, ey, [[0, GH.rot], [1, '#7a8a74']]), [[cx + s * 8, top + 18], [ex, ey - 6], [hx, hy]], 3.8, 2.2);   // thin, grey, rotted arm
    for (let i = -2; i <= 2; i++) limb(g, '#d4ccae', hx, hy, hx + s * (6 + (state === 'hold' ? -s * 3 : 0)) + i * 0.6, hy + 4 + i * 2.8, 0.9); }
  g.restore();
}
function drawBoss(g, f, mode) { // Pocong Agung: the same bound corpse, but tall and starved, with a stretched jaw and a rusted crown; the shroud has rotted away over the ribcage
  const cx = 62, ph = f / 8 * 6.283, bob = mode === 'walk' ? Math.abs(Math.sin(ph)) * 4 : Math.sin(ph) * 1.6, sw = Math.sin(ph) * 3, lunge = mode === 'slam' ? [0, 8, 16, 20, 10, 3][f % 6] : 0;
  ell(g, 'rgba(0,0,0,.5)', cx, EGY + 14, 24, 4);
  g.save(); g.translate(0, 14 - bob);
  for (let i = 0; i < 6; i++) { const x = cx - 32 + i * 13, pts = []; for (let k = 0; k < 7; k++) pts.push([x + Math.sin(ph + i + k * 0.7) * 5, 70 - k * 13]); strip(g, 'rgba(25,25,35,.45)', pts, 5, 0.6); }   // dark aura wisps rising behind
  shroud(g, cx, -4, 44, 82, sw * 1.2, 0);
  // the cloth has split over the chest: exposed grey ribs and a hollow belly
  poly(g, GH.rotD, [[cx - 9, 40], [cx + 8, 39], [cx + 11, 58], [cx + 1, 64], [cx - 9, 58]]); poly(g, '#101310', [[cx - 6, 43], [cx + 5, 42], [cx + 7, 55], [cx - 5, 56]]);
  for (let i = 0; i < 5; i++) { limb(g, '#d9d2b4', cx - 7, 44 + i * 3.4, cx + 8, 43 + i * 3.4, 1); limb(g, 'rgba(0,0,0,.45)', cx - 7, 45.2 + i * 3.4, cx + 8, 44.2 + i * 3.4, 0.5); }
  limb(g, '#d9d2b4', cx + 0.5, 40, cx + 0.8, 58, 1.2);   // breastbone
  for (const s of [-1, 1]) for (let k = 0; k < 6; k++) ell(g, '#555', cx + s * (11 + k * 3.2), 26 + k * 6 + sw, 2.4, 1.5, s * 0.6);   // rusted chains binding it
  // face: a long dead face, the jaw dislocated and hanging
  ell(g, GH.void, cx + 2, 12, 13, 21); const fg = g.createRadialGradient(cx + 2, 14, 2, cx + 2, 14, 18); fg.addColorStop(0, 'rgba(96,108,90,.9)'); fg.addColorStop(0.65, 'rgba(32,42,34,.95)'); fg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = fg; g.beginPath(); g.ellipse(cx + 2, 12, 11.5, 19, 0, 0, 7); g.fill();
  for (const ex of [cx - 4, cx + 8]) { ell(g, '#050507', ex, 8, 3.6, 6.6); ell(g, '#ff1a10', ex, 8.6, 1.9, 2.6); ell(g, '#ffe0a0', ex, 8.2, 0.8, 1.1); const gl = g.createRadialGradient(ex, 8.4, 0, ex, 8.4, 11); gl.addColorStop(0, 'rgba(255,30,20,.4)'); gl.addColorStop(1, 'rgba(255,30,20,0)'); g.fillStyle = gl; g.fillRect(ex - 11, -4, 22, 24); }
  limb(g, '#10140f', cx - 8, 0, cx - 1, 2.6, 1.5); limb(g, '#10140f', cx + 12, 0, cx + 5, 2.6, 1.5);
  const open = mode === 'spit' ? 8 : 4; ell(g, '#0a0204', cx + 2, 25 + open * 0.5, 6.5, 4 + open); ell(g, '#3a0608', cx + 2, 27 + open, 4.2, 2 + open * 0.4);   // jaw hanging open, even at rest
  for (let i = -3; i <= 3; i++) { limb(g, '#d4c9a0', cx + 2 + i * 1.8, 22 + open * 0.2, cx + 2 + i * 1.8, 25.5 + open * 0.2 + Math.abs(i) % 2, 0.8); limb(g, '#d4c9a0', cx + 2 + i * 1.8, 26 + open, cx + 2 + i * 1.8, 29 + open - Math.abs(i) % 2, 0.8); }
  limb(g, GH.bloodL, cx - 3, 30, cx - 4, 58, 1.4); limb(g, GH.bloodL, cx + 7, 30, cx + 8, 50, 1);
  poly(g, '#6a5a22', [[cx - 9, -1], [cx - 6, -10], [cx - 2.5, -2], [cx + 2, -12], [cx + 5, -2], [cx + 9, -10], [cx + 12, -1]]);   // rusted crown
  // arms: starved and far too long; the hands reach past the knees, fingers like roots
  for (const s of [-1, 1]) { const sx = cx + s * 15, ex = cx + s * (30 + lunge * (s > 0 ? 0.6 : 0.1)), ey = 40 + (mode === 'slam' ? -lunge * 1.4 + (f % 6 >= 3 ? 40 : 0) : sw * s), hx = ex + s * 9, hy = ey + 18;
    strip(g, grad(g, 0, 30, 0, hy, [[0, '#7e8c78'], [1, '#56634f']]), [[sx, 31], [ex, ey], [hx, hy]], 5.4, 2.6); ell(g, GH.rotD, hx, hy, 3, 3);
    for (let i = -2; i <= 2; i++) limb(g, '#d9d1b0', hx, hy, hx + s * (6 + Math.abs(i) * 0.6), hy + 10 + i * 2.2, 0.9); }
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
