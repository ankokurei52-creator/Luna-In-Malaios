// ===== Stage 2 + 3 ghosts: tuyul, nenek kebayan, hantu galah (feet + hands), hantu raya, polong, red kuntilanak =====
// Same painterly gradient style as enemies.js, each silhouette and palette clearly different.
const G2 = { skin: '#7f9a7a', skinL: '#a9c0a2', skinD: '#46594a', kebaya: '#6a2a4a', kebayaD: '#341428', batik: '#8a6a3a', hair: '#c9c9d2', fur: '#16141c', furL: '#2c2838', glass: '#8fd8c8', red: '#c01024', redD: '#6a0614', redL: '#ff3a4a' };
function glowEye(g, x, y, r, col) { const gl = g.createRadialGradient(x, y, 0, x, y, r * 4); gl.addColorStop(0, col || 'rgba(255,40,20,.55)'); gl.addColorStop(1, 'rgba(255,40,20,0)'); g.fillStyle = gl; g.fillRect(x - r * 4, y - r * 4, r * 8, r * 8); ell(g, '#ff2a1a', x, y, r, r * 1.1); ell(g, '#ffe0a0', x, y - 0.2, r * 0.4, r * 0.45); }

// ---- tuyul: bald, big-headed child spirit, hops fast, clings to Luna ----
function drawTuyul(g, f, mode) {
  const cx = 30, ph = f / 4 * 6.283, hop = mode === 'walk' ? Math.abs(Math.sin(ph)) * 6 : 0, y = 52 - hop, cl = mode === 'cling', sw = Math.sin(ph) * 3;
  ell(g, 'rgba(0,0,0,.4)', cx, 58, 10 - hop * 0.4, 2);
  // thin legs, curled up when clinging
  for (const s of [-1, 1]) limb(g, G2.skinD, cx + s * 4, y - 8, cx + s * (cl ? 9 : 5) + (mode === 'walk' ? sw * s : 0), y + (cl ? -2 : 5) + hop * 0.2, 3);
  poly(g, G2.skin, [[cx - 8, y - 22], [cx + 8, y - 22], [cx + 6, y - 6], [cx - 6, y - 6]]); // belly torso
  ell(g, G2.skin, cx, y - 14, 8, 9); ell(g, 'rgba(255,255,255,.12)', cx - 2, y - 17, 3, 4);
  poly(g, '#7a2a1a', [[cx - 8, y - 9], [cx + 8, y - 9], [cx + 5, y - 2], [cx - 5, y - 2]]); // loincloth
  const ay = cl ? -10 : 0; // arms reach up when clinging
  for (const s of [-1, 1]) { const hx = cx + s * (cl ? 13 : 11) + (mode === 'walk' ? -sw * s : 0), hy = y - (cl ? 36 : 12) + (mode === 'walk' ? sw * 0.4 : 0); limb(g, G2.skin, cx + s * 7, y - 20, hx, hy, 3); for (let i = -1; i <= 1; i++) limb(g, '#d8d8c0', hx, hy, hx + s * 2 + i * 1.5, hy - 4 + Math.abs(i), 0.8); }
  // big egg head, pointy ears, topknot-less bald scalp
  ell(g, grad(g, cx - 12, 0, cx + 12, 0, [[0, G2.skinD], [0.45, G2.skinL], [1, G2.skin]]), cx, y - 31, 12, 13);
  poly(g, G2.skin, [[cx - 11, y - 32], [cx - 18, y - 38], [cx - 10, y - 28]]); poly(g, G2.skin, [[cx + 11, y - 32], [cx + 18, y - 38], [cx + 10, y - 28]]);
  ell(g, 'rgba(255,255,255,.22)', cx - 4, y - 38, 4, 3);
  for (const s of [-1, 1]) { ell(g, '#050505', cx + s * 5, y - 31, 3.4, 3.8); glowEye(g, cx + s * 5, y - 31, 1.5); }
  ell(g, '#1a0408', cx, y - 24, mode === 'atk' ? 3.5 : 2.4, mode === 'atk' ? 3 : 1.5); for (const x of [-1.5, 1.5]) limb(g, '#fff', cx + x, y - 25.2, cx + x, y - 23.4, 0.8);
  limb(g, '#1a1a14', cx - 8, y - 36, cx - 2, y - 34, 1); limb(g, '#1a1a14', cx + 8, y - 36, cx + 2, y - 34, 1);
}
// ---- nenek kebayan: hunched old witch in a kebaya and batik, long white hair, gnarled staff ----
function drawNenek(g, f, mode) {
  const ph = f / 6 * 6.283, bob = Math.sin(ph) * 1.4, cx = 45, cast = mode === 'cast', y = bob, lean = cast ? 3 : 7;
  ell(g, 'rgba(0,0,0,.4)', cx, EGY + 1, 17, 3);
  // flowing hair behind
  for (let i = 0; i < 9; i++) { const bx = cx + 4 + i * 1.2, pts = []; for (let k = 0; k < 7; k++) pts.push([bx - 4 - k * 2.2 + Math.sin(ph + i + k) * 1.5 + (cast ? -k : 0), 22 + y + k * 8]); strip(g, i % 2 ? '#d8d8e0' : '#a8a8b4', pts, 3, 0.5); }
  // batik skirt + kebaya
  poly(g, grad(g, cx - 18, 0, cx + 18, 0, [[0, G2.kebayaD], [0.5, G2.batik], [1, '#4a3820']]), [[cx - 10, 48 + y], [cx + 10, 48 + y], [cx + 18, 76], [cx - 17, 76]]);
  for (let i = 0; i < 5; i++) limb(g, 'rgba(40,24,10,.55)', cx - 12 + i * 6, 52 + y, cx - 14 + i * 7, 74, 1.2);
  poly(g, grad(g, cx - 12, 0, cx + 12, 0, [[0, G2.kebayaD], [0.5, G2.kebaya], [1, G2.kebayaD]]), [[cx - 6 - lean * 0.3, 28 + y], [cx + 8, 28 + y], [cx + 10, 52 + y], [cx - 10, 52 + y]]);
  poly(g, 'rgba(255,220,160,.5)', [[cx - 2, 29 + y], [cx + 3, 29 + y], [cx + 1, 50 + y]]);  // kebaya front opening
  // hunched back
  ell(g, G2.kebayaD, cx - 7, 32 + y, 9, 8);
  // staff
  const sx = cx + 22 + (cast ? 6 : 0); limb(g, '#4a3220', sx, 20 + y, sx - 3, 77, 2.6); ell(g, '#5a4028', sx, 18 + y, 4, 4); if (cast) { const gl = g.createRadialGradient(sx, 16 + y, 0, sx, 16 + y, 14); gl.addColorStop(0, 'rgba(190,255,150,.95)'); gl.addColorStop(1, 'rgba(60,200,80,0)'); g.fillStyle = gl; g.fillRect(sx - 16, y, 32, 32); }
  // arms
  limb(g, G2.skin, cx + 5, 33 + y, sx - 1, cast ? 28 + y : 40 + y, 3.4); limb(g, G2.skin, cx - 3, 34 + y, cx + 10, cast ? 24 + y : 46 + y, 3);
  for (let i = -1; i <= 1; i++) limb(g, '#cfc9a0', sx, 29 + y, sx + 4, 26 + y + i * 3, 0.9);
  // head: wrinkled face, hooked nose, red betel-stained grin
  ell(g, grad(g, cx - 8, 0, cx + 8, 0, [[0, G2.skinD], [0.5, '#b8c4a8'], [1, G2.skin]]), cx + 3, 21 + y, 8, 9.5);
  poly(g, '#9aa890', [[cx + 9, 21 + y], [cx + 14, 26 + y], [cx + 9, 26 + y]]);
  for (const ex of [cx - 0.5, cx + 6]) { ell(g, '#120a0a', ex, 19 + y, 2.4, 2.6); glowEye(g, ex, 19 + y, 1.1, 'rgba(120,255,90,.5)'); }
  limb(g, '#2c3326', cx - 3, 15.5 + y, cx + 2, 16.5 + y, 1); limb(g, '#2c3326', cx + 4, 16.5 + y, cx + 9, 15.5 + y, 1);
  ell(g, '#3a0608', cx + 3, 27 + y, cast ? 3.2 : 2.6, cast ? 2.6 : 1.4); limb(g, '#c0102a', cx + 1, 26.5 + y, cx + 5, 26.5 + y, 1.2);
  for (let i = 0; i < 5; i++) limb(g, '#4a5040', cx - 3 + i * 2.4, 14 + y + (i % 2), cx - 3 + i * 2.4, 18 + y, 0.6); // wrinkles
  ell(g, '#e0e0e8', cx + 2, 11 + y, 9, 5); ell(g, '#c8c8d2', cx - 5, 9 + y, 5, 4.5); // hair bun
}
// ---- polong: tiny imp trapped in a floating glass bottle, glows toxic green ----
function drawPolong(g, f, scream) {
  const ph = f / 6 * 6.283, bob = Math.sin(ph) * 3, cx = 45, y = 40 + bob;
  const gl = g.createRadialGradient(cx, y, 2, cx, y, 40); gl.addColorStop(0, scream ? 'rgba(120,255,120,.55)' : 'rgba(90,230,160,.35)'); gl.addColorStop(1, 'rgba(60,200,120,0)'); g.fillStyle = gl; g.fillRect(cx - 40, y - 40, 80, 80);
  ell(g, 'rgba(0,0,0,.25)', cx, EGY + 1, 9, 2);
  poly(g, 'rgba(160,230,215,.75)', [[cx - 4, y - 32], [cx + 4, y - 32], [cx + 4, y - 18], [cx + 15, y - 4], [cx + 15, y + 16], [cx - 15, y + 16], [cx - 15, y - 4], [cx - 4, y - 18]]); // bottle
  poly(g, 'rgba(60,150,130,.6)', [[cx - 15, y + 4], [cx + 15, y + 4], [cx + 15, y + 16], [cx - 15, y + 16]]); // liquid
  ell(g, '#6a4a2a', cx, y - 33, 5.5, 3); // cork
  limb(g, 'rgba(255,255,255,.55)', cx - 11, y - 2, cx - 11, y + 10, 2); // glass shine
  // imp inside
  ell(g, '#2a6a4a', cx, y + 4, 6, 7); ell(g, '#3a8a5a', cx, y - 4, 5.5, 5.5);
  poly(g, '#3a8a5a', [[cx - 5, y - 7], [cx - 8, y - 14], [cx - 2, y - 8]]); poly(g, '#3a8a5a', [[cx + 5, y - 7], [cx + 8, y - 14], [cx + 2, y - 8]]);
  for (const s of [-1, 1]) glowEye(g, cx + s * 2.4, y - 4, 1.1, 'rgba(255,60,40,.5)');
  ell(g, '#0a0204', cx, y + 1, scream ? 2.6 : 1.4, scream ? 3.2 : 1);
  for (const s of [-1, 1]) limb(g, '#3a8a5a', cx + s * 5, y + 2, cx + s * (scream ? 13 : 9), y + (scream ? -4 : 8), 1.8);
  for (let i = 0; i < 3; i++) { const bx = cx - 6 + i * 6, by = y + 14 - ((f * 3 + i * 5) % 14); ell(g, 'rgba(220,255,240,.7)', bx, by, 1.2, 1.2); }
  if (scream) for (let r = 0; r < 3; r++) { g.strokeStyle = 'rgba(130,255,140,' + (0.55 - r * 0.15) + ')'; g.lineWidth = 1.5; g.beginPath(); g.arc(cx, y, 20 + r * 8, -2.4, -0.7); g.stroke(); }
}
// ---- hantu raya: hulking, ape-armed, moss-and-fur giant with antlers of bone, red eyes ----
function drawRaya(g, f, mode) {
  const ph = f / 6 * 6.283, cx = 60, roar = mode === 'roar', atk = mode === 'atk', bob = mode === 'walk' ? Math.abs(Math.sin(ph)) * 3 : Math.sin(ph) * 1.2, sw = Math.sin(ph) * 5;
  ell(g, 'rgba(0,0,0,.5)', cx, 96, 28, 4);
  g.save(); g.translate(0, -bob);
  for (const s of [-1, 1]) { limb(g, G2.fur, cx + s * 11, 66, cx + s * 13 + sw * s * 0.6, 94, 12); ell(g, G2.furL, cx + s * 13 + sw * s * 0.6, 95, 9, 3.4); }
  poly(g, grad(g, cx - 28, 0, cx + 28, 0, [[0, '#0c0a12'], [0.5, G2.furL], [1, '#0c0a12']]), [[cx - 14, 34], [cx + 14, 34], [cx + 30, 56], [cx + 22, 82], [cx - 22, 82], [cx - 30, 56]]); // massive torso
  for (let i = 0; i < 16; i++) { const x = cx - 24 + i * 3, y0 = 44 + (i * 7) % 30; limb(g, i % 2 ? '#201c2a' : '#08060c', x, y0, x - 2 + (i % 3), y0 + 10, 1.4); }
  for (let i = 0; i < 5; i++) ell(g, 'rgba(70,110,60,.55)', cx - 22 + i * 11, 40 + (i % 2) * 18, 6, 3.4); // moss
  for (let i = 0; i < 4; i++) limb(g, 'rgba(200,190,160,.5)', cx - 8, 50 + i * 5, cx + 8, 50 + i * 5, 1); // rib scars
  const reach = atk ? 30 : 8; // long ape arms
  for (const s of [-1, 1]) { const ex = cx + s * (30 + (atk ? (s > 0 ? 14 : 0) : 0)), ey = 62 + (atk ? -8 : sw * s * 0.4), hx = cx + s * (36 + reach * (s > 0 ? 1 : 0.2)), hy = atk ? 52 + (f % 4) * 8 : 88 + sw * s * 0.5;
    strip(g, G2.fur, [[cx + s * 22, 42], [ex, ey], [hx, hy]], 14, 9); ell(g, G2.furL, hx, hy, 7, 6); for (let i = -1; i <= 1; i++) limb(g, '#d8d0b0', hx, hy + 2, hx + s * 5 + i * 1.5, hy + 12 + (atk ? 3 : 0) + Math.abs(i) * -2, 2); }
  // head with bone antlers
  ell(g, G2.fur, cx, 26, 15, 16); ell(g, 'rgba(60,50,80,.6)', cx - 4, 20, 7, 8);
  for (const s of [-1, 1]) { limb(g, '#d8d0b0', cx + s * 9, 14, cx + s * 20, 0, 3); limb(g, '#d8d0b0', cx + s * 15, 6, cx + s * 24, 8, 2); limb(g, '#d8d0b0', cx + s * 18, 2, cx + s * 22, -8, 2); }
  for (const s of [-1, 1]) { ell(g, '#000', cx + s * 6.5, 25, 4.5, 4); glowEye(g, cx + s * 6.5, 25, 2.2); }
  ell(g, '#08020a', cx, 36, roar ? 8 : 5.5, roar ? 9 : 3.4); for (let i = -3; i <= 3; i++) { limb(g, '#e6dcb8', cx + i * 1.9, 31, cx + i * 1.9, 34 + Math.abs(i) % 2 + (roar ? 1 : 0), 1); if (roar) limb(g, '#e6dcb8', cx + i * 1.9, 44, cx + i * 1.9, 41 - Math.abs(i) % 2, 1); }
  if (roar) for (let r = 0; r < 3; r++) { g.strokeStyle = 'rgba(255,70,50,' + (0.5 - r * 0.13) + ')'; g.lineWidth = 2; g.beginPath(); g.arc(cx, 36, 18 + r * 10, -0.9, 0.9); g.stroke(); g.beginPath(); g.arc(cx, 36, 18 + r * 10, Math.PI - 0.9, Math.PI + 0.9); g.stroke(); }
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
function drawGalahFoot(g) { // an enormous bony foot; the shaft runs up and off the top of the screen
  poly(g, grad(g, 20, 0, 140, 0, [[0, '#3a3d4a'], [0.5, '#7a7e8e'], [1, '#34364a']]), [[56, 0], [104, 0], [108, 400], [150, 440], [156, 520], [8, 520], [14, 440], [52, 400]]);
  for (let i = 0; i < 40; i++) limb(g, 'rgba(20,20,30,.35)', 58 + (i * 11) % 44, (i * 37) % 380, 56 + (i * 13) % 50, 40 + (i * 53) % 400, 1.3);
  for (let i = 0; i < 5; i++) { ell(g, '#8a8e9c', 24 + i * 28, 516, 15, 8); ell(g, '#d8d0b0', 24 + i * 28, 522, 9, 3.6); } // toenails
  limb(g, 'rgba(200,190,160,.45)', 60, 20, 60, 400, 2); for (let k = 0; k < 12; k++) ell(g, '#2a2a38', 80, 30 + k * 32, 22, 3); // tendon lines
}
function drawGalahHand(g, mode) { // long-fingered, half-rotten hand: 'open' (reaching) or 'fist' (smashing)
  const fist = mode === 'fist';
  poly(g, grad(g, 0, 0, 120, 0, [[0, '#4a4e5c'], [1, '#868a9a']]), [[0, 60], [50, 52], [fist ? 96 : 100, fist ? 44 : 36], [fist ? 96 : 100, fist ? 112 : 124], [50, 118], [0, 108]]);
  for (let i = 0; i < 4; i++) { const fy = fist ? 46 + i * 17 : 38 + i * 24; strip(g, '#7c8090', fist ? [[96, fy], [128, fy + 4], [132, fy + 18]] : [[100, fy], [150, fy + 3], [196, fy + (i - 1.5) * 4]], 13, 7); for (const q of fist ? [[132, fy + 18]] : [[196, fy + (i - 1.5) * 4]]) ell(g, '#d8d0b0', q[0], q[1], 5, 3.4); }
  strip(g, '#868a9a', [[60, 112], [100, 130], fist ? [112, 118] : [120, 140]], 15, 9);
  for (let i = 0; i < 8; i++) limb(g, 'rgba(20,20,30,.4)', 10 + i * 10, 60, 14 + i * 10, 108, 1.2);
  ell(g, 'rgba(110,20,20,.55)', 40, 80, 9, 6); ell(g, 'rgba(90,120,70,.45)', 70, 100, 8, 4);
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
