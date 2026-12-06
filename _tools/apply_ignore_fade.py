import sys, os
root = sys.argv[1]
def edit(p, pairs):
    s = open(os.path.join(root, p), encoding='utf8').read()
    for a, b in pairs:
        assert s.count(a) == 1, (p, a[:70], s.count(a)); s = s.replace(a, b)
    open(os.path.join(root, p), 'w', encoding='utf8').write(s)

edit('interact.js', [
 ("const IA = { boostStage: 0,", "const IA = { leaving: null, boostStage: 0,"),
 # Luna's replies to being ignored (shown before the fade)
 ("const IGNORES = ['Luna: ...I see. Fine.', 'Luna looks away, hugging the cushion tighter.', 'Luna: Then I will just be here. Alone.'];",
  "const IGNORES = ['Luna: ...I see. Fine.', 'Luna looks away, hugging the cushion tighter.', 'Luna: Then I will just be here. Alone.'];\nconst IGNORE_LINES = ['Luna: ...So that is how it is. Go, then. I will not stop you.', 'Luna: ...I thought you were different. Go on, leave.', 'Luna: Do not look back. I will not be waiting.'];"),
 # ignore starts a short scene instead of jumping straight away
 ("  else if (i === 3) { addAff(-IGNORE_PENALTY, IGNORES[Math.floor(Math.random() * IGNORES.length)]); IA.boostNext = true; finishInteract(); } // ignoring her skips ahead: that stage pays +60% souls",
  "  else if (i === 3) { if (IA.leaving) return; addAff(-IGNORE_PENALTY, IGNORE_LINES[Math.floor(Math.random() * IGNORE_LINES.length)]); IA.boostNext = true; IA.leaving = { t: 0 }; sfx('hurt'); } // Luna replies, the screen fades, then finishInteract() runs (next stage pays +60% souls)"),
 # the whole screen ignores input while she is replying / the fade runs
 ("  if (state !== 'interact' || performance.now() - IA.lockT < 250) return; const k = e.key.toLowerCase();", "  if (state !== 'interact' || IA.leaving || performance.now() - IA.lockT < 250) return; const k = e.key.toLowerCase();"),
 ("  if (state !== 'interact') return;\n  IA_BTNS.forEach(", "  if (state !== 'interact' || IA.leaving) return;\n  IA_BTNS.forEach("),
 ("function doInteract(i) {\n", "function doInteract(i) {\n  if (IA.leaving) return;\n"),
 # run the scene from the draw loop
 ("function drawInteract(dt) {\n  IA.flashT -= dt; IA.blushT -= dt;", "function drawInteract(dt) {\n  IA.flashT -= dt; IA.blushT -= dt;\n  if (IA.leaving) { IA.leaving.t += dt; if (IA.leaving.t >= IGNORE_HOLD + IGNORE_FADE) { IA.leaving = null; finishInteract(); return; } }"),
 ("function enterInteract() {\n  IA.lockT = performance.now();", "function enterInteract() {\n  IA.leaving = null; IA.lockT = performance.now();"),
 ("function returnToInteract(msg) { IA.lockT = performance.now();", "function returnToInteract(msg) { IA.leaving = null; IA.lockT = performance.now();"),
 ("const bloodFedCap = () => 50 - IA.fed;", "const IGNORE_HOLD = 2.2, IGNORE_FADE = 1.3;   // seconds Luna's reply stays on screen, then the fade to black\nconst bloodFedCap = () => 50 - IA.fed;"),
])
s = open(os.path.join(root, 'interact.js'), encoding='utf8').read()
# draw the fade on top of everything in the apartment scene (end of drawInteract)
a = "  txt('W/S select   A/D amount   ENTER confirm', 560, 532, 'rgba(207,214,232,.6)', 11, 'right');\n}"
assert s.count(a) == 1
s = s.replace(a, "  txt('W/S select   A/D amount   ENTER confirm', 560, 532, 'rgba(207,214,232,.6)', 11, 'right');\n  if (IA.leaving) { const f = Math.max(0, Math.min(1, (IA.leaving.t - IGNORE_HOLD) / IGNORE_FADE)); if (f > 0) { ctx.fillStyle = 'rgba(0,0,0,' + f + ')'; ctx.fillRect(0, 0, 960, 540); } }   // fade to black\n}")
open(os.path.join(root, 'interact.js'), 'w', encoding='utf8').write(s)
print('applied')
