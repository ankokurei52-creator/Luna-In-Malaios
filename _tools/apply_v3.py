import sys, os
root = sys.argv[1]
def rd(p): return open(os.path.join(root, p), encoding='utf8').read()
def wr(p, s): open(os.path.join(root, p), 'w', encoding='utf8').write(s)
def edit(p, pairs):
    s = rd(p)
    for a, b in pairs:
        assert s.count(a) == 1, (p, a[:70], s.count(a)); s = s.replace(a, b)
    wr(p, s)

# ---------------- game.js ----------------
s = rd('game.js')
i0 = s.index("            if (a.wpn === 'sword' && a.charged) damageEnemy(e, CFG.chargedSlash")
mark = "// charged scythe heals 40 once, however many enemies it hits\n"
i1 = s.index(mark, i0) + len(mark)
new_hit = """            if (a.wpn === 'sword') damageEnemy(e, a.charged ? CFG.chargedSlash : CFG.slash, a.charged ? CFG.chargedKnock : CFG.knock, !!a.charged, p.x + p.face * 60);
            else { damageEnemy(e, a.dmg, a.kb, a.charged || a.wpn === 'spear', p.x + p.face * 60); if (a.wpn === 'spear') spearImpact(e, a); else scytheImpact(e, a); }
            meleeHeal(a); // identical heal for every melee hit: sword, scythe, spear, charged or not
"""
s = s[:i0] + new_hit + s[i1:]
wr('game.js', s)
edit('game.js', [
 ("if (e.dead || a.hit.has(e) || e.x + ew < x0 || e.x - ew > x1 || p.y > 150 + eh) continue;",
  "if (e.dead || a.hit.has(e) || e.x + ew < x0 || e.x - ew > x1 || p.y > 150 + eh || (e.type === 'ghand' && e.st !== 'stuck')) continue;"),
 ("const spearDef = i => ({ anim: 'sp', dur: SP_DUR[i], win: [{ k: [0.42, 0.62], front: 330, back: 0 }] });",
  "const SP_KB = [900, 900, 1900];                                    // the 3rd hit (upward swing) has big knockback\nconst spearDef = i => [\n  { anim: 'sp', dur: SP_DUR[0], win: [{ k: [0.42, 0.62], front: 330, back: 0 }] },      // hit 1: forward thrust\n  { anim: 'sp2', dur: SP_DUR[1], win: [{ k: [0.3, 0.8], front: 280, back: 280 }] },     // hit 2: all-round spin\n  { anim: 'sp3', dur: SP_DUR[2], win: [{ k: [0.4, 0.66], front: 300, back: 50 }] }][i]; // hit 3: high swing upward"),
 ("p.atk = { def, t: 0, charged, wpn, hit: new Set(), fx: false, healed: false,", "p.atk = { def, t: 0, charged, wpn, hit: new Set(), fx: false, healed: false, i,"),
 ("kb: wpn === 'spear' ? 900 : (charged ? 900 : CFG.knock) };", "kb: wpn === 'spear' ? (charged ? 900 : SP_KB[i]) : (charged ? 900 : CFG.knock) };"),
 ("    e.bob += dt; e.hit -= dt; e.stT += dt;\n    if (e.dead) { e.dead += dt; continue; }", "    e.bob += dt; e.hit -= dt; e.stT += dt; if (e.pop > 0) e.pop -= dt;\n    if (e.dead) { e.dead += dt; continue; }"),
 # fx physics: drag + ground bounce + blood splats
 ("else if (!f.img) { f.x += f.vx * dt; f.y += f.vy * dt; f.vy += (f.g === undefined ? 700 : f.g) * dt; } }",
  "else if (!f.img) { if (f.dr) { const m = Math.max(0, 1 - f.dr * dt); f.vx *= m; f.vy *= m; } f.x += f.vx * dt; f.y += f.vy * dt; f.vy += (f.g === undefined ? 700 : f.g) * dt;\n      if (f.bn && f.y > GROUND_Y + 4 && f.vy > 0) { if (f.splat) { addSplat(f.x, f.col, f.s); f.splat = false; } f.y = GROUND_Y + 4; f.vy *= -f.bn; f.vx *= 0.75; if (Math.abs(f.vy) < 40) f.life = Math.min(f.life, f.t + 0.08); } } }"),
 ("  for (const r of G.rings) r.t += dt; G.rings = G.rings.filter(r => r.t < r.life);", "  for (const r of G.rings) r.t += dt; G.rings = G.rings.filter(r => r.t < r.life);\n  if (G.splats) { for (const q of G.splats) q.t += dt; G.splats = G.splats.filter(q => q.t < 5); }"),
 ("function hurtPlayer(dmg, fromX, noKB) {",
  """function meleeHeal(a) { // same heal for every melee weapon: 1st enemy hit in a swing = 20, 2nd = 15, 3rd+ = 10, plus the Skills bonus
  const p = G.p, heal = [20, 15, 10][Math.min(a.hit.size, 3) - 1] + SK_HEAL[G.upg.Skills | 0];
  p.hp = Math.min(maxHp(), p.hp + heal); sfx('heal'); addText(p.x - 30, py() - 200, '+' + heal, '#7dffa0'); burst(p.x, py() - 100, 5, '#7dffa0', 120, -200);
}
const hitY = e => e.boss ? GROUND_Y - 120 : GROUND_Y - 80 - (e.hy || 0) * 0.5;
function spearImpact(e, a) {
  const p = G.p, f = p.face, ey = hitY(e), kind = a.i | 0, up = kind === 2, spin = kind === 1;
  G.slashes.push({ x: e.x, y: ey, a: 0, t: 0, big: true, spear: true, face: f, kind }); G.shake = Math.max(G.shake, up ? 16 : 9);
  for (let i = 0; i < 12; i++) { const an = spin ? Math.random() * 6.283 : up ? -Math.PI / 2 + (Math.random() - .5) * 1.2 + f * 0.3 : (f > 0 ? 0 : Math.PI) + (Math.random() - .5) * 0.8, sp = 380 + Math.random() * 620;
    G.fx.push({ x: e.x, y: ey, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp - 60, t: 0, life: 0.35 + Math.random() * 0.35, col: Math.random() < .5 ? '#ffffff' : '#ff3a58', s: 2 + (Math.random() * 2 | 0), g: 1100, dr: 0.9, bn: 0.4 }); }
  if (up && !e.boss) e.pop = 0.5; // the uppercut pops the enemy into the air
}
function scytheImpact(e, a) {
  const p = G.p, f = p.face, ey = hitY(e), n = a.charged ? 14 : 9;
  G.slashes.push({ x: e.x, y: ey, a: 0, t: 0, big: !!a.charged, scythe: true, face: f }); G.shake = Math.max(G.shake, a.charged ? 14 : 7);
  for (let i = 0; i < n; i++) { const an = (f > 0 ? -0.35 : Math.PI + 0.35) + (Math.random() - .5) * 1.7, sp = 220 + Math.random() * 520; // blood sprays forward along the swing, falls, splashes on the floor
    G.fx.push({ x: e.x + (Math.random() - .5) * 20, y: ey + (Math.random() - .5) * 30, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp - 120, t: 0, life: 0.6 + Math.random() * 0.5, col: ['#ff3a52', '#c0102c', '#7a0618'][i % 3], s: 3 + (Math.random() * 4 | 0), g: 1200, bn: 0.25, splat: true }); }
}
function hurtPlayer(dmg, fromX, noKB) {"""),
])

