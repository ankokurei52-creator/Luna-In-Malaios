import sys, os, re
root = sys.argv[1]
def rd(p): return open(os.path.join(root, p), encoding='utf8').read()
def wr(p, s): open(os.path.join(root, p), 'w', encoding='utf8').write(s)
def edit(p, pairs):
    s = rd(p)
    for a, b in pairs:
        assert s.count(a) == 1, (p, a[:70], s.count(a)); s = s.replace(a, b)
    wr(p, s)

# 1. range 215
s = rd('game.js')
s = re.sub(r'((?:front|back): )(\d+)', lambda m: m.group(1) + ('215' if int(m.group(2)) > 215 else m.group(2)), s)
for a, b in [("reach: 230, chargedReach: 230,", "reach: 215, chargedReach: 215,"), ("const MELEE_FRONT = 230;", "const MELEE_FRONT = 215;")]:
    assert s.count(a) == 1; s = s.replace(a, b)
wr('game.js', s)

edit('game.js', [
 # 2. destroy enemy projectiles with every charged attack
 ("const MELEE_FRONT = 215;",
  "// charged attacks destroy enemy projectiles inside their area (pal = effect colours)\n"
  "const PAL_BLUE = ['#ffffff', '#9ad0ff', '#b06aff', '#6a8aff'], PAL_FIRE = ['#ffffff', '#ffd04a', '#ff7a1a', '#e0301a'];\n"
  "function destroyProj(x0, x1, y0, y1, pal) { for (const b of G.eproj) { if (b.life <= 0) continue; const by = b.ground ? GROUND_Y - 20 : b.y;\n"
  "    if (b.x < x0 || b.x > x1 || by < y0 || by > y1) continue; b.life = 0; G.shake = Math.max(G.shake, 5); ring(b.x, by, 20, pal[1], 0.3);\n"
  "    for (let i = 0; i < 14; i++) { const an = Math.random() * 6.283, sp = 200 + Math.random() * 500; G.fx.push({ x: b.x, y: by, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp - 60, t: 0, life: 0.25 + Math.random() * 0.3, col: pal[i % pal.length], s: 2 + (Math.random() * 3 | 0), g: 500, dr: 1.2, bn: 0.3 }); }\n"
  "    if (typeof sparkle === 'function') for (let i = 0; i < 6; i++) sparkle(b.x, by, true, 0, 0, true); addText(b.x, by - 30, 'DESTROYED', pal[1]); } }\n"
  "const MELEE_FRONT = 215;"),
 ("const fr = Math.min(w.front, MELEE_FRONT), bk = Math.min(w.back, MELEE_FRONT), x0 = p.x - (p.face > 0 ? bk : fr), x1 = p.x + (p.face > 0 ? fr : bk);",
  "const fr = Math.min(w.front, MELEE_FRONT), bk = Math.min(w.back, MELEE_FRONT), x0 = p.x - (p.face > 0 ? bk : fr), x1 = p.x + (p.face > 0 ? fr : bk);\n          if (a.charged) destroyProj(x0, x1, py() - 240, py() + 50, a.wpn === 'scythe' ? PAL_BLUE : ['#ffffff', '#ffe08a', '#9ad0ff', '#6a8aff']);"),
 ("        if (a.wpn !== 'sword' && !a.charged || a.wpn === 'scythe') vfxHitbox(a);",
  "        if (a.wpn === 'spear' && a.charged && k >= 0.3 && k <= 0.9) destroyProj(p.x - (p.face > 0 ? 40 : MELEE_FRONT), p.x + (p.face > 0 ? MELEE_FRONT : 40), py() - 240, py() + 50, PAL_FIRE);\n        if (a.wpn !== 'sword' && !a.charged || a.wpn === 'scythe') vfxHitbox(a);"),
 ("    for (const e of G.enemies) if (!e.dead && !c.hit.has(e) && Math.abs(e.x - c.x) < (e.boss ? 70 : 34) + 30) {",
  "    destroyProj(c.x - 60, c.x + 60, c.y - 110, c.y + 110, PAL_BLUE);\n    for (const e of G.enemies) if (!e.dead && !c.hit.has(e) && Math.abs(e.x - c.x) < (e.boss ? 70 : 34) + 30) {"),
 ("    for (const e of G.enemies) if (!e.dead && !sp.hit.has(e) && Math.abs(e.x - sp.x) < (e.boss ? 80 : 44)) {",
  "    destroyProj(sp.x - 70, sp.x + 90, sp.y - 100, sp.y + 100, PAL_FIRE);\n    for (let i = 0; i < 3; i++) G.fx.push({ x: sp.x - sp.d * (10 + Math.random() * 90), y: sp.y + (Math.random() - .5) * 40, vx: -sp.d * 80 + (Math.random() - .5) * 120, vy: -80 - Math.random() * 200, t: 0, life: 0.35 + Math.random() * 0.35, col: PAL_FIRE[Math.random() * 4 | 0], s: 3 + (Math.random() * 5 | 0), g: -350, dr: 1.5 });   // flames rise off the spear\n    for (const e of G.enemies) if (!e.dead && !sp.hit.has(e) && Math.abs(e.x - sp.x) < (e.boss ? 80 : 44)) {"),
 # 3. heavier spear impact
 ("  G.slashes.push({ x: e.x, y: ey, a: 0, t: 0, big: true, spear: true, face: f, kind }); G.shake = Math.max(G.shake, up ? 16 : 9);",
  "  G.slashes.push({ x: e.x, y: ey, a: 0, t: 0, big: true, spear: true, face: f, kind }); G.shake = Math.max(G.shake, up ? 20 : 14); G.hitstop = Math.max(G.hitstop, 0.07); G.flash = Math.max(G.flash, 0.12);\n"
  "  ring(e.x, GROUND_Y - 10, 40, '#ffffff', 0.35); dust(e.x, 10);   // heavy: ground shockwave + dust\n"
  "  for (let i = 0; i < 8; i++) G.fx.push({ x: e.x + (Math.random() - .5) * 50, y: GROUND_Y - 4, vx: (Math.random() - .5) * 700, vy: -250 - Math.random() * 450, t: 0, life: 0.6, col: i % 2 ? '#5a4650' : '#8a7078', s: 4 + (Math.random() * 4 | 0), g: 1600, bn: 0.35 });   // rock chips"),
])

