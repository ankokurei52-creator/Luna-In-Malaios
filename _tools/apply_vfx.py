import sys, os
root = sys.argv[1]
def edit(p, pairs):
    s = open(os.path.join(root, p), encoding='utf8').read()
    for a, b in pairs:
        assert s.count(a) == 1, (p, a[:60], s.count(a)); s = s.replace(a, b)
    open(os.path.join(root, p), 'w', encoding='utf8').write(s)

edit('render.js', [
 ("  lrig.step(dt, P, ext);\n", "  lrig.step(dt, P, ext); weaponVfxStep(dt);\n"),
 ("  drawTrail();\n", "  drawTrail(); drawWeaponVfx();\n"),
 # spear hits: sharp solid spike-burst
 ("function drawSlashFx(s) { // impact flash at the hit point (sword arcs are drawn by drawTrail)\n  if (s.arc) return; const k = s.t / 0.3;",
  "function drawSlashFx(s) { // impact flash at the hit point (sword arcs are drawn by drawTrail)\n  if (s.arc) return; const k = s.t / 0.3;\n  if (s.spear) { ctx.save(); ctx.translate(s.x - G.camX, s.y); ctx.globalAlpha = 1 - k * k; const R = 40 + k * 90; // hard spike-burst: solid needle star\n    const spike = (ang, len, w, col) => { ctx.save(); ctx.rotate(ang); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, -w); ctx.lineTo(len, 0); ctx.lineTo(0, w); ctx.lineTo(-len * 0.25, 0); ctx.closePath(); ctx.fill(); ctx.restore(); };\n    for (let i = 0; i < 8; i++) { const an = i * Math.PI / 4 + 0.2; spike(an, R * (i % 2 ? 0.55 : 0.9), 6 * (1 - k), i % 2 ? '#b0102a' : '#ff3a58'); }\n    spike(0, R * 1.9, 7 * (1 - k), '#ffffff'); spike(Math.PI, R * 1.3, 5 * (1 - k), '#ffffff'); ctx.restore(); return; }"),
])
edit('game.js', [
 ("            else { damageEnemy(e, a.dmg, a.kb, a.charged || a.wpn === 'spear', p.x + p.face * 60);",
  "            else { damageEnemy(e, a.dmg, a.kb, a.charged || a.wpn === 'spear', p.x + p.face * 60);\n              if (a.wpn === 'spear') { G.slashes.push({ x: e.x, y: (e.boss ? GROUND_Y - 120 : GROUND_Y - 80 - (e.hy || 0) * 0.5), a: 0, t: 0, big: true, spear: true }); G.shake = Math.max(G.shake, 9); }"),
])
s = open(os.path.join(root, 'render.js'), encoding='utf8').read()
s += open(os.path.join(root, '_tools', 'vfx_tail.js'), encoding='utf8').read()
open(os.path.join(root, 'render.js'), 'w', encoding='utf8').write(s)
print('vfx applied')
