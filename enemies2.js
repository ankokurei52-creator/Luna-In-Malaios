// ===== Stage 2 + 3 ghosts: tuyul, nenek kebayan, hantu galah (feet + hands), hantu raya, polong, red kuntilanak =====
// Same painterly gradient style as enemies.js, each silhouette and palette clearly different.
const G2 = { skin: '#7f9a7a', skinL: '#a9c0a2', skinD: '#46594a', kebaya: '#6a2a4a', kebayaD: '#341428', batik: '#8a6a3a', hair: '#c9c9d2', fur: '#16141c', furL: '#2c2838', glass: '#8fd8c8', red: '#c01024', redD: '#6a0614', redL: '#ff3a4a' };
function glowEye(g, x, y, r, col) { const gl = g.createRadialGradient(x, y, 0, x, y, r * 4); gl.addColorStop(0, col || 'rgba(255,40,20,.55)'); gl.addColorStop(1, 'rgba(255,40,20,0)'); g.fillStyle = gl; g.fillRect(x - r * 4, y - r * 4, r * 8, r * 8); ell(g, '#ff2a1a', x, y, r, r * 1.1); ell(g, '#ffe0a0', x, y - 0.2, r * 0.4, r * 0.45); }

// ---- tuyul: a dead infant's spirit kept as a servant: tiny, bald, grey-green and wasted, a swollen head and belly on matchstick limbs, huge unblinking eyes ----
function drawTuyul(g, f, mode) {
  const cx = 30, ph = f / 4 * 6.283, hop = mode === 'walk' ? Math.abs(Math.sin(ph)) * 6 : 0, y = 54 - hop, cl = mode === 'cling', sw = Math.sin(ph) * 3;
  ell(g, 'rgba(0,0,0,.4)', cx, 58, 8 - hop * 0.4, 1.8);
  for (const s of [-1, 1]) { const kx = cx + s * (cl ? 6 : 3.4) + (mode === 'walk' ? sw * s * 0.5 : 0), fx = cx + s * (cl ? 10 : 5) + (mode === 'walk' ? sw * s : 0), fy = y + (cl ? -2 : 4) + hop * 0.2;   // legs: bent, rickety sticks
    limb(g, G2.skinD, cx + s * 2.6, y - 9, kx, y - 3, 1.7); limb(g, G2.skinD, kx, y - 3, fx, fy, 1.5); limb(g, '#cfc9a8', fx, fy, fx + s * 2.4, fy + 0.6, 0.9); }
  ell(g, G2.skin, cx, y - 13, 5.2, 6.4);   // narrow chest
  ell(g, grad(g, cx - 8, 0, cx + 8, 0, [[0, G2.skinD], [0.5, '#8aa384'], [1, G2.skin]]), cx, y - 8, 6.2, 5);   // swollen, taut belly
  for (let i = 0; i < 3; i++) limb(g, 'rgba(30,50,36,.5)', cx - 4, y - 16 + i * 1.8, cx + 4, y - 16 + i * 1.8, 0.6);   // ribs
  poly(g, '#5a3220', [[cx - 5, y - 4], [cx + 5, y - 4], [cx + 3, y + 1], [cx - 3, y + 1]]);   // rag loincloth
  for (const s of [-1, 1]) { const hx = cx + s * (cl ? 11 : 9) + (mode === 'walk' ? -sw * s * 0.7 : 0), hy = y - (cl ? 38 : 8) + (mode === 'walk' ? sw * 0.4 : 0);   // arms: long, thin, ending in claws
    limb(g, G2.skin, cx + s * 4, y - 15, cx + s * 8, y - (cl ? 26 : 12), 1.6); limb(g, G2.skin, cx + s * 8, y - (cl ? 26 : 12), hx, hy, 1.4); for (let i = -1; i <= 1; i++) limb(g, '#d8d8c0', hx, hy, hx + s * 2.4 + i * 1.3, hy - (cl ? 4 : -4) + Math.abs(i), 0.7); }
  limb(g, G2.skinD, cx, y - 20, cx, y - 23, 3);   // thin neck
  ell(g, grad(g, cx - 11, 0, cx + 11, 0, [[0, G2.skinD], [0.45, G2.skinL], [1, G2.skin]]), cx, y - 31, 10.4, 12);   // oversized, slightly lopsided skull
  ell(g, 'rgba(255,255,255,.18)', cx - 4, y - 38, 3.4, 2.6);
  for (let i = 0; i < 4; i++) limb(g, 'rgba(40,70,56,.45)', cx - 5 + i * 3, y - 40, cx - 4 + i * 3, y - 34, 0.6);   // veins under the scalp
  for (const s of [-1, 1]) { ell(g, '#050505', cx + s * 4.6, y - 30, 3.5, 4.4); glowEye(g, cx + s * 4.6, y - 30, 1.5); }   // huge black eyes
  poly(g, G2.skin, [[cx - 10, y - 32], [cx - 15, y - 36], [cx - 9, y - 28]]); poly(g, G2.skin, [[cx + 10, y - 32], [cx + 15, y - 36], [cx + 9, y - 28]]);
  ell(g, '#1a0408', cx, y - 23, mode === 'atk' ? 3.4 : 1.8, mode === 'atk' ? 3.2 : 0.9); for (const x of [-1.2, 1.2]) limb(g, '#fff', cx + x, y - 24.2, cx + x, y - 22.6, 0.6);
}
// ---- nenek kebayan: a bent, ancient witch in a faded kebaya and batik, sparse white hair, hands like claws, a gnarled staff ----
function drawNenek(g, f, mode) {
  const ph = f / 6 * 6.283, bob = Math.sin(ph) * 1.2, cx = 45, cast = mode === 'cast', y = bob, lean = cast ? 3 : 8;
  ell(g, 'rgba(0,0,0,.4)', cx, EGY + 1, 11, 2.2);
  for (let i = 0; i < 8; i++) { const bx = cx + 4 + i * 0.9, pts = []; for (let k = 0; k < 8; k++) pts.push([bx - 4 - k * 2.4 + Math.sin(ph + i + k) * 1.4 + (cast ? -k : 0), 21 + y + k * 8.4]); strip(g, i % 2 ? '#d8d8e0' : '#9a9aa8', pts, 1.8, 0.3); }   // thin, stringy hair
  poly(g, grad(g, cx - 12, 0, cx + 12, 0, [[0, G2.kebayaD], [0.5, G2.batik], [1, '#3a2c18']]), [[cx - 6, 48 + y], [cx + 6, 48 + y], [cx + 12, 77], [cx - 11, 77]]);   // narrow batik wrap
  for (let i = 0; i < 4; i++) limb(g, 'rgba(40,24,10,.55)', cx - 8 + i * 5, 52 + y, cx - 9 + i * 5.6, 75, 1);
  poly(g, grad(g, cx - 9, 0, cx + 9, 0, [[0, G2.kebayaD], [0.5, G2.kebaya], [1, G2.kebayaD]]), [[cx - 5 - lean * 0.3, 28 + y], [cx + 6, 28 + y], [cx + 7, 52 + y], [cx - 7, 52 + y]]);
  poly(g, 'rgba(255,220,160,.4)', [[cx - 1.4, 29 + y], [cx + 2, 29 + y], [cx + 0.6, 50 + y]]);
  ell(g, G2.kebayaD, cx - 6, 31 + y, 7, 8.4);   // the hunched hump
  limb(g, 'rgba(0,0,0,.4)', cx - 7, 36 + y, cx - 5, 47 + y, 0.8);
  const sx = cx + 19 + (cast ? 6 : 0); limb(g, '#4a3220', sx, 18 + y, sx - 3, 77, 2.2); limb(g, '#6a4a30', sx - 1, 24 + y, sx + 2, 30 + y, 1.4); ell(g, '#5a4028', sx, 16 + y, 3.4, 3.4);   // twisted staff
  if (cast) { const gl = g.createRadialGradient(sx, 14 + y, 0, sx, 14 + y, 14); gl.addColorStop(0, 'rgba(190,255,150,.95)'); gl.addColorStop(1, 'rgba(60,200,80,0)'); g.fillStyle = gl; g.fillRect(sx - 16, y - 2, 32, 32); }
  limb(g, G2.skin, cx + 4, 33 + y, sx - 1, cast ? 28 + y : 40 + y, 2.4); limb(g, G2.skin, cx - 3, 34 + y, cx + 10, cast ? 24 + y : 47 + y, 2.2);
  for (let i = -2; i <= 2; i++) limb(g, '#cfc9a0', sx, 29 + y, sx + 4.5, 26 + y + i * 2.2, 0.7);   // long clawed fingers
  ell(g, grad(g, cx - 7, 0, cx + 7, 0, [[0, G2.skinD], [0.5, '#a8b49a'], [1, G2.skin]]), cx + 3, 21 + y, 6.4, 10);   // narrow, skull-like face
  ell(g, 'rgba(30,40,30,.45)', cx + 1, 25 + y, 2.4, 4); ell(g, 'rgba(30,40,30,.4)', cx + 6, 24 + y, 1.6, 3.4);   // sunken cheeks
  poly(g, '#8a9880', [[cx + 8, 21 + y], [cx + 14, 27 + y], [cx + 8, 26 + y]]);   // hooked nose
  for (const ex of [cx - 0.5, cx + 6]) { ell(g, '#0a0606', ex, 19 + y, 2.2, 3); glowEye(g, ex, 19 + y, 1, 'rgba(120,255,90,.5)'); }
  limb(g, '#2c3326', cx - 3, 15 + y, cx + 2, 16.4 + y, 1); limb(g, '#2c3326', cx + 4, 16.4 + y, cx + 9, 15 + y, 1);
  ell(g, '#3a0608', cx + 3, 27.5 + y, cast ? 3 : 2.4, cast ? 2.8 : 1.4); limb(g, '#c0102a', cx + 1, 27 + y, cx + 5, 27 + y, 1);   // betel-red mouth
  for (let i = 0; i < 6; i++) limb(g, '#4a5040', cx - 2 + i * 1.8, 14 + y + (i % 2), cx - 2 + i * 1.8, 19 + y, 0.5);
  ell(g, '#e0e0e8', cx + 2, 11 + y, 6.4, 3.6);   // thin hair knot
}
// ---- polong: a small spirit shut inside a bottle, kept by a master to attack people; a thin, wizened fetus curled in murky liquid, glowing a sick green ----
function drawPolong(g, f, scream) {
  const ph = f / 6 * 6.283, bob = Math.sin(ph) * 3, cx = 45, y = 40 + bob;
  const gl = g.createRadialGradient(cx, y, 2, cx, y, 40); gl.addColorStop(0, scream ? 'rgba(120,255,120,.5)' : 'rgba(90,230,160,.3)'); gl.addColorStop(1, 'rgba(60,200,120,0)'); g.fillStyle = gl; g.fillRect(cx - 40, y - 40, 80, 80);
  ell(g, 'rgba(0,0,0,.25)', cx, EGY + 1, 7, 1.6);
  poly(g, 'rgba(150,215,200,.72)', [[cx - 2.6, y - 32], [cx + 2.6, y - 32], [cx + 2.6, y - 20], [cx + 11, y - 6], [cx + 11, y + 16], [cx - 11, y + 16], [cx - 11, y - 6], [cx - 2.6, y - 20]]);   // narrow-necked bottle
  poly(g, 'rgba(40,110,90,.65)', [[cx - 11, y - 2], [cx + 11, y - 2], [cx + 11, y + 16], [cx - 11, y + 16]]);   // murky liquid
  ell(g, '#6a4a2a', cx, y - 33, 4, 2.6); limb(g, 'rgba(255,255,255,.5)', cx - 8, y - 3, cx - 8, y + 10, 1.6);
  limb(g, '#7a4a52', cx + 1, y - 22, cx + 4, y - 14, 0.8);   // the umbilical cord floating up toward the cork
  ell(g, '#2a6a4a', cx, y + 5, 4.6, 6.6); ell(g, '#3a8a5a', cx - 1, y - 3.5, 4.6, 5.2);   // a curled, shrivelled body
  limb(g, '#2a6a4a', cx + 3, y + 8, cx + 6, y + 13, 1.2); limb(g, '#2a6a4a', cx - 3, y + 9, cx - 6, y + 13, 1.2);
  for (const s of [-1, 1]) glowEye(g, cx - 1 + s * 2, y - 3.5, 1, 'rgba(255,60,40,.5)');
  ell(g, '#0a0204', cx - 1, y + 0.5, scream ? 2.2 : 1, scream ? 3 : 0.8);
  for (const s of [-1, 1]) { limb(g, '#3a8a5a', cx + s * 3.6, y + 2, cx + s * (scream ? 9.5 : 7), y + (scream ? -3 : 6), 1); for (let i = -1; i <= 1; i++) limb(g, '#7fc09a', cx + s * (scream ? 9.5 : 7), y + (scream ? -3 : 6), cx + s * (scream ? 11.5 : 9) + i * 0.6, y + (scream ? -6 : 8) + i * 1.4, 0.5); }   // tiny hands pressed to the glass
  for (let i = 0; i < 3; i++) { const bx = cx - 5 + i * 5, by = y + 14 - ((f * 3 + i * 5) % 14); ell(g, 'rgba(220,255,240,.7)', bx, by, 1, 1); }
  if (scream) for (let r = 0; r < 3; r++) { g.strokeStyle = 'rgba(130,255,140,' + (0.5 - r * 0.14) + ')'; g.lineWidth = 1.4; g.beginPath(); g.arc(cx, y, 18 + r * 7, -2.4, -0.7); g.stroke(); }
}
// ---- hantu raya: the great jungle spirit; here a tall, gaunt, long-limbed thing of black fur, moss and bone, with a deer-like skull, antlers and arms that drag below its knees ----
function drawRaya(g, f, mode) {
  const ph = f / 6 * 6.283, cx = 60, roar = mode === 'roar', atk = mode === 'atk', bob = mode === 'walk' ? Math.abs(Math.sin(ph)) * 3 : Math.sin(ph) * 1.2, sw = Math.sin(ph) * 5;
  ell(g, 'rgba(0,0,0,.5)', cx, 96, 18, 3);
  g.save(); g.translate(0, -bob);
  for (const s of [-1, 1]) { const kx = cx + s * 7 + sw * s * 0.3, fx = cx + s * 9 + sw * s * 0.6;   // long, backward-bending legs
    limb(g, G2.fur, cx + s * 5, 62, kx, 80, 5); limb(g, G2.fur, kx, 80, fx, 94, 3.6); ell(g, G2.furL, fx + s * 1.5, 95, 4.4, 2); for (let i = 0; i < 3; i++) limb(g, '#cfc8a8', fx + s * 2, 95, fx + s * (4 + i * 1.4), 97, 0.8); }
  poly(g, grad(g, cx - 14, 0, cx + 14, 0, [[0, '#0c0a12'], [0.5, G2.furL], [1, '#0c0a12']]), [[cx - 7, 34], [cx + 7, 34], [cx + 12, 52], [cx + 8, 70], [cx - 8, 70], [cx - 12, 52]]);   // narrow torso
  for (let i = 0; i < 14; i++) { const x = cx - 11 + i * 1.7, y0 = 40 + (i * 7) % 24; limb(g, i % 2 ? '#201c2a' : '#08060c', x, y0, x - 1 + (i % 3), y0 + 9, 1); }
  for (let i = 0; i < 5; i++) limb(g, 'rgba(210,200,170,.55)', cx - 8 + i * 0.4, 42 + i * 4.6, cx + 8 - i * 0.4, 42 + i * 4.6, 1.1);   // ribs showing through the fur
  for (let i = 0; i < 4; i++) ell(g, 'rgba(70,110,60,.5)', cx - 8 + i * 5.4, 44 + (i % 2) * 14, 3.6, 2);   // moss
  const reach = atk ? 30 : 8;   // arms: very long, two joints, ending in tall claws
  for (const s of [-1, 1]) { const ex = cx + s * (22 + (atk ? (s > 0 ? 12 : 0) : 0)), ey = 58 + (atk ? -8 : sw * s * 0.4), hx = cx + s * (28 + reach * (s > 0 ? 1 : 0.2)), hy = atk ? 52 + (f % 4) * 8 : 92 + sw * s * 0.5;
    strip(g, G2.fur, [[cx + s * 10, 40], [ex, ey], [hx, hy]], 5.4, 2.8); ell(g, G2.furL, hx, hy, 3.4, 3); for (let i = -2; i <= 2; i++) limb(g, '#d8d0b0', hx, hy + 1, hx + s * (3 + i * 0.8), hy + 11 + (atk ? 3 : 0) + Math.abs(i) * -1.4, 1.2); }
  // head: a long deer-like skull with antlers and a lipless jaw
  ell(g, G2.fur, cx, 27, 9.4, 12.6); ell(g, 'rgba(60,50,80,.55)', cx - 3, 22, 4.4, 6.4);
  poly(g, '#cfc8a8', [[cx - 4, 34], [cx + 4, 34], [cx + 3, 44], [cx - 3, 44]]);   // the long muzzle
  for (const s of [-1, 1]) { limb(g, '#d8d0b0', cx + s * 6, 17, cx + s * 14, 2, 2); limb(g, '#d8d0b0', cx + s * 10, 9, cx + s * 18, 10, 1.4); limb(g, '#d8d0b0', cx + s * 12, 4, cx + s * 16, -7, 1.4); limb(g, '#d8d0b0', cx + s * 14, 7, cx + s * 14, -2, 1); }
  for (const s of [-1, 1]) { ell(g, '#000', cx + s * 4.8, 25, 3.4, 4.2); glowEye(g, cx + s * 4.8, 25, 1.9); }
  ell(g, '#08020a', cx, 38, roar ? 5.4 : 3.2, roar ? 8 : 4.4); for (let i = -2; i <= 2; i++) { limb(g, '#e6dcb8', cx + i * 1.5, 33.6, cx + i * 1.5, 37 + Math.abs(i) % 2 + (roar ? 1 : 0), 0.8); if (roar) limb(g, '#e6dcb8', cx + i * 1.5, 46, cx + i * 1.5, 43 - Math.abs(i) % 2, 0.8); }
  if (roar) for (let r = 0; r < 3; r++) { g.strokeStyle = 'rgba(255,70,50,' + (0.5 - r * 0.13) + ')'; g.lineWidth = 2; g.beginPath(); g.arc(cx, 38, 14 + r * 9, -0.9, 0.9); g.stroke(); g.beginPath(); g.arc(cx, 38, 14 + r * 9, Math.PI - 0.9, Math.PI + 0.9); g.stroke(); }
  g.restore();
}
// ---- red kuntilanak (stage 3 boss): the kuntilanak silhouette re-coloured through a blood palette (black-maroon hair, crimson blood-soaked dress, pale rose skin),
//      with blood streaming from her eyes, mouth and hem and dripping off her fingertips. Her aura is drawn live in render.js (drawRKuntiAura). ----
const RK_MAP = [[0, 10, 1, 4], [.18, 46, 4, 14], [.4, 112, 10, 28], [.62, 176, 26, 44], [.82, 226, 92, 96], [1, 255, 196, 190]];   // luminance -> colour
function drawRedKunti(g, f, mode) {
  const atk = mode === 'spit' || mode === 'plunge' || mode === 'sumn', t = mk(90, 90, gg => drawKunti(gg, f, atk));
  const tg = t.getContext('2d'), id = tg.getImageData(0, 0, 90, 90), d = id.data;
  for (let i = 0; i < d.length; i += 4) { if (!d[i + 3]) continue; const l = (0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2]) / 255; let k = 1; while (k < RK_MAP.length - 1 && l > RK_MAP[k][0]) k++;
    const a = RK_MAP[k - 1], b = RK_MAP[k], u = Math.max(0, Math.min(1, (l - a[0]) / (b[0] - a[0]))); d[i] = a[1] + (b[1] - a[1]) * u; d[i + 1] = a[2] + (b[2] - a[2]) * u; d[i + 2] = a[3] + (b[3] - a[3]) * u; }
  tg.putImageData(id, 0, 0);
  const c = mk(90, 90, gg => { gg.drawImage(t, 0, 0); gg.globalCompositeOperation = 'source-atop'; const bg = gg.createLinearGradient(0, 34, 0, 80); bg.addColorStop(0, 'rgba(150,0,18,0)'); bg.addColorStop(1, 'rgba(110,0,12,.62)'); gg.fillStyle = bg; gg.fillRect(0, 0, 90, 90); }); // dress soaked darker toward the hem
  const ph6 = f / 6 * 6.283, cx = 45, y = atk ? -1 : Math.sin(ph6) * 2.2, sw = Math.sin(ph6 + 1) * 4, k = f / (mode === 'idle' || mode === 'walk' ? 8 : 4), r = srand(31);
  g.save(); g.drawImage(c, 0, 0);
  for (let i = 0; i < 11; i += 3) { const bx = cx - 9 + i * 1.8; limb(g, 'rgba(200,24,48,.5)', bx, 14 + y, bx + (i - 5) * 6.3, 71 + y, 0.6); }   // crimson sheen on the black hair
  for (let i = 0; i < 18; i++) { const x = cx - 13 + r() * 26, yy = 38 + r() * 38 + y, rad = 0.7 + r() * 1.9; ell(g, 'rgba(105,0,14,.78)', x, yy, rad, rad * 0.8); if (r() > 0.4) limb(g, 'rgba(150,0,22,.65)', x, yy, x + (r() - .5) * 1.6, yy + 3 + r() * 8, 0.8); }   // splatter + runs on the dress
  limb(g, '#7a0010', cx - 1, 10 + y, cx - 1.4, 27 + y, 1.7); limb(g, 'rgba(235,50,66,.7)', cx - 1.2, 10 + y, cx - 1.5, 27 + y, 0.6);   // gash running down the forehead
  limb(g, '#6a000c', cx, 32 + y, cx + 0.6, 60 + y, 3.4); limb(g, '#d01028', cx, 32 + y, cx + 0.6, 60 + y, 1.5); ell(g, '#9a0818', cx + 0.6, 56 + y, 4.2, 2.6);   // blood pouring from the mouth
  for (const s of [-1, 1]) { limb(g, '#7a0010', cx + s * 3.6, 25 + y, cx + s * 4.6, 57 + y, 2.2); limb(g, '#ff3a4a', cx + s * 3.6, 25 + y, cx + s * 4.6, 57 + y, 0.8); glowEye(g, cx + s * 3.5, 22.6 + y, 2.4, 'rgba(255,0,0,.9)'); }   // bleeding eyes
  for (let i = 0; i < 6; i++) { const x = cx - 13 + i * 5.2 + sw * 0.8, p = (k + i / 6) % 1, L = 2 + p * 11, yy = 74 + y; g.globalAlpha = 1 - p * 0.55; limb(g, '#b0102a', x, yy, x, yy + L, 1.1); ell(g, '#e0243c', x, yy + L + 0.8, 1.1, 1.5); }   // blood dripping off the hem
  for (const s of [-1, 1]) { const hx = cx + s * (atk ? 36 : 17), hy = (atk ? 28 : 62) + y; for (let j = 0; j < 3; j++) { const p = (k + j / 3 + (s > 0 ? 0.2 : 0.55)) % 1, x = hx + j * 1.6 - 1.6; g.globalAlpha = 1 - p * 0.7; limb(g, '#c01028', x, hy + 3, x, hy + 3 + p * 6, 0.8); ell(g, '#ee2a40', x, hy + 3 + p * 14, 0.9, 1.3); } }   // fingertips dripping
  g.globalAlpha = 1;
  if (mode === 'plunge') { g.strokeStyle = 'rgba(255,60,70,.55)'; g.lineWidth = 2; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(30 + i * 10, 0); g.lineTo(30 + i * 10, 30); g.stroke(); } }
  g.restore();
}
// ---- hantu galah: only its legs (below the frame) and its two huge hands are ever visible ----
function drawGalahFoot(g) { // hantu galah: a giant stilt-legged ghost; a single bone-thin shin runs up off the top of the screen, ending in a long splayed foot
  poly(g, grad(g, 20, 0, 140, 0, [[0, '#3a3d4a'], [0.5, '#7a7e8e'], [1, '#34364a']]), [[70, 0], [90, 0], [92, 400], [128, 446], [150, 520], [14, 520], [38, 446], [68, 400]]);
  for (let i = 0; i < 34; i++) limb(g, 'rgba(20,20,30,.4)', 72 + (i * 11) % 18, (i * 37) % 380, 70 + (i * 13) % 22, 40 + (i * 53) % 400, 1.1);
  for (let i = 0; i < 5; i++) { ell(g, '#8a8e9c', 26 + i * 28, 516, 12, 7); ell(g, '#d8d0b0', 26 + i * 28, 522, 9, 3.4); }   // long toenails
  limb(g, 'rgba(200,190,160,.5)', 76, 20, 76, 400, 1.6); limb(g, 'rgba(200,190,160,.4)', 86, 20, 86, 400, 1.2);
  for (let k = 0; k < 12; k++) ell(g, '#2a2a38', 80, 30 + k * 32, 11, 2.4);   // the bone ridge, joint by joint
}
function drawGalahHand(g, mode) { // an over-long, grey, half-rotted hand: 'open' (reaching) or 'fist' (smashing); the fingers are too many-jointed
  const fist = mode === 'fist';
  poly(g, grad(g, 0, 0, 120, 0, [[0, '#4a4e5c'], [1, '#868a9a']]), [[0, 66], [50, 58], [fist ? 96 : 100, fist ? 50 : 44], [fist ? 96 : 100, fist ? 104 : 114], [50, 108], [0, 102]]);
  for (let i = 0; i < 4; i++) { const fy = fist ? 52 + i * 14 : 46 + i * 19; strip(g, '#7c8090', fist ? [[96, fy], [128, fy + 4], [132, fy + 16]] : [[100, fy], [130, fy + 1], [160, fy + 5], [198, fy + (i - 1.5) * 4]], 8, 3.4); for (const q of fist ? [[132, fy + 16]] : [[130, fy + 1], [160, fy + 5]]) ell(g, '#6a6e7e', q[0], q[1], 3.2, 3.2); for (const q of fist ? [[132, fy + 16]] : [[198, fy + (i - 1.5) * 4]]) ell(g, '#d8d0b0', q[0], q[1], 5, 2.8); }
  strip(g, '#868a9a', [[60, 104], [100, 120], fist ? [112, 112] : [120, 128]], 9, 5);
  for (let i = 0; i < 8; i++) limb(g, 'rgba(20,20,30,.4)', 10 + i * 10, 66, 14 + i * 10, 102, 1);
  ell(g, 'rgba(110,20,20,.55)', 40, 80, 8, 5); ell(g, 'rgba(90,120,70,.45)', 70, 94, 6, 3);
}
function buildFx(w, h, n, fn) { return buildAnim(w, h, n, fn); }
const HG = { foot: crisp(mk(165, 540, g => drawGalahFoot(g)), { soft: true, outline: false, quant: 24 }),
  open: crisp(mk(210, 160, g => drawGalahHand(g, 'open')), { soft: true, outline: false, quant: 24 }), fist: crisp(mk(150, 160, g => drawGalahHand(g, 'fist')), { soft: true, outline: false, quant: 24 }) };
