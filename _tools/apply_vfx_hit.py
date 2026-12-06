import sys, os
root = sys.argv[1]
def edit(p, pairs):
    s = open(os.path.join(root, p), encoding='utf8').read()
    for a, b in pairs:
        assert s.count(a) == 1, (p, a[:70], s.count(a)); s = s.replace(a, b)
    open(os.path.join(root, p), 'w', encoding='utf8').write(s)

edit('game.js', [
 # shared landing code
 ("function spearImpact(e, a) {",
  "function meleeLand(e, a) { const p = G.p; a.hit.add(e); damageEnemy(e, a.dmg, a.kb, a.charged || a.wpn === 'spear', p.x + p.face * 60); if (a.wpn === 'spear') spearImpact(e, a); else scytheImpact(e, a); meleeHeal(a); }\n"
  "// the visible slash / streak is also a hitbox: the weapon's hand->tip line and the swept tip trail (wpts) damage anything they touch\n"
  "function vfxHitbox(a) {\n  const p = G.p, d = a.def, k = a.t / d.dur; if (!d.win || !d.win.length || p.dead) return;\n  if (!(d.win.some(q => k >= q.k[0] - 0.1 && k <= q.k[1] + 0.05))) return;\n"
  "  const w = weaponTip(p, a.wpn), pts = [w.t, w.b, w.h, [(w.t[0] + w.b[0]) / 2, (w.t[1] + w.b[1]) / 2], [(w.t[0] + w.h[0]) / 2, (w.t[1] + w.h[1]) / 2]];\n"
  "  for (const o of wpts) if (o.kind === a.wpn) pts.push([o.x, o.y]);\n"
  "  const padX = a.wpn === 'scythe' ? (a.charged ? 70 : 48) : 30, padY = a.wpn === 'scythe' ? (a.charged ? 60 : 40) : 24;\n"
  "  for (const e of G.enemies) {\n    if (e.dead || a.hit.has(e) || (e.type === 'ghand' && e.st !== 'stuck')) continue;\n"
  "    const ew = e.ew || (e.boss ? 70 : 28), eh = e.boss ? 110 : 62, ey = hitY(e);\n"
  "    if (pts.some(q => Math.abs(q[0] - e.x) < ew + padX && Math.abs(q[1] - ey) < eh + padY)) meleeLand(e, a);\n  }\n}\n"
  "function spearImpact(e, a) {"),
 ("            a.hit.add(e);\n            if (a.wpn === 'sword') damageEnemy(e, a.charged ? CFG.chargedSlash : CFG.slash, a.charged ? CFG.chargedKnock : CFG.knock, !!a.charged, p.x + p.face * 60);\n            else { damageEnemy(e, a.dmg, a.kb, a.charged || a.wpn === 'spear', p.x + p.face * 60); if (a.wpn === 'spear') spearImpact(e, a); else scytheImpact(e, a); }\n            meleeHeal(a); // identical heal for every melee hit: sword, scythe, spear, charged or not\n          }\n        }",
  "            if (a.wpn === 'sword') { a.hit.add(e); damageEnemy(e, a.charged ? CFG.chargedSlash : CFG.slash, a.charged ? CFG.chargedKnock : CFG.knock, !!a.charged, p.x + p.face * 60); meleeHeal(a); }\n            else meleeLand(e, a); // identical heal for every melee hit: sword, scythe, spear, charged or not\n          }\n        }\n        if (a.wpn !== 'sword' && !a.charged || a.wpn === 'scythe') vfxHitbox(a); // anything the VFX touches is hit too"),
 ("ring(p.x, py() - 80, 20, wpn === 'scythe' ? '#7dffa0' : '#ffd04a', 0.4); }", "ring(p.x, py() - 80, 20, '#8a6aff', 0.4); }"),
 # scythe impact: red/purple droplets + flashy sparks; charged blue/purple
 ("col: ['#ff3a52', '#c0102c', '#7a0618'][i % 3], s: 3 + (Math.random() * 4 | 0), g: 1200, bn: 0.25, splat: true }); }\n}",
  "col: (a.charged ? ['#6a8aff', '#8a3aff', '#3a2a9a'] : ['#ff3a52', '#c0102c', '#8a2ab0'])[i % 3], s: 3 + (Math.random() * 4 | 0), g: 1200, bn: 0.25, splat: !a.charged }); }\n"
  "  for (let i = 0; i < 10; i++) { const an = Math.random() * 6.283, sp = 300 + Math.random() * 700; G.fx.push({ x: e.x, y: ey, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp - 80, t: 0, life: 0.2 + Math.random() * 0.3, col: i % 3 === 0 ? '#ffffff' : a.charged ? (i % 2 ? '#9ad0ff' : '#b06aff') : (i % 2 ? '#ff2a48' : '#c04aff'), s: 2 + (Math.random() * 2 | 0), g: 700, dr: 1.2, bn: 0.3 }); }\n  ring(e.x, ey, a.charged ? 46 : 30, a.charged ? '#8a8aff' : '#ff3a58', 0.3);\n}"),
 ("col: Math.random() < .5 ? '#ffffff' : '#ff3a58', s: 2 + (Math.random() * 2 | 0), g: 1100, dr: 0.9, bn: 0.4 }); }\n  if (up",
  "col: ['#ffffff', '#ff3a58', '#ff1a3a'][i % 3], s: 2 + (Math.random() * 3 | 0), g: 1100, dr: 0.9, bn: 0.4 }); }\n  ring(e.x, ey, 34, '#ff3a58', 0.28);\n  if (up"),
])