edit('render.js', [
 # heavier thrust streak
 ("len = Ls * (0.45 + 0.75 * env), bw = Ls * 0.05;", "len = Ls * (0.6 + 1.0 * env), bw = Ls * 0.085;"),
 # heavy start-of-swing burst + flames on the melee part of a charged spear
 ("  if (a !== wAtk) { wAtk = a; wpts = []; wprev = null; wv = [0, 0]; } // each swing starts with a clean trail",
  "  if (a !== wAtk) { wAtk = a; wpts = []; wprev = null; wv = [0, 0]; } // each swing starts with a clean trail\n"
  "  if (a && kind === 'spear' && a.charged && !p.dead && dt > 0) { const w0 = weaponTip(p, 'spear'); for (let i = 0; i < 3; i++) G.fx.push({ x: w0.t[0] + (Math.random() - .5) * 26, y: w0.t[1] + (Math.random() - .5) * 26, vx: (Math.random() - .5) * 140, vy: -100 - Math.random() * 260, t: 0, life: 0.3 + Math.random() * 0.4, col: PAL_FIRE[Math.random() * 4 | 0], s: 3 + (Math.random() * 5 | 0), g: -300, dr: 1.4 }); }"),
 ("  if (live && kind === 'spear' && (speed > 350 || a.i === 0)) for",
  "  if (live && kind === 'spear' && !a.heavy) { a.heavy = true; G.shake = Math.max(G.shake, 6); dust(p.x + p.face * 40, 8); ring(w.t[0], w.t[1], 16, '#ff5a70', 0.3); }   // heavy wind-up thud\n"
  "  if (live && kind === 'spear' && (speed > 350 || a.i === 0)) for"),
 # twisting gale + flame around the thrown charged spear
 ("  for (const sp of G.spears) { ctx.save(); ctx.translate(sp.x - cx, sp.y); ctx.scale(sp.d, 1);\n",
  "  for (const sp of G.spears) { ctx.save(); ctx.translate(sp.x - cx, sp.y); ctx.scale(sp.d, 1); drawGaleFlame(sp.t);\n"),
 ("function drawGaleFlame", "function drawGaleFlame") if False else ("function drawWeaponVfx() {",
  "// twisting gale (pale helices) wrapped around a flame core, drawn in the thrown spear's local space (+x = flight direction)\n"
  "function drawGaleFlame(t) {\n  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';\n"
  "  const flame = [[46, 'rgba(255,60,20,.30)'], [30, 'rgba(255,140,30,.45)'], [16, 'rgba(255,230,140,.7)']];\n"
  "  for (const [h, c] of flame) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(78, 0); for (let x = 70; x >= -190; x -= 10) ctx.lineTo(x, -h * (0.25 + (70 - x) / 330) * (0.8 + 0.25 * Math.sin(t * 40 + x * 0.1))); for (let x = -190; x <= 70; x += 10) ctx.lineTo(x, h * (0.25 + (70 - x) / 330) * (0.8 + 0.25 * Math.sin(t * 38 + x * 0.12))); ctx.closePath(); ctx.fill(); }\n"
  "  for (let s = 0; s < 4; s++) { const ph = s * Math.PI / 2, col = s % 2 ? 'rgba(255,170,60,.9)' : 'rgba(200,235,255,.9)'; ctx.strokeStyle = col; ctx.lineWidth = s % 2 ? 3 : 2.2; ctx.beginPath();\n"
  "    for (let x = 80; x >= -200; x -= 5) { const k = (80 - x) / 280, amp = 12 + 34 * k, y = Math.sin(x * 0.075 - t * 26 + ph) * amp; if (x === 80) ctx.moveTo(x, y); else ctx.lineTo(x, y); } ctx.globalAlpha = 0.9; ctx.stroke(); }\n"
  "  ctx.restore(); }\n"
  "function drawWeaponVfx() {"),
])
print('applied')
