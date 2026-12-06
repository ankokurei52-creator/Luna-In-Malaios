import sys, os
p = os.path.join(sys.argv[1], 'render.js'); s = open(p, encoding='utf8').read()
def r(a, b):
    global s
    assert s.count(a) == 1, a[:70]; s = s.replace(a, b)
# spawn: oriented slash streaks instead of round puffs
r("    for (let q = 1; q <= st; q++) { const u = q / st; flt.push({ x: pv[0] + (w.t[0] - pv[0]) * u + (Math.random() - .5) * 10, y: pv[1] + (w.t[1] - pv[1]) * u + (Math.random() - .5) * 10, age: 0, life: 0.45 + Math.random() * 0.25, r: (big ? 26 : 20) + Math.random() * 10, big, rise: 40 + Math.random() * 60 }); } if (flt.length > 90) flt.splice(0, flt.length - 90); }",
  "    const sx = w.t[0] - pv[0], sy = w.t[1] - pv[1], sm = Math.hypot(sx, sy), ang = sm > 2 ? Math.atan2(sy, sx) : Math.atan2(w.t[1] - w.h[1], w.t[0] - w.h[0]); // streaks lie along the direction the tip is travelling\n"
  "    for (let q = 1; q <= st; q++) { const u = q / st; flt.push({ x: pv[0] + sx * u + (Math.random() - .5) * 8, y: pv[1] + sy * u + (Math.random() - .5) * 8, ang: ang + (Math.random() - .5) * 0.18, age: 0, life: 0.3 + Math.random() * 0.15, len: (big ? 130 : 105) + Math.random() * 50, th: (big ? 15 : 12) + Math.random() * 5, bend: (Math.random() < .5 ? -1 : 1) * (0.12 + Math.random() * 0.12), big }); } if (flt.length > 80) flt.splice(0, flt.length - 80); }")
# draw: tapered blood-red blade streaks that stretch, thin out and fade
a0 = s.index("  if (flt.length) { ctx.save(); ctx.globalCompositeOperation = 'lighter';")
a1 = s.index("    ctx.restore(); }", a0) + len("    ctx.restore(); }")
new = ("  if (flt.length) { ctx.save(); ctx.lineJoin = 'round';\n"
"    for (const f of flt) { const k = f.age / f.life, a = Math.pow(1 - k, 1.3), L = f.len * (0.35 + 0.95 * Math.min(1, k * 2.2)), T = f.th * (1 - 0.65 * k); // scales up fast, thins out while fading\n"
"      ctx.save(); ctx.translate(f.x - cx, f.y); ctx.rotate(f.ang);\n"
"      for (const [wd, col, al] of [[1.0, '#3a0008', 0.8], [0.7, '#8a0418', 0.9], [0.42, '#d4102a', 0.95], [0.16, '#ff5a6a', 1]]) { const t = T * wd; ctx.globalAlpha = a * al; ctx.fillStyle = col; ctx.beginPath();\n"
"        ctx.moveTo(-L, 0); ctx.quadraticCurveTo(-L * 0.45, -t * 1.5 + L * f.bend * 0.3, L * 0.12, -t * 0.25); ctx.lineTo(L * 0.2, 0); ctx.lineTo(L * 0.12, t * 0.25); ctx.quadraticCurveTo(-L * 0.45, t * 1.5 + L * f.bend * 0.3, -L, 0); ctx.closePath(); ctx.fill(); } // pointed blade shape, thick near the tip and tapering to a sharp tail\n"
"      ctx.restore(); }\n    ctx.restore(); }")
s = s[:a0] + new + s[a1:]
open(p, 'w', encoding='utf8').write(s)
print('ok')
