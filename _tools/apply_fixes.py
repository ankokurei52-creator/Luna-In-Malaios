import sys, os
root = sys.argv[1]
def edit(p, pairs):
    s = open(os.path.join(root, p), encoding='utf8').read()
    for a, b in pairs:
        assert s.count(a) == 1, (p, a[:70], s.count(a)); s = s.replace(a, b)
    open(os.path.join(root, p), 'w', encoding='utf8').write(s)

edit('game.js', [
 # progress that is really earned (not faked by sparring / endless)
 ("const A = { aff: 0,", "const CLEARED = { stage: 0 };   // highest stage whose boss was really beaten (sparring / endless never change this)\nconst A = { aff: 0,"),
 ("  if (!G.bossOn) {\n    for (const e of G.enc) if (!e.done && p.x > e.x)", "  if (!G.bossOn && !G.endless && !G.spar) {   // endless / sparring have no boss: walking right must not summon one\n    for (const e of G.enc) if (!e.done && p.x > e.x)"),
 ("  if (state === 'play' && !G.bossOn && G.enc.some(e => e.done && !e.cleared)", "  if (state === 'play' && !G.bossOn && !G.endless && !G.spar && G.enc.some(e => e.done && !e.cleared)"),
 ("G.lastReward = SOUL_REWARD[curStage]; G.upgSouls += G.lastReward; G.bossDone = true;", "G.lastReward = SOUL_REWARD[curStage]; G.upgSouls += G.lastReward; G.bossDone = true; CLEARED.stage = Math.max(CLEARED.stage, curStage);"),
 ("post: META.post, cp, bossDone: !!G.bossDone, hp: G.p.hp };", "post: META.post, fed: (typeof IA !== 'undefined' ? IA.fed : 0), cp, bossDone: CLEARED.stage >= curStage, hp: G.p.hp };"),
 ("META.post = !!d.post; newGame();", "META.post = !!d.post; if (typeof IA !== 'undefined') IA.fed = d.fed | 0; CLEARED.stage = d.bossDone ? curStage : Math.max(0, curStage - 1); newGame();"),
 ("function startGame() { IA.fallen = false; IA.visit = false; curStage = 1;", "function startGame() { IA.fallen = false; IA.visit = false; IA.fed = 0; CLEARED.stage = 0; curStage = 1;"),
 # nothing can hurt Luna while a menu is open
 ("function hurtPlayer(dmg, fromX, noKB) {\n  const p = G.p; if (p.inv > 0 || p.dead || p.dash > 0) return false;", "function hurtPlayer(dmg, fromX, noKB) {\n  const p = G.p; if (state !== 'play' || p.inv > 0 || p.dead || p.dash > 0) return false;"),
])
edit('stages.js', [
 ("  if (o.endless || o.spar) { G.bossDone = true; for (const e of G.enc) e.done = e.cleared = true; G.tut = null; }", "  if (o.endless || o.spar) { for (const e of G.enc) e.done = true; G.tut = null; }   // skip the level's own encounters, but never mark anything cleared / bossDone (that would corrupt saves)"),
 ("function updateModes(dt) {\n  const p = G.p;\n  if (G.boss && G.boss.dead) for (const e of G.enemies) if (e.owner === G.boss && !e.dead) e.dead = 0.01;",
  "function updateModes(dt) {\n  const p = G.p;\n  if (G.boss && G.boss.dead && !G.bossCleaned) { G.bossCleaned = true; // boss is down: wipe everything else so nothing can hurt Luna in the upgrade menu\n    for (const e of G.enemies) if (!e.dead && e !== G.boss && e.type !== 'ghand') e.dead = 0.01; G.eproj = []; p.clingers = []; if (p.grab) p.grab = null; for (const t of G.traps) t.st = 'gone'; }"),
 ("function updateCling(dt) {\n  const p = G.p;", "function updateCling(dt) {\n  const p = G.p; if (state !== 'play') { p.clingers = []; return; }"),
])
edit('interact.js', [
 ("const IA = { fallen: false,", "const IA = { lockT: 0, fallen: false,"),
 ("function enterInteract() {\n  IA.fallen = false;", "function enterInteract() {\n  IA.lockT = performance.now(); IA.fallen = false;"),
 ("function returnToInteract(msg) { state = 'interact';", "function returnToInteract(msg) { IA.lockT = performance.now(); state = 'interact';"),
 ("  A.aff = Math.max(0, A.aff - 10); IA.fallen = true;", "  IA.lockT = performance.now(); A.aff = Math.max(0, A.aff - 10); IA.fallen = true;"),
 ("  if (state !== 'interact') return; const k = e.key.toLowerCase();", "  if (state !== 'interact' || performance.now() - IA.lockT < 250) return; const k = e.key.toLowerCase(); // the key that opened this screen must not also press a button"),
])
print('fixes applied')
