import sys, os
root = sys.argv[1]
def edit(p, pairs):
    s = open(os.path.join(root, p), encoding='utf8').read()
    for a, b in pairs:
        assert s.count(a) == 1, (p, a[:70], s.count(a)); s = s.replace(a, b)
    open(os.path.join(root, p), 'w', encoding='utf8').write(s)

edit('render.js', [
 ("function weaponVfxStep(dt) {\n  const p = G.p;",
  "// ---- scythe sparkles: twinkling 4-point glints that are born along the blade / swept trail and on hits, then drift, fall and fade ----\n"
  "function sparkle(x, y, big, vx, vy, hit) { const S = G.spk || (G.spk = []); if (S.length > 260) S.shift();\n"
  "  const pal = big ? ['#ffffff', '#9ad0ff', '#b06aff', '#6a8aff'] : ['#ffffff', '#ff5a78', '#d04aff', '#ff2a48'];\n"
  "  S.push({ x, y, vx: vx + (Math.random() - .5) * (hit ? 520 : 150), vy: vy + (Math.random() - .5) * (hit ? 520 : 150) - 30, t: 0, life: (hit ? 0.5 : 0.35) + Math.random() * 0.4, r: (hit ? 7 : 4) + Math.random() * (big ? 8 : 5), col: pal[Math.random() * pal.length | 0], ph: Math.random() * 6.283 }); }\n"
  "function sparkleStep(dt) { const S = G.spk; if (!S) return; for (const s of S) { s.t += dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vx *= Math.max(0, 1 - 2.2 * dt); s.vy = s.vy * Math.max(0, 1 - 2.2 * dt) + 260 * dt; } G.spk = S.filter(s => s.t < s.life); }\n"
  "function drawSparkles(cx) { const S = G.spk; if (!S || !S.length) return; ctx.save(); ctx.globalCompositeOperation = 'lighter';\n"
  "  for (const s of S) { const k = s.t / s.life, tw = 0.55 + 0.45 * Math.sin(s.t * 40 + s.ph), r = s.r * (1 - k * 0.7) * (0.7 + 0.5 * tw), x = Math.round(s.x - cx), y = Math.round(s.y); ctx.globalAlpha = Math.max(0, 1 - k * k) * (0.6 + 0.4 * tw);\n"
  "    ctx.fillStyle = s.col; ctx.beginPath(); ctx.moveTo(x, y - r); ctx.lineTo(x + r * 0.16, y - r * 0.16); ctx.lineTo(x + r, y); ctx.lineTo(x + r * 0.16, y + r * 0.16); ctx.lineTo(x, y + r); ctx.lineTo(x - r * 0.16, y + r * 0.16); ctx.lineTo(x - r, y); ctx.lineTo(x - r * 0.16, y - r * 0.16); ctx.closePath(); ctx.fill();\n"
  "    ctx.fillStyle = '#fff'; ctx.fillRect(x - 1, y - 1, 2, 2); }\n  ctx.restore(); }\n"
  "function weaponVfxStep(dt) {\n  sparkleStep(dt); const p = G.p;"),
 # spawn along the blade and the trail while the scythe swings
 ("  const env = spearEnv(a);\n  if (env > 0.25)",
  "  if (live && kind === 'scythe') { const big = !!a.charged, n = big ? 3 : 2; // along the blade edge (hand->tip) and on the freshest part of the swept trail\n"
  "    for (let i = 0; i < n; i++) { const u = 0.55 + Math.random() * 0.45; sparkle(w.h[0] + (w.t[0] - w.h[0]) * u, w.h[1] + (w.t[1] - w.h[1]) * u, big, wv[0] * 0.08, wv[1] * 0.08); }\n"
  "    for (const o of wpts) if (o.kind === 'scythe' && o.age < 0.12 && Math.random() < (big ? 0.35 : 0.2)) sparkle(o.x + (o.bx - o.x) * Math.random() * 0.6, o.y + (o.by - o.y) * Math.random() * 0.6, big, wv[0] * 0.05, wv[1] * 0.05); }\n"
  "  const env = spearEnv(a);\n  if (env > 0.25)"),
 ("function drawWeaponVfx() {\n  const cx = G.camX, p = G.p;", "function drawWeaponVfx() {\n  const cx = G.camX, p = G.p; drawSparkles(cx);"),
])
edit('game.js', [
 ("  ring(e.x, ey, a.charged ? 46 : 30, a.charged ? '#8a8aff' : '#ff3a58', 0.3);\n}",
  "  ring(e.x, ey, a.charged ? 46 : 30, a.charged ? '#8a8aff' : '#ff3a58', 0.3);\n  for (let i = 0; i < (a.charged ? 22 : 14); i++) sparkle(e.x + (Math.random() - .5) * 40, ey + (Math.random() - .5) * 50, !!a.charged, f * 140, -60, true);   // sparkling burst where the scythe lands\n}"),
])
print('applied')
