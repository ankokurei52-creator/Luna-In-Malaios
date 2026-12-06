// ===== Luna: the title illustration, cut into parts and rigged to a skeleton =====
// Parts (parts.js, cut from assets/title.png): skirt, torso (incl. the off arm), head, hairL, hairR, ribS, ribO, sleeveU (the sword arm), sword.
// Bones: root(hip) -> spine -> neck -> head -> hair; spine -> upper arm (sleeve) + sword; spine -> other arm. Ribbons hang from the waist.
// The skirt is a mesh deformed by ONE sway spring; each hair lock + ribbon has its own sway spring (hairL / hairR / ribbons).
const LS = 0.88, RS = 1, WS = LS;                       // sprite scale on screen
const LW = 860, LH = 760, LOX = 430, LGY = 600;  // big canvas so long weapons (spear upswing, scythe sweep) are never clipped at the sprite edge          // canvas (sprite px), origin = feet
const SWAY = { hair: 1, skirt: 1 };                      // sway power: 1 = default, 0 = off, 2 = double
const PM = LUNA_PARTS, QQ = PM.Q, PV = PM.piv;
const partImg = {}, partsReady = { n: 0, ok: false };
for (const k in PM.parts) { const im = new Image(); im.onload = () => { if (++partsReady.n === Object.keys(PM.parts).length) partsReady.ok = true; }; im.src = PM.parts[k].src; partImg[k] = im; }
const lunaOut = mk(LW, LH), lunaFlash = mk(LW, LH);
const FEET = PV.feet, HIPY = PV.hip[1];                  // sprite-space (part px)
const MAP = { ready: false };
const SW_BASE_ANG = PM.sword.ang * D2R, SW_LEN = PM.sword.len;   // sword direction in the illustration (0 = down, + = forward)

function drawPart(g, name, ox, oy) { const p = PM.parts[name], im = partImg[name]; g.drawImage(im, p.x - ox, p.y - oy, p.w, p.h); }
// draw a part rotated about a pivot (sprite space)
function rotPart(g, name, pv, ang, tx, ty) { g.save(); g.translate(pv[0] + (tx || 0), pv[1] + (ty || 0)); g.rotate(ang); g.translate(-pv[0], -pv[1]); drawPart(g, name, 0, 0); g.restore(); }
// draw a part as horizontal strips bent by a sway curve (mesh deformation): offset grows from the pivot row downward
function bendPart(g, name, pivY, amt, curve) {
  const p = PM.parts[name], im = partImg[name], S = 3;
  for (let r = 0; r < p.h; r += S) { const wy = p.y + r, t = Math.max(0, (wy - pivY) / Math.max(1, p.y + p.h - pivY)), off = amt * Math.pow(t, curve || 1.5); g.drawImage(im, 0, r, p.w, Math.min(S, p.h - r), p.x + off, wy, p.w, Math.min(S, p.h - r) + 0.5); }
}

function armPose(P) { // one-armed rig: the sleeve swings about the shoulder; the hand (sword grip) rides on its end
  const a = -((P.armU || 0) * 0.5 + (P.sw - 62) * 0.28) * D2R, sh = PV.shU, g = PV.gripU, dx = g[0] - sh[0], dy = g[1] - sh[1], c = Math.cos(a), s = Math.sin(a);
  return { a, hand: [sh[0] + dx * c - dy * s, sh[1] + dx * s + dy * c] };
}
function lunaKin(rig, P) { // arm / sword kinematics, in sprite space relative to feet-origin (+x forward, +y down)
  const s = rig.sk, X = poseX(P), grip0 = [PV.gripU[0] - FEET[0], PV.gripU[1] - FEET[1]];
  const sh = [PV.shU[0] - FEET[0], PV.shU[1] - FEET[1]], T = x => rigToWorld(P, x[0], x[1]);
  const swA = (P.sw - 62) * D2R + SW_BASE_ANG;               // sword angle: pose sw 62 = illustration rest
  const ap = armPose(P), hand = T([ap.hand[0] - FEET[0], ap.hand[1] - FEET[1]]);
  s.hF2 = hand; s.dd = [Math.sin(swA), Math.cos(swA)]; s.bladeLen = SW_LEN * (P.swl == null ? 1 : P.swl) ;
  s.base = [hand[0] + s.dd[0] * 4, hand[1] + s.dd[1] * 4]; s.tip = [hand[0] + s.dd[0] * (4 + s.bladeLen), hand[1] + s.dd[1] * (4 + s.bladeLen)]; s.swA = swA; s.shF = T(sh);
}
function poseX(P) { const sy = 1 + (P.rot ? 0 : P.hy) / 160; return { sx: 1 / Math.sqrt(sy), sy, th: (P.lean || 0) * D2R, sh: P.sh || 0, by: P.by || 0 }; }
function rigToWorld(P, x, y) { // feet-relative sprite coords -> posed coords (squash, lean about hip, shift/bob)
  const X = poseX(P), c = Math.cos(X.th), s = Math.sin(X.th), hy = PV.hip[1] - FEET[1], dx = x * X.sx, dy = (y - hy) * X.sy;
  return [dx * c - dy * s + X.sh, hy + dx * s + dy * c - X.by];
}

