
// ================= weapon attack VFX (physics-driven) =================
// The weapon tip is tracked every frame. Its real velocity (smoothed) drives everything: spear streak length, sparks that inherit the tip's momentum,
// droplets flung along the tangent of a swing. Particles then obey gravity + air drag, bounce on the floor, and blood leaves splats that fade.
function weaponTip(p, kind) { // world position of the weapon's business end (x world, y screen) and the point on the shaft behind it
  const s = lrig.sk, fy = GROUND_Y - p.y + 6, f = p.face, L = s.bladeLen, h = s.hF2, d = s.dd, n = [d[1], -d[0]];
  const q = kind === 'scythe' ? [h[0] + d[0] * L * 1.12 + n[0] * 70, h[1] + d[1] * L * 1.12 + n[1] * 70] : [h[0] + d[0] * (L * 1.26), h[1] + d[1] * (L * 1.26)];
  const base = [h[0] + d[0] * L * 0.8, h[1] + d[1] * L * 0.8];
  return { t: [p.x + f * q[0] * LS, fy + q[1] * LS], b: [p.x + f * base[0] * LS, fy + base[1] * LS] };
}
let wpts = [], wprev = null, wv = [0, 0], wframe = 0, wAtk = null;
const wLife = k => k === 'spear' ? 0.2 : 0.45;
function weaponVfxStep(dt) {
  const p = G.p; for (const o of wpts) o.age += dt; wpts = wpts.filter(o => o.age < wLife(o.kind));
  const a = p.atk, kind = a && a.wpn;
  if (a !== wAtk) { wAtk = a; wpts = []; wprev = null; wv = [0, 0]; } // every swing starts with a clean trail
  if (!a || p.dead || (kind !== 'scythe' && kind !== 'spear') || !a.def.win || !a.def.win.length || dt <= 0) { wprev = null; wv[0] *= 0.7; wv[1] *= 0.7; return; }
  const k = a.t / a.def.dur, live = a.def.win.some(q => k >= q.k[0] - 0.1 && k <= q.k[1] + 0.05), w = weaponTip(p, kind);
  if (wprev) { // smoothed tip velocity: a pose snap gives an impulse that then decays like drag
    const tx = (w.t[0] - wprev.t[0]) / dt, ty = (w.t[1] - wprev.t[1]) / dt; let sx = wv[0] + (tx - wv[0]) * 0.35, sy = wv[1] + (ty - wv[1]) * 0.35; const m = Math.hypot(sx, sy);
    if (m > 4200) { sx *= 4200 / m; sy *= 4200 / m; } wv[0] = sx; wv[1] = sy;
  }
  const speed = Math.hypot(wv[0], wv[1]), last = wpts[wpts.length - 1];
  const sample = (x, y, age) => wpts.push({ x, y, bx: w.b[0], by: w.b[1], age, kind, big: !!a.charged });
  if (live) {
    if (last && last.age < 0.1 && Math.hypot(last.x - w.t[0], last.y - w.t[1]) > 14) { // pose snapped: sweep around the hand so the trail is one smooth curve
      const a0 = Math.atan2(last.y - w.b[1], last.x - w.b[0]), a1 = Math.atan2(w.t[1] - w.b[1], w.t[0] - w.b[0]), r0 = Math.hypot(last.x - w.b[0], last.y - w.b[1]), r1 = Math.hypot(w.t[0] - w.b[0], w.t[1] - w.b[1]);
      let da = a1 - a0; while (da > Math.PI) da -= 6.283; while (da < -Math.PI) da += 6.283; const K = Math.min(28, Math.max(4, Math.round(Math.hypot(last.x - w.t[0], last.y - w.t[1]) / 8)));
      for (let q = 1; q < K; q++) { const u = q / K, an = a0 + da * u, rr = r0 + (r1 - r0) * u; sample(w.b[0] + Math.cos(an) * rr, w.b[1] + Math.sin(an) * rr, dt * (1 - u)); }
    }
    if (!last || last.age > 0.1 || Math.hypot(last.x - w.t[0], last.y - w.t[1]) > 2) sample(w.t[0], w.t[1], 0);
    if (speed > 450) {
      wframe++;
      if (kind === 'spear') for (let i = 0; i < 2; i++) G.fx.push({ x: w.t[0], y: w.t[1], vx: wv[0] * 0.25 + (Math.random() - .5) * 260, vy: wv[1] * 0.25 + (Math.random() - .5) * 260 - 40, t: 0, life: 0.25 + Math.random() * 0.3, col: Math.random() < .5 ? '#ffffff' : '#ff3a58', s: 2 + (Math.random() * 2 | 0), g: 900, dr: 1.4, bn: 0.4 }); // sparks inherit the tip's momentum
      else if (wframe % 3 === 0) G.fx.push({ x: w.t[0], y: w.t[1], vx: wv[0] * 0.3 + (Math.random() - .5) * 120, vy: wv[1] * 0.3 + (Math.random() - .5) * 120 - 80, t: 0, life: 0.5 + Math.random() * 0.5, col: ['#ff3a52', '#c0102c', '#7a0618'][wframe % 3], s: 3 + (Math.random() * 3 | 0), g: 1200, bn: 0.25, splat: true }); // droplets fly off along the swing's tangent
    }
    if (kind === 'spear' && speed > 1400 && !a.vfxRing) { a.vfxRing = true; ring(w.t[0], w.t[1], 10, '#ffffff', 0.2); G.shake = Math.max(G.shake, 5); }
  }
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
  if (wpts.length > 1) { // clean layered sweep following the real tip path
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const layers = [[1.0, '#4a0010', 0.8], [0.62, '#c0102c', 0.92], [0.3, '#ff6a82', 0.95]];
    for (const L of layers) for (let i = 1; i < wpts.length; i++) {
      const a = wpts[i - 1], b = wpts[i]; if (a.kind !== b.kind) continue;
      const ag = Math.min(1, ((a.age + b.age) / 2) / wLife(b.kind)), al = Math.pow(1 - ag, 1.2) * L[2], ins = (b.kind === 'scythe' ? 0.42 : 0.2) * L[0] * (b.big ? 1.25 : 1);
      ctx.globalAlpha = al; ctx.fillStyle = L[1]; ctx.beginPath();
      ctx.moveTo(a.x + (a.bx - a.x) * ins - cx, a.y + (a.by - a.y) * ins); ctx.lineTo(a.x - cx, a.y); ctx.lineTo(b.x - cx, b.y); ctx.lineTo(b.x + (b.bx - b.x) * ins - cx, b.y + (b.by - b.y) * ins); ctx.closePath(); ctx.fill();
    }
    for (let i = 1; i < wpts.length; i++) { const a = wpts[i - 1], b = wpts[i]; if (a.kind !== b.kind) continue; ctx.globalAlpha = Math.pow(1 - Math.min(1, ((a.age + b.age) / 2) / wLife(b.kind)), 1.1); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(a.x - cx, a.y); ctx.lineTo(b.x - cx, b.y); ctx.stroke(); } // razor edge
    ctx.restore();
  }
  const a = p.atk; // spear: solid wedge + speed lines whose direction and length come from the tip's actual velocity
  if (a && a.wpn === 'spear' && !p.dead && wprev) {
    const sp = Math.hypot(wv[0], wv[1]);
    if (sp > 500) {
      const w = weaponTip(p, 'spear'), ux = wv[0] / sp, uy = wv[1] / sp, nx = -uy, ny = ux, len = Math.min(320, sp * 0.085), al = Math.min(1, sp / 2200), T = [w.t[0] - cx, w.t[1]], tail = [T[0] - ux * len, T[1] - uy * len];
      ctx.save(); ctx.globalAlpha = al;
      for (const [wd, col] of [[1.9, '#4a0010'], [1.2, '#c0102c'], [0.7, '#ff3a58'], [0.28, '#ffffff']]) { const w2 = (5 + len * 0.04) * wd; ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(T[0] + ux * 14, T[1] + uy * 14); ctx.lineTo(tail[0] + nx * w2, tail[1] + ny * w2); ctx.lineTo(tail[0] - nx * w2, tail[1] - ny * w2); ctx.closePath(); ctx.fill(); }
      for (let i = -2; i <= 2; i++) { const off = i * 10, s0 = [T[0] - ux * (8 + Math.abs(i) * 6) + nx * off, T[1] - uy * (8 + Math.abs(i) * 6) + ny * off], l2 = len * (1 - Math.abs(i) * 0.2); ctx.strokeStyle = i % 2 ? '#ff5a70' : '#ffffff'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(s0[0], s0[1]); ctx.lineTo(s0[0] - ux * l2, s0[1] - uy * l2); ctx.stroke(); }
      ctx.restore();
    }
  }
}
function drawWeaponImpact(s, k) { // hit flash where the weapon lands on the enemy
  ctx.save(); ctx.translate(s.x - G.camX, s.y); ctx.globalAlpha = Math.max(0, 1 - k * k); const f = s.face || 1;
  if (s.scythe) { // clean blood crescent + streaks thrown along the swing
    ctx.scale(f, 1); const R = (s.big ? 110 : 80) * (0.55 + 0.6 * Math.min(1, k * 2.2));
    ctx.fillStyle = '#b0102a'; ctx.beginPath(); ctx.arc(-R * 0.35, 0, R, -1.05, 1.05); ctx.arc(-R * 0.1, 0, R * 0.93, 1.05, -1.05, true); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.2 * (1 - k); ctx.beginPath(); ctx.arc(-R * 0.35, 0, R, -1.05, 1.05); ctx.stroke();
    for (let i = 0; i < 7; i++) { const an = -0.95 + i * 0.317, L = R * (0.4 + 0.5 * ((i * 7) % 3) / 2) * (0.4 + k), sx = -R * 0.35 + Math.cos(an) * R, sy = Math.sin(an) * R, ex = sx + Math.cos(an) * L, ey = sy + Math.sin(an) * L, px = -Math.sin(an) * 3, py = Math.cos(an) * 3;
      ctx.fillStyle = i % 2 ? '#8a0c20' : '#d01a38'; ctx.beginPath(); ctx.moveTo(sx + px, sy + py); ctx.lineTo(ex, ey); ctx.lineTo(sx - px, sy - py); ctx.closePath(); ctx.fill(); }
  } else { // spear: solid spike burst, shaped by which combo hit it was (0 thrust: forward, 1 spin: all round, 2 uppercut: upward)
    const R = 40 + k * 90, spike = (ang, len, w, col) => { ctx.save(); ctx.rotate(ang); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, -w); ctx.lineTo(len, 0); ctx.lineTo(0, w); ctx.lineTo(-len * 0.25, 0); ctx.closePath(); ctx.fill(); ctx.restore(); };
    const kind = s.kind | 0, base = kind === 2 ? -Math.PI / 2 + f * 0.35 : (f > 0 ? 0 : Math.PI);
    if (kind === 1) for (let i = 0; i < 8; i++) spike(i * Math.PI / 4 + 0.2, R * (i % 2 ? 0.7 : 1.1), 6 * (1 - k), i % 2 ? '#b0102a' : '#ff3a58');
    else { for (let i = -2; i <= 2; i++) spike(base + i * 0.26, R * (1.4 - Math.abs(i) * 0.25), 6 * (1 - k), i % 2 ? '#b0102a' : '#ff3a58'); spike(base + Math.PI, R * 0.5, 4 * (1 - k), '#b0102a'); }
    spike(base, R * 1.9, 7 * (1 - k), '#ffffff');
  }
  ctx.restore();
}