# ---------------- render.js ----------------
s = rd('render.js')
cut = s.index("\n// ================= weapon attack VFX")
s = s[:cut] + rd('_tools/vfx_tail2.js')
# replace the spear branch of drawSlashFx
a0 = s.index("  if (s.spear) { ctx.save(); ctx.translate(s.x - G.camX, s.y);")
endm = "spike(Math.PI, R * 1.3, 5 * (1 - k), '#ffffff'); ctx.restore(); return; }"
a1 = s.index(endm, a0) + len(endm)
s = s[:a0] + "  if (s.spear || s.scythe) { drawWeaponImpact(s, k); return; }" + s[a1:]
wr('render.js', s)
edit('render.js', [
 ("live = kk >= 0.38 && kk <= 0.85;", "live = p.atk.wpn === 'sword' && kk >= 0.38 && kk <= 0.85;"),
 ("  drawTerrain(cx);\n", "  drawTerrain(cx); drawSplats(cx);\n"),
 ("    ctx.save(); if (e.dead) {", "    ctx.save(); if (e.pop > 0) ctx.translate(0, -Math.sin(Math.min(1, (0.5 - e.pop) / 0.5) * Math.PI) * 80); if (e.dead) {"),
])

# ---------------- lunaanims.js ----------------
edit('lunaanims.js', [
 ("  spt: [[0, {}], [0.3,",
  """  sp2: [[0, {}], [0.22, { lean: -10, sh: -12, hy: -7, ffx: 28, fbx: -30, sw: 205, swl: 1, glow: 1, skirt: 1 }, 'out'], [0.3, { lean: -10, sh: -12, sw: 205 }, 'lin'],
    [0.82, { lean: 8, sh: 8, hy: -3, ffx: 30, fbx: -30, sw: 625, skirt: -2.4, glow: 1 }, 'lin'], [0.93, { lean: 4, sh: 2, sw: 640, skirt: -1 }, 'out'], [1, R0, 'io']],
  sp3: [[0, {}], [0.3, { lean: -12, sh: -16, hy: -4, ffx: 26, fbx: -30, sw: 300, swl: 1, glow: 1, skirt: 0.8 }, 'out'], [0.4, { lean: -14, sh: -18, hy: -4, sw: 300 }, 'lin'],
    [0.52, { lean: 16, sh: 24, hy: -2, ffx: 42, fbx: -32, sw: 455, skirt: -2.2 }, 'in'], [0.66, { lean: 20, sh: 28, hy: -4, sw: 560, skirt: -2 }, 'out'], [1, R0, 'io']],
  spt: [[0, {}], [0.3,"""),
 ("a === 'sp' || a === 'spt') t = p.atk", "a === 'sp' || a === 'sp2' || a === 'sp3' || a === 'spt') t = p.atk"),
 ("sc1: 1, scc: 1, sp: 1, spt: 1,", "sc1: 1, scc: 1, sp: 1, sp2: 1, sp3: 1, spt: 1,"),
])
print('v3 applied')