const SWORD_REACH = SW_LEN + 4, WSC = { spear: 1.2 * SWORD_REACH / (1.26 * SW_LEN), scythe: 1.2 * SWORD_REACH / (1.16 * SW_LEN) };   // hand-to-tip length = 120% of the sword's: spear tip sits at 1.26 L, scythe blade top at ~1.16 L (L = sword length)   // uniform weapon scale about the hand: art, trails and hit reach all use this
function drawWeapon(g, rig, kind) { // scythe / spear, drawn along the same line as the sword blade (hand -> tip)
  const s = rig.sk, h = s.hF2, d = s.dd, L = s.bladeLen, n = [d[1], -d[0]], P = rig.P, ch = (P.aura || 0) > 0.5, tm = performance.now() / 1000;
  const at = (t, o) => [h[0] + d[0] * t + n[0] * (o || 0), h[1] + d[1] * t + n[1] * (o || 0)];
  g.save(); { const k = WSC[kind] || 1; g.translate(h[0], h[1]); g.scale(k, k); g.translate(-h[0], -h[1]); } g.lineCap = 'round'; g.lineJoin = 'round';
  const line = (a, b, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); };
  const path = pts => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); };
  const drip = (p, len, w) => { g.fillStyle = '#9a0a1e'; g.fillRect(p[0] - w / 2, p[1], w, len); g.beginPath(); g.arc(p[0], p[1] + len, w * 0.9, 0, 7); g.fill(); g.fillStyle = 'rgba(255,120,130,.7)'; g.fillRect(p[0] - w / 2, p[1], 0.8, len); };
  // ---- shared: dark lacquered shaft with gold bands, red leather wrap and a spiked butt cap ----
  line(at(-30), at(L * 0.92), 7, '#0c0508'); line(at(-30), at(L * 0.92), 4.6, '#3a1a1c'); line(at(-30), at(L * 0.92), 1.5, '#7a3a34');
  for (const t of [-14, L * 0.3, L * 0.62]) line(at(t, -3.4), at(t, 3.4), 2.4, '#d4a017');
  for (let t = L * 0.14; t < L * 0.3; t += 5) line(at(t, -3.2), at(t + 3, 3.2), 1.8, '#9a0a22');          // crossed red grip wrap
  poly(g, '#d4a017', [at(-30, 0), at(-24, 4), at(-24, -4)]); poly(g, '#8a1020', [at(-36, 0), at(-30, 2.6), at(-30, -2.6)]); // butt spike
  if (kind === 'spear') {
    const b = L * 0.8, t = L * 1.26, w = 11, sw = Math.sin(tm * 5) * 3;
    for (let i = 0; i < 4; i++) { g.strokeStyle = i % 2 ? '#c0102a' : '#7a0618'; g.lineWidth = 2.2; g.beginPath(); const a0 = at(b - 2, 0); g.moveTo(a0[0], a0[1]); const e1 = at(b - 34 - i * 6, -10 + i * 7 + sw); g.quadraticCurveTo(...at(b - 14, -14 + i * 5), e1[0], e1[1]); g.stroke(); } // crimson tassel
    for (const sd of [-1, 1]) { g.fillStyle = '#2a1018'; g.strokeStyle = '#0a0408'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(...at(b - 2, sd * 3)); g.quadraticCurveTo(...at(b + 4, sd * 24), ...at(b + 30, sd * 26)); g.quadraticCurveTo(...at(b + 14, sd * 12), ...at(b + 14, sd * 3)); g.closePath(); g.fill(); g.stroke(); // curved side barbs
      g.strokeStyle = '#ff5a70'; g.lineWidth = 1; g.beginPath(); g.moveTo(...at(b + 4, sd * 14)); g.quadraticCurveTo(...at(b + 14, sd * 22), ...at(b + 29, sd * 25.5)); g.stroke(); }
    const gr = g.createLinearGradient(...at(b, 0), ...at(t, 0)); gr.addColorStop(0, '#6a0818'); gr.addColorStop(0.35, '#b01a30'); gr.addColorStop(0.55, '#dfe5f2'); gr.addColorStop(1, '#ffffff');
    g.fillStyle = gr; g.strokeStyle = '#120a10'; g.lineWidth = 1.6; path([at(b - 5, 0), at(b + 12, w), at(b + (t - b) * 0.55, w * 0.7), at(t, 0), at(b + (t - b) * 0.55, -w * 0.7), at(b + 12, -w)]); g.fill(); g.stroke(); // long diamond blade, blood at the base
    line(at(b, 0), at(t - 4, 0), 1.6, 'rgba(255,255,255,.95)'); line(at(b + 6, w * 0.45), at(b + (t - b) * 0.5, w * 0.35), 1, 'rgba(120,0,20,.8)'); line(at(b + 6, -w * 0.45), at(b + (t - b) * 0.5, -w * 0.35), 1, 'rgba(120,0,20,.8)');
    poly(g, '#d4a017', [at(b - 10, -5), at(b + 2, -7), at(b + 2, 7), at(b - 10, 5)]); line(at(b - 6, -5), at(b - 6, 5), 1.2, '#fff0a0'); // gold collar
    drip(at(b + 14, w * 0.8), 9 + Math.sin(tm * 3) * 3, 2.4); drip(at(b + 22, -w * 0.5), 6, 2);
    if (ch) { g.globalCompositeOperation = 'lighter'; const c0 = at(b + 22, 0), gl = g.createRadialGradient(c0[0], c0[1], 2, c0[0], c0[1], 46); gl.addColorStop(0, 'rgba(255,90,100,.7)'); gl.addColorStop(1, 'rgba(255,0,40,0)'); g.fillStyle = gl; g.beginPath(); g.arc(c0[0], c0[1], 46, 0, 7); g.fill(); }
  } else {
    const a0 = L * 0.8, curl = 74, sw = Math.sin(tm * 4) * 2;
    for (let i = 0; i < 3; i++) { g.fillStyle = i % 2 ? '#8a0c20' : '#c0142e'; const j = at(a0 - 8 - i * 4, 0); g.beginPath(); g.moveTo(j[0], j[1]); const m = at(a0 - 26 - i * 8, -12 - i * 5 + sw), e2 = at(a0 - 40 - i * 9, -4 - i * 4 + sw * 1.4); g.quadraticCurveTo(m[0], m[1], e2[0], e2[1]); g.quadraticCurveTo(m[0] + 4, m[1] + 6, j[0] + 3, j[1] + 3); g.fill(); } // tattered red cloth
    const sk = at(a0 - 4, 0); ell(g, '#e8e0cc', sk[0], sk[1], 5.4, 5.8); const e1 = at(a0 - 5.4, -2), e3 = at(a0 - 5.4, 2); ell(g, '#0c0508', e1[0], e1[1], 1.4, 1.8); ell(g, '#0c0508', e3[0], e3[1], 1.4, 1.8); poly(g, '#e8e0cc', [at(a0 - 8, -2.6), at(a0 - 12, 0), at(a0 - 8, 2.6)]); // skull at the socket
    const O = [at(a0, 0), at(L * 1.06, curl * 0.42), at(L * 1.16, curl * 0.9), at(L * 0.96, curl * 1.28), at(L * 0.66, curl * 1.46)];
    const gr = g.createLinearGradient(...at(a0, 0), ...at(L * 0.9, curl * 1.3)); gr.addColorStop(0, '#dfe5f2'); gr.addColorStop(0.5, '#9aa2bc'); gr.addColorStop(0.78, '#a01228'); gr.addColorStop(1, '#5a0414');
    g.fillStyle = gr; g.strokeStyle = '#120a10'; g.lineWidth = 1.7; g.beginPath(); g.moveTo(...O[0]); g.bezierCurveTo(...O[1], ...O[2], ...O[3]); g.lineTo(...O[4]);
    const sers = 7; for (let i = 0; i <= sers; i++) { const u = i / sers, bx = L * (0.66 + u * 0.3), by = curl * (1.46 - u * 0.88); g.lineTo(...at(bx + (i % 2 ? 6 : 0), by + (i % 2 ? -7 : 2))); } // serrated inner edge
    g.lineTo(...at(a0 + 10, 4)); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(...at(a0 + 3, 0)); g.bezierCurveTo(...at(L * 1.05, curl * 0.4), ...at(L * 1.14, curl * 0.88), ...at(L * 0.96, curl * 1.26)); g.stroke(); // bright cutting edge
    g.strokeStyle = 'rgba(70,0,16,.8)'; g.lineWidth = 1; g.beginPath(); g.moveTo(...at(a0 + 10, 5)); g.bezierCurveTo(...at(L * 0.98, curl * 0.5), ...at(L * 1.04, curl * 0.9), ...at(L * 0.9, curl * 1.2)); g.stroke(); // blood groove
    for (const [u, len] of [[0.35, 11], [0.62, 8], [0.85, 14]]) drip(at(L * (0.7 + u * 0.3), curl * (1.4 - u * 0.9)), len + Math.sin(tm * 3 + u * 9) * 3, 2.4);
    const tp = at(L * 1.14, curl * 0.9); g.fillStyle = '#ffd0d8'; g.beginPath(); g.arc(tp[0], tp[1], 1.8, 0, 7); g.fill();
    if (ch) { g.globalCompositeOperation = 'lighter'; const c0 = at(L * 1.0, curl * 0.7), gl = g.createRadialGradient(c0[0], c0[1], 2, c0[0], c0[1], 54); gl.addColorStop(0, 'rgba(255,40,70,.65)'); gl.addColorStop(1, 'rgba(255,0,40,0)'); g.fillStyle = gl; g.beginPath(); g.arc(c0[0], c0[1], 54, 0, 7); g.fill(); }
  }
  g.restore();
}
function drawSword(g, rig, glow) { // glow pass only: soft blood aura along the blade
  const s = rig.sk, P = rig.P, hp = s.hF2, L = s.bladeLen, gl = Math.min(1, P.glow || 0.3); if (!glow) return;
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 7; i++) { const t = 4 + L * (i + 0.5) / 7, p = [hp[0] + s.dd[0] * t, hp[1] + s.dd[1] * t], r = 15 + 9 * gl, gr = g.createRadialGradient(p[0], p[1], 1, p[0], p[1], r);
    gr.addColorStop(0, 'rgba(255,70,100,' + (0.55 * gl) + ')'); gr.addColorStop(1, 'rgba(255,0,40,0)'); g.fillStyle = gr; g.fillRect(p[0] - r, p[1] - r, r * 2, r * 2); }
  g.restore();
}
function renderLuna(rig, flash) {
  const g = lunaOut.getContext('2d'), P = rig.P; g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.filter = 'none'; g.clearRect(0, 0, LW, LH);
  if (!partsReady.ok) return lunaOut;
  const X = poseX(P), th = X.th, hipW = rigToWorld(P, PV.hip[0] - FEET[0], PV.hip[1] - FEET[1]);
  const ox = FEET[0], oy = FEET[1];
  const hs = rig.hairOut || 0, ss = rig.skirtOut || 0, fl = (rig.flare || 0);
  g.save(); g.translate(LOX, LGY);
  // ---- ribbons hang from the waist (behind everything) ----
  const ribA = (rig.ribX || 0) * 0.018;
  g.save(); g.translate(X.sh, -X.by); rotPart(g, 'ribS', [PV.ribS[0], PV.ribS[1]], ribA * 1.2 + 0.05, -ox, -oy); rotPart(g, 'ribO', [PV.ribO[0], PV.ribO[1]], -ribA * 1.2 - 0.05, -ox, -oy); g.restore();
  // ---- body hierarchy: root (hip) -> lean/squash ----
  g.save(); g.translate(X.sh, -X.by); g.translate(PV.hip[0] - ox, PV.hip[1] - oy); g.rotate(th); g.scale(X.sx, X.sy); g.translate(-(PV.hip[0] - ox), -(PV.hip[1] - oy));
  g.translate(-ox, -oy);
  // skirt: mesh bend (one sway spring) + flare on jump
  { const p = PM.parts.skirt, im = partImg.skirt, S = 3, cx = PV.hip[0], top = p.y;
    for (let r = 0; r < p.h; r += S) { const wy = p.y + r, t = Math.max(0, (wy - top) / p.h), off = ss * Math.pow(t, 1.35) * 1.25, wide = 1 + fl * t * 1.1; const dw = p.w * wide;
      g.drawImage(im, 0, r, p.w, Math.min(S, p.h - r), p.x + off - (dw - p.w) / 2, wy, dw, Math.min(S, p.h - r) + 0.5); } }
  drawPart(g, 'torso', 0, 0);
  // (the off arm is baked into the torso: single-handed rig)
  // head + hair on the neck bone
  g.save(); g.translate(PV.neck[0], PV.neck[1]); g.rotate((P.head || 0) * D2R); g.translate(-PV.neck[0], -PV.neck[1]);
  rotPart(g, 'hairL', PV.hairL, hs * 0.020 + 0.02, 0, 0); rotPart(g, 'hairR', PV.hairR, hs * 0.020 - 0.02, 0, 0); drawPart(g, 'head', 0, 0);
  g.restore();
  // sword arm (the only animated arm): sleeve swings about the shoulder, the sword is gripped by the hand at the sleeve's end
  const ap = armPose(P);
  g.save(); g.translate(PV.shU[0], PV.shU[1]); g.rotate(ap.a); g.translate(-PV.shU[0], -PV.shU[1]); drawPart(g, 'sleeveU', 0, 0); g.restore();
  if (P.swl > 0 && !P.rot && (!P.wpn || P.wpn === 'sword')) { g.save(); g.translate(ap.hand[0], ap.hand[1]); g.rotate(-(P.sw - 62) * D2R); g.translate(-PV.gripU[0], -PV.gripU[1]); drawPart(g, 'sword', 0, 0); g.restore(); }
  g.restore(); // body
  if (P.swl > 0 && !P.rot) drawSword(g, rig, true); // blood-red glow along the blade (feet-origin space)
  if (P.swl > 0 && !P.rot && (P.wpn === 'scythe' || P.wpn === 'spear')) drawWeapon(g, rig, P.wpn);
  g.restore();
  if (P.aura > 0.02) { g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(LOX, LGY - 80, 10, LOX, LGY - 80, 90); gr.addColorStop(0, 'rgba(255,50,80,' + 0.35 * P.aura + ')'); gr.addColorStop(1, 'rgba(255,0,40,0)'); g.fillStyle = gr; g.fillRect(0, 0, LW, LH); g.restore(); }
  if (flash) { const f = lunaFlash.getContext('2d'); f.setTransform(1, 0, 0, 1, 0, 0); f.globalCompositeOperation = 'source-over'; f.clearRect(0, 0, LW, LH); f.drawImage(lunaOut, 0, 0); f.globalCompositeOperation = 'source-atop'; f.fillStyle = '#fff'; f.fillRect(0, 0, LW, LH); f.globalCompositeOperation = 'source-over'; return lunaFlash; }
  return lunaOut;
}
