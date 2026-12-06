import sys, os
root = sys.argv[1]
p = os.path.join(root, 'render.js'); s = open(p, encoding='utf8').read()
def rep(a, b):
    global s
    assert s.count(a) == 1, (a[:70], s.count(a)); s = s.replace(a, b)

rep("  for (const e of G.enemies) {\n    const sx = e.x - cx, hy = e.hy || 0;", "  drawGalahWorld(cx);\n  for (const e of G.enemies) {\n    if (e.galah || e.type === 'ghand') continue;\n    const sx = e.x - cx, hy = e.hy || 0;")
rep("    if (e.boss) { const m = e.st === 'slam'", "    if (e.type === 'rkunti') { const m = e.mode || 'idle', set = (e.hit > 0 ? EN_HIT : EN).rkunti[m]; spr = set[Math.max(0, Math.min(set.length - 1, e.af || 0))]; s = 4.2; ax = 45; ay = EGY; y = GROUND_Y + 8 - (e.hy || 0); if (e.st === 'intro') ctx.globalAlpha = Math.min(1, e.stT / 1.2); }\n    else if (NEWT[e.type]) { const m = newMode(e), set = (e.hit > 0 ? EN_HIT : EN)[e.type][m]; spr = set[Math.max(0, Math.min(set.length - 1, e.af || 0))]; const d = NEWT[e.type]; s = d.s; ax = d.ax; ay = d.ay; y = GROUND_Y + 8 - hy; }\n    else if (e.boss) { const m = e.st === 'slam'")
rep("    if (!e.dead && !e.boss) { bar(sx - 34, y - 78 * 3 + 10, 68, 6,", "    if (!e.dead && !e.boss && e.st !== 'cling') { const bh = NEWT[e.type] ? NEWT[e.type].bh : 78 * 3; bar(sx - 34, y - bh + 10, 68, 6,")
rep("    if (e.st === 'wind' && !e.dead) txt('!', sx, y - 78 * 3 - 6,", "    if (e.st === 'wind' && !e.dead && !NEWT[e.type]) txt('!', sx, y - 78 * 3 - 6,")
rep("  // Luna (skeletal rig -> sprite)", "  if (p.clingers) for (const t of p.clingers) { const set = EN.tuyul.cling, spr = set[(t.af || 0) % set.length]; blit(spr, 30, 52, p.x - cx + p.face * 6, py() - 40, p.face < 0, 3.2); }\n  // Luna (skeletal rig -> sprite)")
rep("    else if (b.blood) {", "    else if (b.magic) { const g = ctx.createRadialGradient(x, b.y, 1, x, b.y, 34); g.addColorStop(0, '#f0ffd0'); g.addColorStop(.4, 'rgba(110,255,90,.9)'); g.addColorStop(1, 'rgba(20,120,40,0)'); ctx.fillStyle = g; ctx.fillRect(x - 34, b.y - 34, 68, 68); }\n    else if (b.blood) {")
rep("txt('POCONG AGUNG', 480, 200, '#ff3a58', 54, 'center'); }", "txt(BOSS_NAMES[curStage], 480, 200, '#ff3a58', 54, 'center'); }")
rep("txt('POCONG AGUNG', 480, 494, '#ffd0d8', 16, 'center'); }", "txt(BOSS_NAMES[curStage], 480, 494, '#ffd0d8', 16, 'center'); }")
rep("  txt('SOULS ' + G.kills, 24, 62, '#cfd6e8', 16);", "  txt('SOULS ' + G.upgSouls + '  (kills ' + G.kills + ')', 24, 62, '#cfd6e8', 16); txt(G.endless ? 'ENDLESS  wave ' + (G.wave || 0) + '   [K] leave' : G.spar ? 'SPARRING' : 'STAGE ' + curStage, 24, 168, '#ffe58a', 14);")
rep("  if (p.grab) { // button-mash prompt", "  if (p.clingers && p.clingers.length) { const f = (p.cmash || 0) / CFG.mashNeed;\n    ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(250, 150, 460, 120); txt('TUYUL CLINGING x' + p.clingers.length + '  MASH [ J ]', 480, 190, '#9aff9a', 26, 'center'); bar(290, 215, 380, 26, f, '#7dffa0', '#222'); txt('draining 5 blood / 0.5s', 480, 235, '#fff', 14, 'center'); }\n  if (p.grab) { // button-mash prompt")
rep("const prog = Math.min(1, p.x / BOSS_TRIGGER); bar(380, 18, 200, 8, prog,", "const prog = Math.min(1, p.x / BOSS_TRIGGER); if (!(G.endless || G.spar)) bar(380, 18, 200, 8, prog,")
rep("  txt('NEXT >', n.x + n.w / 2, n.y + 34, '#fff', 24, 'center');", "  txt('TO LUNA >', n.x + n.w / 2, n.y + 34, '#fff', 20, 'center');\n  for (const [b, l, c] of [[UPG_REPEAT, 'REPEAT', '#4a3406'], [UPG_ENDLESS, 'ENDLESS', '#1a2030']]) { ctx.fillStyle = c; ctx.fillRect(b.x, b.y, b.w, b.h); ctx.strokeStyle = '#ffd04a'; ctx.lineWidth = 3; ctx.strokeRect(b.x, b.y, b.w, b.h); txt(l, b.x + b.w / 2, b.y + 33, '#fff', 20, 'center'); }\n  txt('Stage ' + curStage + ' reward: +' + (G.lastReward || 0) + ' souls  |  Repeat / Endless farm souls (endless: +' + ENDLESS_SOULS + '/kill)', 480, 522, '#cfd6e8', 12, 'center');")
rep("['Souls collected', G.kills]", "['Souls (total)', G.upgSouls]")
rep("  else if (state === 'story') { if (S) drawStory(dt); }", "  else if (state === 'story') { if (S) drawStory(dt); }\n  else if (state === 'interact') drawInteract(dt);\n  else if (state === 'ending') drawEnding(dt);")
rep("endScreen('THE FOREST IS FREE', '#7dffa0', 'Pocong Agung is defeated!  Souls: ' + G.kills);", "endScreen('THE FOREST IS FREE', '#7dffa0', 'Souls: ' + G.upgSouls);")
rep("endScreen('LUNA HAS FALLEN', '#ff3a58', 'Souls vanquished: ' + G.kills);", "endScreen('LUNA HAS FALLEN', '#ff3a58', G.spar ? 'Sparring lost' : 'Souls: ' + G.upgSouls);")
s += open(os.path.join(root, '_tools', 'render_tail.js'), encoding='utf8').read()
open(p, 'w', encoding='utf8').write(s)

h = open(os.path.join(root, 'index.html'), encoding='utf8').read()
h = h.replace('<script src="bg.js"></script>', '<script src="bg.js"></script>\n<script src="enemies2.js"></script>\n<script src="bgstage.js"></script>')
h = h.replace('<script src="story.js"></script>', '<script src="story.js"></script>\n<script src="stages.js"></script>\n<script src="interact.js"></script>')
open(os.path.join(root, 'index.html'), 'w', encoding='utf8').write(h)
print('patched')