HG.openHit = flashOf(HG.open); HG.fistHit = flashOf(HG.fist);
Object.assign(EN, {
  tuyul: { walk: buildAnim(60, 64, 4, (g, i) => drawTuyul(g, i, 'walk')), atk: buildAnim(60, 64, 2, (g, i) => drawTuyul(g, i, 'atk')), cling: buildAnim(60, 64, 4, (g, i) => drawTuyul(g, i, 'cling')) },
  nenek: { walk: buildAnim(90, 90, 6, (g, i) => drawNenek(g, i, 'walk')), atk: buildAnim(90, 90, 4, (g, i) => drawNenek(g, i, 'cast')) },
  polong: { walk: buildAnim(90, 90, 6, (g, i) => drawPolong(g, i, false)), atk: buildAnim(90, 90, 4, (g, i) => drawPolong(g, i, true)) },
  raya: { walk: buildAnim(120, 100, 6, (g, i) => drawRaya(g, i, 'walk')), atk: buildAnim(120, 100, 4, (g, i) => drawRaya(g, i, 'atk')), roar: buildAnim(120, 100, 4, (g, i) => drawRaya(g, i, 'roar')) },
  rkunti: { idle: buildAnim(90, 90, 8, (g, i) => drawRedKunti(g, i, 'idle')), walk: buildAnim(90, 90, 8, (g, i) => drawRedKunti(g, i, 'walk')), spit: buildAnim(90, 90, 4, (g, i) => drawRedKunti(g, i, 'spit')), plunge: buildAnim(90, 90, 4, (g, i) => drawRedKunti(g, i, 'plunge')), sumn: buildAnim(90, 90, 4, (g, i) => drawRedKunti(g, i, 'sumn')) },
});
for (const k of ['tuyul', 'nenek', 'polong', 'raya', 'rkunti']) { EN_HIT[k] = {}; for (const a in EN[k]) EN_HIT[k][a] = EN[k][a].map(flashOf); }