edit('render.js', [
 # trail: scythe wider, sharper, purple+red; charged blue+purple; spear red
 ("    for (const L of [[1.0, '#4a0010', 0.75], [0.62, '#c0102c', 0.9], [0.3, '#ff6a82', 0.95]]) for (let i = 1; i < wpts.length; i++) {\n      const a = wpts[i - 1], b = wpts[i]; if (a.kind !== b.kind) continue;\n      const ag = Math.min(1, ((a.age + b.age) / 2) / wLife(b.kind)), al = Math.pow(1 - ag, 1.3) * L[2], ins = (b.kind === 'scythe' ? 0.34 : 0.16) * L[0] * (b.big ? 1.25 : 1);\n      ctx.globalAlpha = al; ctx.fillStyle = L[1]; ctx.beginPath();",
  "    for (const L of [[1.0, 0, 0.75], [0.62, 1, 0.9], [0.3, 2, 0.95]]) for (let i = 1; i < wpts.length; i++) {\n      const a = wpts[i - 1], b = wpts[i]; if (a.kind !== b.kind) continue;\n      const ag = Math.min(1, ((a.age + b.age) / 2) / wLife(b.kind)), al = Math.pow(1 - ag, 1.6) * L[2], ins = (b.kind === 'scythe' ? (b.big ? 0.98 : 0.8) : 0.16) * L[0];\n      ctx.globalAlpha = al; ctx.fillStyle = trailCol(b.kind, b.big, L[1], i / wpts.length); ctx.beginPath();"),
 ("ctx.globalAlpha = Math.pow(1 - Math.min(1, ((a.age + b.age) / 2) / wLife(b.kind)), 1.2); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.6;",
  "ctx.globalAlpha = Math.pow(1 - Math.min(1, ((a.age + b.age) / 2) / wLife(b.kind)), 1.2); ctx.strokeStyle = b.kind === 'scythe' && b.big ? '#cfe4ff' : '#ffffff'; ctx.lineWidth = b.kind === 'scythe' ? 1.8 : 2.6;"),
 ("const wLife = k => k === 'spear' ? 0.18 : 0.28;",
  "const wLife = k => k === 'spear' ? 0.18 : 0.28;\n// trail palette: spear red; scythe purple+red; any fully charged weapon blue+purple\nfunction trailCol(kind, big, layer, u) {\n  if (big) return ['#1a1470', '#5a3aff', '#a8d4ff'][layer];\n  if (kind === 'scythe') return [['#3a0a5a', '#7a1a9a'][u > 0.5 ? 1 : 0], ['#b0102c', '#d02a8a'][u > 0.5 ? 1 : 0], '#ff7a9a'][layer];\n  return ['#4a0010', '#d0102c', '#ff6a82'][layer];\n}"),
 # scythe particles: flashy red/purple sparks + droplets, charged blue/purple
 ("col: ['#ff3a52', '#c0102c', '#7a0618'][wframe % 3], s: 3 + (Math.random() * 3 | 0), g: 1200, bn: 0.25, splat: true }); } // droplets leave along the swing's tangent",
  "col: (a.charged ? ['#6a8aff', '#8a3aff', '#3a2a9a'] : ['#ff3a52', '#c0102c', '#8a2ab0'])[wframe % 3], s: 3 + (Math.random() * 3 | 0), g: 1200, bn: 0.25, splat: !a.charged }); } // droplets leave along the swing's tangent\n"
  "  if (live && kind === 'scythe' && speed > 350) for (let i = 0; i < 2; i++) { const an = Math.random() * 6.283, sp = 150 + Math.random() * 500; G.fx.push({ x: w.t[0] + (Math.random() - .5) * 30, y: w.t[1] + (Math.random() - .5) * 30, vx: wv[0] * 0.15 + Math.cos(an) * sp, vy: wv[1] * 0.15 + Math.sin(an) * sp, t: 0, life: 0.15 + Math.random() * 0.25, col: i ? '#ffffff' : a.charged ? (Math.random() < .5 ? '#9ad0ff' : '#b06aff') : (Math.random() < .5 ? '#ff2a48' : '#c04aff'), s: 2 + (Math.random() * 2 | 0), g: 500, dr: 1.5, bn: 0.3 }); } // flashy sparks\n"
  "  if (live && kind === 'spear' && (speed > 350 || a.i === 0)) for (let i = 0; i < 2; i++) { const an = Math.random() * 6.283, sp = 120 + Math.random() * 420; G.fx.push({ x: w.t[0], y: w.t[1], vx: wv[0] * 0.12 + Math.cos(an) * sp, vy: wv[1] * 0.12 + Math.sin(an) * sp, t: 0, life: 0.15 + Math.random() * 0.25, col: ['#ffffff', '#ff2a48', '#ff6a82'][i + (Math.random() < .4 ? 1 : 0)], s: 2 + (Math.random() * 2 | 0), g: 500, dr: 1.5, bn: 0.3 }); }"),
 # impact sprite: scythe red/purple + charged blue/purple, wider and sharper
 ("  const sc = px((g, k) => { const R = 40 + Math.min(1, k * 2.2) * 44;\n    g.fillStyle = '#b0102a'; g.beginPath(); g.arc(-R * 0.35, 0, R, -1.05, 1.05); g.arc(-R * 0.1, 0, R * 0.93, 1.05, -1.05, true); g.closePath(); g.fill();\n    g.strokeStyle = '#ffffff'; g.lineWidth = 2.4 * (1 - k * 0.7);",
  "  const scy = (c0, c1, c2, edge) => px((g, k) => { const R = 52 + Math.min(1, k * 2.2) * 56, an0 = 1.25;\n    g.fillStyle = c0; g.beginPath(); g.arc(-R * 0.35, 0, R, -an0, an0); g.arc(-R * 0.02, 0, R * 0.9, an0, -an0, true); g.closePath(); g.fill();\n    g.fillStyle = c1; g.beginPath(); g.arc(-R * 0.35, 0, R * 0.99, -an0 * 0.85, an0 * 0.85); g.arc(-R * 0.2, 0, R * 0.93, an0 * 0.85, -an0 * 0.85, true); g.closePath(); g.fill();\n    g.strokeStyle = edge; g.lineWidth = 2.4 * (1 - k * 0.7);"),
 ("g.fillStyle = i % 2 ? '#8a0c20' : '#d01a38'; g.beginPath(); g.moveTo(sx + qx, sy + qy); g.lineTo(ex, ey); g.lineTo(sx - qx, sy - qy); g.closePath(); g.fill(); } });\n  return { spear: [sp(0), sp(1), sp(2)], scythe: sc };",
  "g.fillStyle = i % 2 ? c2 : c1; g.beginPath(); g.moveTo(sx + qx, sy + qy); g.lineTo(ex, ey); g.lineTo(sx - qx, sy - qy); g.closePath(); g.fill(); } });\n  const sc = scy('#6a0f8a', '#c0102c', '#8a2ab0', '#ffe0f0'), scC = scy('#2a1a9a', '#7a4aff', '#4a8aff', '#d8ecff');\n  return { spear: [sp(0), sp(1), sp(2)], scythe: sc, scytheC: scC };"),
 ("const set = s.scythe ? IMP.scythe : IMP.spear[s.kind | 0], fi = Math.min(7, Math.floor(k * 8)), sc = s.scythe ? (s.big ? 1.45 : 1.05) : 1.05;",
  "const set = s.scythe ? (s.big ? IMP.scytheC : IMP.scythe) : IMP.spear[s.kind | 0], fi = Math.min(7, Math.floor(k * 8)), sc = s.scythe ? (s.big ? 1.6 : 1.2) : 1.05;"),
])
print('applied')
