
// ================= weapon attack VFX =================
// Scythe: a flowing "blood water" ribbon that follows the crescent tip, with droplets that splash off it and fall.
// Spear: a hard, solid thrust beam along the lance plus a spike-burst on every hit.
function weaponTip(p, kind) { // world position of the weapon's business end (x world, y screen)
  const s = lrig.sk, fy = GROUND_Y - p.y + 6, f = p.face, L = s.bladeLen, h = s.hF2, d = s.dd, n = [d[1], -d[0]];
  const q = kind === 'scythe' ? [h[0] + d[0] * L * 1.12 + n[0] * 70, h[1] + d[1] * L * 1.12 + n[1] * 70] : [h[0] + d[0] * (L * 1.26), h[1] + d[1] * (L * 1.26)];
  const base = [h[0] + d[0] * L * 0.8, h[1] + d[1] * L * 0.8];
  return { t: [p.x + f * q[0] * LS, fy + q[1] * LS], b: [p.x + f * base[0] * LS, fy + base[1] * LS] };
}
let sct = [], lastAtkW = null;
function weaponVfxStep(dt) {
  const p = G.p; for (const o of sct) o.age += dt; sct = sct.filter(o => o.age < 0.55);
  const a = p.atk; if (!a || p.dead || (a.wpn !== 'scythe' && a.wpn !== 'spear')) { if (!a) lastAtkW = null; return; }
  const k = a.t / a.def.dur;
  if (a.wpn === 'scythe' && k >= 0.3 && k <= 0.92) {
    const w = weaponTip(p, 'scythe'), prev = sct[sct.length - 1];
    if (!prev || Math.hypot(prev.x - w.t[0], prev.y - w.t[1]) > 3) {
      sct.push({ x: w.t[0], y: w.t[1], bx: w.b[0], by: w.b[1], age: 0, big: a.charged, seed: Math.random() * 6.28 });
      const n = a.charged ? 4 : 2; // droplets flung off the blade, then fall like splashed water
      for (let i = 0; i < n; i++) { const an = (prev ? Math.atan2(w.t[1] - prev.y, w.t[0] - prev.x) : 0) + (Math.random() - .5) * 1.4, sp = 140 + Math.random() * 380;
        G.fx.push({ x: w.t[0], y: w.t[1], vx: Math.cos(an) * sp, vy: Math.sin(an) * sp - 90, t: 0, life: 0.35 + Math.random() * 0.5, col: Math.random() < .35 ? '#ff3a52' : Math.random() < .6 ? '#b0061e' : '#6a0412', s: 3 + (Math.random() * 4 | 0), g: 1100 }); }
    }
  }
  if (a.wpn === 'spear' && k >= 0.4 && k <= 0.66 && !a.vfxSpark) { a.vfxSpark = true; const w = weaponTip(p, 'spear'); // sharp shards the instant the thrust lands
    ring(w.t[0], w.t[1], 12, '#ffffff', 0.22); ring(w.t[0], w.t[1], 22, '#ff3050', 0.3);
    for (let i = 0; i < 14; i++) { const an = (Math.random() - .5) * 0.9 + (p.face > 0 ? 0 : Math.PI), sp = 500 + Math.random() * 700; G.fx.push({ x: w.t[0], y: w.t[1], vx: Math.cos(an) * sp, vy: Math.sin(an) * sp * 0.35, t: 0, life: 0.14 + Math.random() * 0.14, col: Math.random() < .5 ? '#ffffff' : '#ff3050', s: 2 + (Math.random() * 2 | 0), g: 0 }); } }
}
function drawWeaponVfx() {
  const p = G.p, cx = G.camX, a = p.atk;
  // ---- scythe: blood-water ribbon ----
  if (sct.length > 1) {
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; const t = performance.now() / 1000;
    for (const pass of [[1, '#4a0010', 16, 0.8], [1, '#a0061c', 11, 0.9], [1, '#ff2a46', 6, 0.9], [1, '#ffc4cc', 2, 0.9]]) {
      for (let i = 1; i < sct.length; i++) {
        const A = sct[i - 1], B = sct[i], ag = 1 - Math.min(1, (A.age + B.age) / 2 / 0.55), fresh = Math.pow(ag, 0.8);
        const wob = Math.sin(t * 16 + B.seed + i * 0.9) * 3.2 * (1 - ag), big = B.big ? 1.45 : 1; // the edge ripples like moving water
        ctx.globalAlpha = Math.min(1, fresh * pass[3]); ctx.strokeStyle = pass[1]; ctx.lineWidth = Math.max(0.8, pass[2] * fresh * big * (0.55 + 0.45 * Math.sin(i * 0.45 + t * 6)));
        ctx.beginPath(); ctx.moveTo(A.x - cx, A.y + wob); ctx.lineTo(B.x - cx, B.y - wob); ctx.stroke();
      }
    }
    ctx.globalCompositeOperation = 'lighter'; // fine foam strands trailing behind the ribbon
    for (let i = 4; i < sct.length; i += 3) { const B = sct[i], ag = 1 - Math.min(1, B.age / 0.55), ph = t * 9 + B.seed;
      ctx.globalAlpha = ag * 0.5; ctx.strokeStyle = '#ff6a82'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(B.x - cx, B.y); ctx.quadraticCurveTo(B.x - cx + Math.cos(ph) * 14, B.y + 12 + Math.sin(ph) * 8, B.x - cx + Math.cos(ph + 1) * 20, B.y + 26 * (1 - ag) + 6); ctx.stroke(); }
    ctx.restore();
  }
  // ---- spear: solid thrust beam ----
  if (a && a.wpn === 'spear' && !p.dead) {
    const k = a.t / a.def.dur;
    if (k >= 0.36 && k <= 0.72) {
      const w = weaponTip(p, 'spear'), fa = p.face, tx = w.t[0] - cx, ty = w.t[1], bx = w.b[0] - cx, by = w.b[1], dx = tx - bx, dy = ty - by, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
      const life = 1 - Math.abs(k - 0.54) / 0.18, al = Math.max(0, Math.min(1, life * 1.4)), ext = 150 + 260 * al; // beam grows then snaps off
      ctx.save(); ctx.globalAlpha = al;
      const tail = [bx - ux * ext * 0.15, by - uy * ext * 0.15], head = [tx + ux * ext * 0.35, ty + uy * ext * 0.35];
      const quad = (wd, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(tail[0], tail[1]); ctx.lineTo(bx + nx * wd, by + ny * wd); ctx.lineTo(head[0], head[1]); ctx.lineTo(bx - nx * wd, by - ny * wd); ctx.closePath(); ctx.fill(); };
      quad(15, '#4a0010'); quad(10, '#b0102a'); quad(5.5, '#ff3a58'); quad(2.2, '#ffffff'); // hard-edged layered lance, no soft glow
      for (let i = 0; i < 5; i++) { const o = (i - 2) * 11, l0 = ext * (0.4 + (i % 2) * 0.35); ctx.strokeStyle = i % 2 ? '#ffffff' : '#ff5a70'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(tx - ux * 20 + nx * o, ty - uy * 20 + ny * o); ctx.lineTo(tx - ux * (20 + l0) + nx * o, ty - uy * (20 + l0) + ny * o); ctx.stroke(); } // speed lines
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(head[0], head[1]); ctx.lineTo(tx - ux * 18 + nx * 13, ty - uy * 18 + ny * 13); ctx.lineTo(tx - ux * 6, ty - uy * 6); ctx.lineTo(tx - ux * 18 - nx * 13, ty - uy * 18 - ny * 13); ctx.closePath(); ctx.fill(); // diamond spearhead flash
      ctx.restore();
    }
  }
}
