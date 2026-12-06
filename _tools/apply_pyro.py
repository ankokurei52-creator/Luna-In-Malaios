import sys, os
p = os.path.join(sys.argv[1], 'render.js'); s = open(p, encoding='utf8').read()
def r(a, b):
    global s
    assert s.count(a) == 1, a[:70]; s = s.replace(a, b)
# step: particles move (turbulent rise)
r("for (const f of flt) f.age += dt; flt = flt.filter(f => f.age < f.life);",
  "for (const f of flt) { f.age += dt; f.x += f.vx * dt + Math.sin(f.age * f.fr + f.ph) * f.wob * dt; f.y += f.vy * dt; f.vx *= Math.max(0, 1 - 1.6 * dt); f.vy = f.vy * Math.max(0, 1 - 1.2 * dt) - 150 * dt; } flt = flt.filter(f => f.age < f.life);")
# spawn: pyro particles instead of oriented streaks
a0 = s.index("    const sx = w.t[0] - pv[0], sy = w.t[1] - pv[1], sm = Math.hypot(sx, sy), ang")
a1 = s.index("if (flt.length > 80) flt.splice(0, flt.length - 80); }", a0) + len("if (flt.length > 80) flt.splice(0, flt.length - 80); }")
new = ("    const sx = w.t[0] - pv[0], sy = w.t[1] - pv[1], lim = big ? 4 : 3; // pyro particles are shed along the tip path and along the hand->tip shaft\n"
"    for (let q = 1; q <= st * lim; q++) { const u = Math.random(), onShaft = Math.random() < 0.4, bx = onShaft ? w.h[0] + (w.t[0] - w.h[0]) * (0.5 + Math.random() * 0.5) : pv[0] + sx * u, by = onShaft ? w.h[1] + (w.t[1] - w.h[1]) * (0.5 + Math.random() * 0.5) : pv[1] + sy * u;\n"
"      flt.push({ x: bx + (Math.random() - .5) * 14, y: by + (Math.random() - .5) * 14, vx: wv[0] * 0.05 + (Math.random() - .5) * 160, vy: wv[1] * 0.05 + (Math.random() - .5) * 120 - 40, ph: Math.random() * 6.283, fr: 10 + Math.random() * 14, wob: 60 + Math.random() * 140, age: 0, life: 0.45 + Math.random() * 0.5, r: (big ? 15 : 12) + Math.random() * 11, big }); } if (flt.length > 320) flt.splice(0, flt.length - 320); }")
s = s[:a0] + new + s[a1:]
# draw: glowing blood-red embers that swell, flicker and fade
a0 = s.index("  if (flt.length) { ctx.save(); ctx.lineJoin = 'round';")
a1 = s.index("    ctx.restore(); }", a0)
a1 = s.index("    ctx.restore(); }", a1 + 10) + len("    ctx.restore(); }") if False else None
# find the end of the streak block: it ends with "      ctx.restore(); }\n    ctx.restore(); }"
end_marker = "      ctx.restore(); }\n    ctx.restore(); }"
a1 = s.index(end_marker, a0) + len(end_marker)
new = ("  if (flt.length) { ctx.save(); ctx.globalCompositeOperation = 'lighter';\n"
"    for (const f of flt) { const k = f.age / f.life, a = Math.pow(1 - k, 1.25), fl = 0.75 + 0.25 * Math.sin(f.age * 55 + f.ph), r = f.r * (0.55 + 0.9 * Math.sin(Math.min(1, k * 1.6) * 1.57)) * (1 - 0.55 * k) * fl, x = f.x - cx, y = f.y, g = ctx.createRadialGradient(x, y, 0, x, y, r);\n"
"      if (f.big) { g.addColorStop(0, 'rgba(255,215,255,' + 0.95 * a + ')'); g.addColorStop(0.3, 'rgba(200,70,255,' + 0.8 * a + ')'); g.addColorStop(0.7, 'rgba(100,20,200,' + 0.4 * a + ')'); }\n"
"      else { g.addColorStop(0, 'rgba(255,170,150,' + 0.95 * a + ')'); g.addColorStop(0.3, 'rgba(230,24,42,' + 0.85 * a + ')'); g.addColorStop(0.7, 'rgba(120,4,20,' + 0.45 * a + ')'); }\n"
"      g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); }\n    ctx.restore(); }")
s = s[:a0] + new + s[a1:]
open(p, 'w', encoding='utf8').write(s)
print('ok')
