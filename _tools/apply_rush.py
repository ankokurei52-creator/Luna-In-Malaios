import sys, os
root = sys.argv[1]
def edit(p, pairs):
    s = open(os.path.join(root, p), encoding='utf8').read()
    for a, b in pairs:
        assert s.count(a) == 1, (p, a[:70], s.count(a)); s = s.replace(a, b)
    open(os.path.join(root, p), 'w', encoding='utf8').write(s)

edit('stages.js', [
 # --- fix the swallowed declarations from the endless change
 ("G.endW = (G.endW || 0) + dt; if (G.endW > 15) { G.endW = 0; G.wave++; addText(p.x, py() - 230, 'WAVE ' + G.wave, '#ffe58a', true); } // the stream gets denser every 15 s const alive =",
  "G.endW = (G.endW || 0) + dt; if (G.endW > 15) { G.endW = 0; G.wave++; addText(p.x, py() - 230, 'WAVE ' + G.wave, '#ffe58a', true); }   // the stream gets denser every 15 s\n      const alive ="),
 # --- stage 3 finale: 20 s of waves, then boss rush 1 -> 2 -> 3, then the congratulation screen
 ("function updateModes(dt) {\n  const p = G.p;",
  "const RUSH_TIME = 20, RUSH_BOSSES = ['boss', 'galah', 'rkunti'];\n"
  "const bossKey = b => b && (b.type === 'galah' ? 2 : b.type === 'rkunti' ? 3 : 1);\n"
  "function rushSpawnBoss(i) { G.bossCleaned = false; G.hands = []; G.enemies = []; G.eproj = []; G.p.clingers = []; G.p.grab = null; G.p.hp = Math.min(maxHp(), G.p.hp + Math.round(maxHp() * 0.4)); // short breather: 40% heal between bosses\n"
  "  if (i === 0) { G.boss = { type: 'boss', boss: true, x: ARENA_CAM + 760, hp: CFG.bossHp, maxHp: CFG.bossHp, face: -1, vx: 0, st: 'intro', stT: 0, hit: 0, dead: 0, bob: 0, hy: 0, af: 0, nextAtk: 0, did: false, rage: false }; G.enemies.push(G.boss); }\n"
  "  else if (i === 1) spawnGalah(); else spawnRKunti();\n  sfx('thunder'); G.shake = 18; G.flash = 0.4; }\n"
  "function updateRush(dt) {\n  const r = G.rush, p = G.p; if (!r) return;\n"
  "  if (r.phase === 'waves') { r.t += dt;\n"
  "    if (r.t < RUSH_TIME) { const wv = 1 + Math.floor(r.t / 5); if (wv !== r.wave) { r.wave = wv; addText(p.x, py() - 230, 'WAVE ' + wv, '#ffe58a', true); sfx('thunder'); }\n"
  "      r.sp = (r.sp || 0) - dt; const alive = G.enemies.filter(e => !e.dead && !e.owner).length, cap = 6 + wv * 2; // several waves: the cap and the pace rise every 5 s\n"
  "      if (r.sp <= 0 && alive < cap) { r.sp = Math.max(0.5, 1.4 - wv * 0.2); const n = 1 + (wv > 2 ? 1 : 0); for (let i = 0; i < n; i++) endlessSpawn(pick(ENDLESS_POOL[3]), endlessSpawnX(p, i)); } }\n"
  "    else if (!G.enemies.some(e => !e.dead && !e.owner) || r.t > RUSH_TIME + 12) { r.phase = 'boss'; r.i = 0; for (const e of G.enemies) if (!e.dead) e.dead = 0.01; rushSpawnBoss(0); addText(p.x, py() - 230, 'BOSS RUSH', '#ff6a85', true); } }\n"
  "  else if (r.phase === 'boss' && G.boss && G.boss.dead > 1.5) { r.i++; if (r.i < RUSH_BOSSES.length) rushSpawnBoss(r.i); else { r.phase = 'done'; bossVictory(true); } }\n}\n"
  "function bossVictory(congrats) { state = congrats ? 'win' : 'upgrade'; G.over = 0; G.winCongrats = !!congrats; G.lastReward = Math.round(SOUL_REWARD[curStage] * (G.soulMult || 1)); G.upgSouls += G.lastReward; G.bossDone = true; CLEARED.stage = Math.max(CLEARED.stage, curStage); saveGame(); document.getElementById('btn').textContent = 'PLAY AGAIN'; }\n"
  "function updateModes(dt) {\n  const p = G.p;"),
 ("  if (state !== 'play') return;\n  if (G.endless) {", "  if (state !== 'play') return;\n  updateRush(dt);\n  if (G.endless) {"),
 # cleanup after every rush boss
 ("  if (G.boss && G.boss.dead && !G.bossCleaned) { G.bossCleaned = true;", "  if (G.boss && G.boss.dead && !G.bossCleaned) { G.bossCleaned = true;"),
])

