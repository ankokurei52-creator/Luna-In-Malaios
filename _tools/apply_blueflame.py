import sys, os, re
root = sys.argv[1]
def edit(p, pairs):
    s = open(os.path.join(root, p), encoding='utf8').read()
    for a, b in pairs:
        assert s.count(a) == 1, (p, a[:70], s.count(a)); s = s.replace(a, b)
    open(os.path.join(root, p), 'w', encoding='utf8').write(s)

edit('game.js', [
 ("PAL_FIRE = ['#ffffff', '#ffd04a', '#ff7a1a', '#e0301a'];", "PAL_FIRE = ['#ffffff', '#7ad0ff', '#3a6aff', '#8a3aff'];   // spear flame is blue"),
 ("a.wpn === 'scythe' ? PAL_BLUE : ['#ffffff', '#ffe08a', '#9ad0ff', '#6a8aff']);", "a.wpn === 'scythe' ? PAL_BLUE : PAL_FIRE);"),
 # flame keeps burning + purple trail particles behind the gale
 ("    for (let i = 0; i < 3; i++) G.fx.push({ x: sp.x - sp.d * (10 + Math.random() * 90),",
  "    for (let i = 0; i < 4; i++) { const bx = 20 + Math.random() * 180, ph = (i % 2) * Math.PI, y = Math.sin((80 - -bx) * 0.075 - sp.t * 26 + ph) * (12 + 34 * (bx + 0) / 280); G.fx.push({ x: sp.x - sp.d * bx, y: sp.y + y, vx: -sp.d * (30 + Math.random() * 90), vy: (Math.random() - .5) * 60, t: 0, life: 0.4 + Math.random() * 0.4, col: ['#b06aff', '#8a3aff', '#d09aff', '#5a1aa0'][i], s: 2 + (Math.random() * 3 | 0), g: 0, dr: 1.2 }); }   // purple particles trail behind the red gale\n"
  "    for (let i = 0; i < 3; i++) G.fx.push({ x: sp.x - sp.d * (10 + Math.random() * 90),"),
])

edit('render.js', [
 # gale red, flame blue and always burning
 ("  const flame = [[46, 'rgba(255,60,20,.30)'], [30, 'rgba(255,140,30,.45)'], [16, 'rgba(255,230,140,.7)']];",
  "  const flame = [[58, 'rgba(40,60,255,.32)'], [38, 'rgba(70,150,255,.5)'], [20, 'rgba(210,240,255,.8)']];"),
 ("(0.8 + 0.25 * Math.sin(t * 40 + x * 0.1))); for (let x = -190", "(0.75 + 0.3 * Math.sin(t * 40 + x * 0.1) + 0.12 * Math.sin(t * 91 + x * 0.23))); for (let x = -190"),
 ("(0.8 + 0.25 * Math.sin(t * 38 + x * 0.12))); ctx.closePath()", "(0.75 + 0.3 * Math.sin(t * 38 + x * 0.12) + 0.12 * Math.sin(t * 83 + x * 0.19))); ctx.closePath()"),
 ("col = s % 2 ? 'rgba(255,170,60,.9)' : 'rgba(200,235,255,.9)'; ctx.strokeStyle = col; ctx.lineWidth = s % 2 ? 3 : 2.2;",
  "col = s % 2 ? 'rgba(255,90,120,.95)' : 'rgba(255,40,60,.95)'; ctx.strokeStyle = col; ctx.lineWidth = s % 2 ? 4 : 3;"),
 # thicker spear streak & trail
 ("len = Ls * (0.6 + 1.0 * env), bw = Ls * 0.085;", "len = Ls * (0.7 + 1.2 * env), bw = Ls * 0.14;"),
 ("ins = (b.kind === 'scythe' ? (b.big ? 0.98 : 0.8) : 0.16) * L[0];", "ins = (b.kind === 'scythe' ? (b.big ? 0.98 : 0.8) : 0.42) * L[0];"),
 ("const wLife = k => k === 'spear' ? 0.18 : 0.28;", "const wLife = k => k === 'spear' ? 0.26 : 0.28;\nlet flt = [];   // flame trail puffs along the spear tip: they grow, rise and fade over the attack"),
 ("  return ['#4a0010', '#d0102c', '#ff6a82'][layer];", "  return big ? ['#1a1470', '#5a3aff', '#a8d4ff'][layer] : ['#4a0010', '#d0102c', '#ff6a82'][layer];"),
 # flame trail spawn / age
 ("function weaponVfxStep(dt) {\n  sparkleStep(dt); const p = G.p;",
  "function weaponVfxStep(dt) {\n  sparkleStep(dt); const p = G.p; for (const f of flt) f.age += dt; flt = flt.filter(f => f.age < f.life);"),
 ("  if (live && kind === 'spear' && !a.heavy)",
  "  if (live && kind === 'spear') { const big = !!a.charged, pv = wprev ? wprev.t : w.t, st = Math.max(1, Math.min(6, Math.round(Math.hypot(w.t[0] - pv[0], w.t[1] - pv[1]) / 18))); // flame puffs along the tip path\n"
  "    for (let q = 1; q <= st; q++) { const u = q / st; flt.push({ x: pv[0] + (w.t[0] - pv[0]) * u + (Math.random() - .5) * 10, y: pv[1] + (w.t[1] - pv[1]) * u + (Math.random() - .5) * 10, age: 0, life: 0.45 + Math.random() * 0.25, r: (big ? 26 : 20) + Math.random() * 10, big, rise: 40 + Math.random() * 60 }); } if (flt.length > 90) flt.splice(0, flt.length - 90); }\n"
  "  if (live && kind === 'spear' && !a.heavy)"),
 # draw flame trail
 ("function drawWeaponVfx() {\n  const cx = G.camX, p = G.p; drawSparkles(cx);",
  "function drawWeaponVfx() {\n  const cx = G.camX, p = G.p; drawSparkles(cx);\n"
  "  if (flt.length) { ctx.save(); ctx.globalCompositeOperation = 'lighter';\n"
  "    for (const f of flt) { const k = f.age / f.life, r = f.r * (0.5 + 1.7 * k), x = f.x - cx, y = f.y - f.rise * f.age, g = ctx.createRadialGradient(x, y, 0, x, y, r), a = Math.pow(1 - k, 1.4);\n"
  "      if (f.big) { g.addColorStop(0, 'rgba(220,245,255,' + 0.9 * a + ')'); g.addColorStop(0.35, 'rgba(70,150,255,' + 0.7 * a + ')'); g.addColorStop(0.75, 'rgba(120,50,230,' + 0.35 * a + ')'); }\n"
  "      else { g.addColorStop(0, 'rgba(255,230,230,' + 0.9 * a + ')'); g.addColorStop(0.35, 'rgba(255,60,80,' + 0.7 * a + ')'); g.addColorStop(0.75, 'rgba(140,20,60,' + 0.35 * a + ')'); }\n"
  "      g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); }\n    ctx.restore(); }"),
])
print('applied')
