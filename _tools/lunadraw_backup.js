// ===== Luna: the title illustration, cut into parts and rigged to a skeleton =====
// Parts (parts.js, cut from assets/title.png): skirt, torso (incl. the off arm), head, hairL, hairR, ribS, ribO, sleeveU (the sword arm), sword.
// Bones: root(hip) -> spine -> neck -> head -> hair; spine -> upper arm (sleeve) + sword; spine -> other arm. Ribbons hang from the waist.
// The skirt is a mesh deformed by ONE sway spring; each hair lock + ribbon has its own sway spring (hairL / hairR / ribbons).
const LS = 0.88, RS = 1, WS = LS;                       // sprite scale on screen
const LW = 330, LH = 260, LOX = 160, LGY = 244;          // canvas (sprite px), origin = feet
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
  s.hF2 = hand; s.dd = [Math.sin(swA), Math.cos(swA)]; s.bladeLen = SW_LEN * (P.swl == null ? 1 : P.swl) * (P.wpn === 'spear' ? 1.55 : P.wpn === 'scythe' ? 1.25 : 1);
  s.base = [hand[0] + s.dd[0] * 4, hand[1] + s.dd[1] * 4]; s.tip = [hand[0] + s.dd[0] * (4 + s.bladeLen), hand[1] + s.dd[1] * (4 + s.bladeLen)]; s.swA = swA; s.shF = T(sh);
}
function poseX(P) { const sy = 1 + (P.rot ? 0 : P.hy) / 160; return { sx: 1 / Math.sqrt(sy), sy, th: (P.lean || 0) * D2R, sh: P.sh || 0, by: P.by || 0 }; }
function rigToWorld(P, x, y) { // feet-relative sprite coords -> posed coords (squash, lean about hip, shift/bob)
  const X = poseX(P), c = Math.cos(X.th), s = Math.sin(X.th), hy = PV.hip[1] - FEET[1], dx = x * X.sx, dy = (y - hy) * X.sy;
  return [dx * c - dy * s + X.sh, hy + dx * s + dy * c - X.by];
}

function drawWeapon(g, rig, kind) { // scythe / spear, drawn along the same line as the sword blade (hand -> tip)
  const s = rig.sk, h = s.hF2, d = s.dd, L = s.bladeLen, n = [d[1], -d[0]], P = rig.P, ch = (P.aura || 0) > 0.5;
  const at = (t, o) => [h[0] + d[0] * t + n[0] * (o || 0), h[1] + d[1] * t + n[1] * (o || 0)];
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  const line = (a, b, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); };
  line(at(-26), at(L * 0.9), 6, '#1a0c10'); line(at(-26), at(L * 0.9), 3.4, '#5a3320'); line(at(-26), at(L * 0.9), 1.2, '#8a5a38'); // dark wooden shaft
  line(at(L * 0.18), at(L * 0.26), 5, '#8a0f24');                                                                                       // red grip wrap
  if (kind === 'spear') {
    const b = L * 0.84, t = L * 1.12, w = 9;
    g.fillStyle = '#c9d2e0'; g.strokeStyle = '#1a1c28'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(...at(b - 4, 0)); g.lineTo(...at(b + 10, w)); g.lineTo(...at(t, 0)); g.lineTo(...at(b + 10, -w)); g.closePath(); g.fill(); g.stroke(); // leaf head
    line(at(b, 0), at(t - 3, 0), 1.6, '#ffffff'); line(at(b - 6, 0), at(b + 2, 0), 5, '#d4a017');
    if (ch) { g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,210,90,.35)'; g.beginPath(); g.arc(...at(b + 12, 0), 26, 0, 7); g.fill(); }
  } else {
    const a0 = L * 0.82, curl = 62; // crescent blade bending forward off the top of the shaft
    g.fillStyle = '#b9c0d8'; g.strokeStyle = '#161826'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(...at(a0, 0));
    g.quadraticCurveTo(...at(L * 1.14, curl * 0.8), ...at(L * 0.84, curl * 1.05)); g.quadraticCurveTo(...at(L * 1.0, curl * 0.5), ...at(a0 + 14, 3)); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = '#ffffff'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(...at(a0 + 2, 0)); g.quadraticCurveTo(...at(L * 1.12, curl * 0.78), ...at(L * 0.85, curl * 1.03)); g.stroke(); // bright cutting edge
    if (ch) { g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(120,255,160,.35)'; g.beginPath(); g.arc(...at(L * 1.0, curl * 0.6), 30, 0, 7); g.fill(); }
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
