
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
  if (!a || a.wpn !== 'spear' || a.charged || a.i === 1 || !a.def.win || !a.def.win.length) return 0;
  const k = a.t / a.def.dur, w = a.def.win[0], k0 = w.k[0] - 0.06, k1 = w.k[1] + 0.06; return k < k0 || k > k1 ? 0 : Math.sin(Math.PI * (k - k0) / (k1 - k0));
};
let wpts = [], wprev = null, wv = [0, 0], wframe = 0, wAtk = null;
const wLife = k => k === 'spear' ? 0.18 : 0.28;
function weaponVfxStep(dt) {
  const p = G.p; for (const o of wpts) o.age += dt; wpts = wpts.filter(o => o.age < wLife(o.kind));
  const a = p.atk, kind = a && a.wpn;
  if (a !== wAtk) { wAtk = a; wpts = []; wprev = null; wv = [0, 0]; } // each swing starts with a clean trail
  if (!a || p.dead || (kind !== 'scythe' && kind !== 'spear') || !a.def.win || !a.def.win.length || dt <= 0) { wprev = null; wv[0] *= 0.7; wv[1] *= 0.7; return; }
  const k = a.t / a.def.dur, live = a.def.win.some(q => k >= q.k[0] - 0.1 && k <= q.k[1] + 0.05), w = weaponTip(p, kind);
  if (wprev) { const tx = (w.t[0] - wprev.t[0]) / dt, ty = (w.t[1] - wprev.t[1]) / dt; let sx = wv[0] + (tx - wv[0]) * 0.35, sy = wv[1] + (ty - wv[1]) * 0.35; const m = Math.hypot(sx, sy); if (m > 4200) { sx *= 4200 / m; sy *= 4200 / m; } wv[0] = sx; wv[1] = sy; }
  const speed = Math.hypot(wv[0], wv[1]), last = wpts[wpts.length - 1], wantTrail = kind === 'scythe' || a.i === 1 || a.charged;
  const sample = (x, y, age) => wpts.push({ x, y, bx: w.b[0], by: w.b[1], age, kind, big: !!a.charged });
  if (live && wantTrail) {
    if (last && last.age < 0.1 && Math.hypot(last.x - w.t[0], last.y - w.t[1]) > 14) { // pose snapped: sweep around the hand so the trail is one smooth curve
      const a0 = Math.atan2(last.y - w.h[1], last.x - w.h[0]), a1 = Math.atan2(w.t[1] - w.h[1], w.t[0] - w.h[0]), r0 = Math.hypot(last.x - w.h[0], last.y - w.h[1]), r1 = Math.hypot(w.t[0] - w.h[0], w.t[1] - w.h[1]);
      let da = a1 - a0; while (da > Math.PI) da -= 6.283; while (da < -Math.PI) da += 6.283; const K = Math.min(28, Math.max(4, Math.round(Math.hypot(last.x - w.t[0], last.y - w.t[1]) / 8)));
      for (let q = 1; q < K; q++) { const u = q / K, an = a0 + da * u, rr = r0 + (r1 - r0) * u; sample(w.h[0] + Math.cos(an) * rr, w.h[1] + Math.sin(an) * rr, dt * (1 - u)); }
    }
    if (!last || last.age > 0.1 || Math.hypot(last.x - w.t[0], last.y - w.t[1]) > 2) sample(w.t[0], w.t[1], 0);
  }
  if (live && kind === 'scythe' && speed > 450) { wframe++; if (wframe % 3 === 0) G.fx.push({ x: w.t[0], y: w.t[1], vx: wv[0] * 0.3 + (Math.random() - .5) * 120, vy: wv[1] * 0.3 + (Math.random() - .5) * 120 - 80, t: 0, life: 0.5 + Math.random() * 0.5, col: ['#ff3a52', '#c0102c', '#7a0618'][wframe % 3], s: 3 + (Math.random() * 3 | 0), g: 1200, bn: 0.25, splat: true }); } // droplets leave along the swing's tangent
  const env = spearEnv(a);
  if (env > 0.25) { const ax = w.t[0] - w.h[0], ay = w.t[1] - w.h[1], L = Math.hypot(ax, ay) || 1, ux = ax / L, uy = ay / L; // sparks fly along the shaft axis and then obey drag + gravity
    for (let i = 0; i < 2; i++) { const sp = 350 + Math.random() * 650, sd = (Math.random() - .5) * 0.5, c = Math.cos(sd), sn = Math.sin(sd); G.fx.push({ x: w.t[0], y: w.t[1], vx: (ux * c - uy * sn) * sp, vy: (ux * sn + uy * c) * sp - 40, t: 0, life: 0.25 + Math.random() * 0.3, col: Math.random() < .5 ? '#ffffff' : '#ff3a58', s: 2 + (Math.random() * 2 | 0), g: 900, dr: 1.4, bn: 0.4 }); }
    if (env > 0.7 && !a.vfxRing) { a.vfxRing = true; ring(w.t[0], w.t[1], 10, '#ffffff', 0.2); G.shake = Math.max(G.shake, 5); } }
  wprev = w;
}
function addSplat(x, col, s) { (G.splats || (G.splats = [])).push({ x, w: 4 + s * 1.6 + Math.random() * 5, t: 0, col }); if (G.splats.length > 90) G.splats.shift(); }
function drawSplats(cx) {
  const sp = G.splats; if (!sp) return; ctx.save();
  for (const s of sp) { const x = s.x - cx; if (x < -40 || x > 1000) continue; ctx.globalAlpha = Math.max(0, Math.min(1, (5 - s.t) / 2)) * 0.85; ctx.fillStyle = s.col; ctx.beginPath(); ctx.ellipse(x, GROUND_Y + 10, s.w, s.w * 0.28, 0, 0, 7); ctx.fill(); }
  ctx.restore();
}
function drawWeaponVfx() {
  const cx = G.camX, p = G.p;
  if (wpts.length > 1) { // layered sweep following the real tip path, inset toward the shaft by a fixed fraction of the (scaled) blade
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    for (const L of [[1.0, '#4a0010', 0.75], [0.62, '#c0102c', 0.9], [0.3, '#ff6a82', 0.95]]) for (let i = 1; i < wpts.length; i++) {
      const a = wpts[i - 1], b = wpts[i]; if (a.kind !== b.kind) continue;
      const ag = Math.min(1, ((a.age + b.age) / 2) / wLife(b.kind)), al = Math.pow(1 - ag, 1.3) * L[2], ins = (b.kind === 'scythe' ? 0.34 : 0.16) * L[0] * (b.big ? 1.25 : 1);
      ctx.globalAlpha = al; ctx.fillStyle = L[1]; ctx.beginPath();
      ctx.moveTo(a.x + (a.bx - a.x) * ins - cx, a.y + (a.by - a.y) * ins); ctx.lineTo(a.x - cx, a.y); ctx.lineTo(b.x - cx, b.y); ctx.lineTo(b.x + (b.bx - b.x) * ins - cx, b.y + (b.by - b.y) * ins); ctx.closePath(); ctx.fill();
    }
    for (let i = 1; i < wpts.length; i++) { const a = wpts[i - 1], b = wpts[i]; if (a.kind !== b.kind) continue; ctx.globalAlpha = Math.pow(1 - Math.min(1, ((a.age + b.age) / 2) / wLife(b.kind)), 1.2); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(a.x - cx, a.y); ctx.lineTo(b.x - cx, b.y); ctx.stroke(); }
    ctx.restore();
  }
  const a = p.atk, env = spearEnv(a); // spear: solid wedge + speed lines locked to the shaft axis, sized from the weapon's own length
  if (env > 0.02 && !p.dead) {
    const w = weaponTip(p, 'spear'), ax = w.t[0] - w.h[0], ay = w.t[1] - w.h[1], Ls = Math.hypot(ax, ay) || 1, ux = ax / Ls, uy = ay / Ls, nx = -uy, ny = ux, T = [w.t[0] - cx, w.t[1]], len = Ls * (0.55 + 0.7 * env), bw = Ls * 0.07;
    ctx.save(); ctx.globalAlpha = Math.min(1, env * 1.3);
    for (const [wd, col] of [[1.9, '#4a0010'], [1.2, '#c0102c'], [0.7, '#ff3a58'], [0.28, '#ffffff']]) { const w2 = bw * wd; ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(T[0] + ux * Ls * 0.1, T[1] + uy * Ls * 0.1); ctx.lineTo(T[0] - ux * len + nx * w2, T[1] - uy * len + ny * w2); ctx.lineTo(T[0] - ux * len - nx * w2, T[1] - uy * len - ny * w2); ctx.closePath(); ctx.fill(); }
    for (let i = -2; i <= 2; i++) { const off = i * bw * 1.7, s0 = [T[0] - ux * Ls * (0.06 + Math.abs(i) * 0.05) + nx * off, T[1] - uy * Ls * (0.06 + Math.abs(i) * 0.05) + ny * off], l2 = len * (1 - Math.abs(i) * 0.18); ctx.strokeStyle = i % 2 ? '#ff5a70' : '#ffffff'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(s0[0], s0[1]); ctx.lineTo(s0[0] - ux * l2, s0[1] - uy * l2); ctx.stroke(); }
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
  const sc = px((g, k) => { const R = 40 + Math.min(1, k * 2.2) * 44;
    g.fillStyle = '#b0102a'; g.beginPath(); g.arc(-R * 0.35, 0, R, -1.05, 1.05); g.arc(-R * 0.1, 0, R * 0.93, 1.05, -1.05, true); g.closePath(); g.fill();
    g.strokeStyle = '#ffffff'; g.lineWidth = 2.4 * (1 - k * 0.7); g.beginPath(); g.arc(-R * 0.35, 0, R, -1.05, 1.05); g.stroke();
    for (let i = 0; i < 7; i++) { const an = -0.95 + i * 0.317, L = R * (0.4 + 0.5 * ((i * 7) % 3) / 2) * (0.5 + k), sx = -R * 0.35 + Math.cos(an) * R, sy = Math.sin(an) * R, ex = sx + Math.cos(an) * L, ey = sy + Math.sin(an) * L, qx = -Math.sin(an) * 3, qy = Math.cos(an) * 3;
      g.fillStyle = i % 2 ? '#8a0c20' : '#d01a38'; g.beginPath(); g.moveTo(sx + qx, sy + qy); g.lineTo(ex, ey); g.lineTo(sx - qx, sy - qy); g.closePath(); g.fill(); } });
  return { spear: [sp(0), sp(1), sp(2)], scythe: sc };
}
const IMP = buildImpactSprites();
function drawWeaponImpact(s, k) { // hit flash where the weapon lands on the enemy
  const set = s.scythe ? IMP.scythe : IMP.spear[s.kind | 0], fi = Math.min(7, Math.floor(k * 8)), sc = s.scythe ? (s.big ? 1.45 : 1.05) : 1.05;
  ctx.save(); ctx.translate(s.x - G.camX, s.y); ctx.globalAlpha = Math.max(0, 1 - k * k); if ((s.face || 1) < 0) ctx.scale(-1, 1);
  ctx.imageSmoothingEnabled = false; ctx.drawImage(set[fi], -128 * sc, -128 * sc, 256 * sc, 256 * sc); ctx.restore();
}