edit('game.js', [
 ("    if (p.x > BOSS_TRIGGER) { G.bossOn = true; G.camLock = true; spawnBoss(); G.bossName = 0;",
  "    if (p.x > BOSS_TRIGGER) { G.bossOn = true; G.camLock = true; if (curStage === 3) { G.rush = { phase: 'waves', t: 0, wave: 0, sp: 0 }; addText(p.x, py() - 230, 'FINAL STAND: SURVIVE ' + RUSH_TIME + 's', '#ff6a85', true); } else spawnBoss(); G.bossName = 0;"),
 ("  if (G.boss && G.boss.dead > 1.8 && state === 'play') { state = 'upgrade'; G.over = 0; G.lastReward = Math.round(SOUL_REWARD[curStage] * (G.soulMult || 1)); G.upgSouls += G.lastReward; G.bossDone = true; CLEARED.stage = Math.max(CLEARED.stage, curStage); saveGame(); document.getElementById('btn').textContent = 'PLAY AGAIN'; }",
  "  if (G.boss && G.boss.dead > 1.8 && state === 'play' && !G.rush) bossVictory(false);   // (stage 3 uses the boss rush instead, which ends in bossVictory(true))"),
 ("addEventListener('keydown', e => { if ((state === 'over' || state === 'win') && G.over > 1.2 && (e.key.toLowerCase() === 'r' || e.key === 'Enter')) retry(); });",
  "function leaveCongrats() { G.winCongrats = false; state = 'upgrade'; G.over = 0; for (const k in keys) keys[k] = false; }\n"
  "addEventListener('keydown', e => { if (state === 'win' && G.winCongrats && G.over > 1.5 && (e.key.toLowerCase() === 'r' || e.key === 'Enter' || e.key === ' ')) { leaveCongrats(); return; }\n"
  "  if ((state === 'over' || state === 'win') && G.over > 1.2 && (e.key.toLowerCase() === 'r' || e.key === 'Enter')) retry(); });"),
])

edit('render.js', [
 ("txt(BOSS_NAMES[curStage], 480, 494, '#ffd0d8', 16, 'cente", "txt(BOSS_NAMES[bossKey(G.boss)], 480, 494, '#ffd0d8', 16, 'cente"),
 ("{ txt(BOSS_NAMES[curStage], 480, 200, '#ff3a58', 54, 'center'); }", "{ txt(BOSS_NAMES[bossKey(G.boss)], 480, 200, '#ff3a58', 54, 'center'); }\n  if (G.rush && G.rush.phase === 'waves' && state === 'play') txt('SURVIVE  ' + Math.max(0, Math.ceil(RUSH_TIME - G.rush.t)) + 's', 480, 90, '#ff6a85', 30, 'center');"),
 ("    if (state === 'win') endScreen('THE FOREST IS FREE', '#7dffa0', 'Souls: ' + G.upgSouls);",
  "    if (state === 'win' && G.winCongrats) drawCongrats();\n    else if (state === 'win') endScreen('THE FOREST IS FREE', '#7dffa0', 'Souls: ' + G.upgSouls);"),
 ("function endScreen(title, col, sub) {",
  "function drawCongrats() { // shown after the Red Kuntilanak falls at the end of the stage 3 boss rush\n"
  "  const k = Math.min(1, G.over / 1.2), pulse = 0.5 + 0.5 * Math.sin(G.over * 4); ctx.fillStyle = 'rgba(0,0,0,' + 0.7 * k + ')'; ctx.fillRect(0, 0, 960, 540);\n"
  "  ctx.save(); ctx.globalAlpha = k; ctx.shadowColor = '#ffd04a'; ctx.shadowBlur = 24 + 16 * pulse; txt('Congratulation!', 480, 235, '#ffd04a', 84, 'center'); ctx.restore();\n"
  "  ctx.save(); ctx.globalAlpha = Math.max(0, Math.min(1, (G.over - 0.6) / 0.8)); txt('You are the \"Best Player\" of this Game!', 480, 300, '#ffffff', 30, 'center'); ctx.restore();\n"
  "  if (G.over > 1.5) txt('Press Enter / Space or click to continue', 480, 360, 'rgba(207,214,232,' + (0.5 + 0.4 * pulse) + ')', 18, 'center');\n"
  "  document.getElementById('btn').style.display = 'none'; }\nfunction endScreen(title, col, sub) {"),
])
print('applied')
