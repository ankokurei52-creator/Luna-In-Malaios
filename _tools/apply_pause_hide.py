import sys, os
p = os.path.join(sys.argv[1], 'pause.js')
s = open(p, encoding='utf8').read()
def r(a, b):
    global s
    assert s.count(a) == 1, a[:60]; s = s.replace(a, b)
r("const PAUSE_ITEMS = ['Resume', 'Go back to Apartment', 'Settings', 'Quit Game'];",
  "const PAUSE_ALL = ['Resume', 'Go back to Apartment', 'Settings', 'Quit Game'];\n// the apartment option is hidden in stage 1 until it has been cleared once (then it shows for every stage)\nconst pauseIds = () => [0, 1, 2, 3].filter(i => i !== 1 || curStage > 1 || CLEARED.stage >= 1);")
r("else if (k === 'arrowdown' || k === 's') PAUSE.sel = (PAUSE.sel + 1) % PAUSE_ITEMS.length;", "else if (k === 'arrowdown' || k === 's') PAUSE.sel = (PAUSE.sel + 1) % pauseIds().length;")
r("else if (k === 'arrowup' || k === 'w') PAUSE.sel = (PAUSE.sel + PAUSE_ITEMS.length - 1) % PAUSE_ITEMS.length;", "else if (k === 'arrowup' || k === 'w') PAUSE.sel = (PAUSE.sel + pauseIds().length - 1) % pauseIds().length;")
r("pauseAct(PAUSE.sel);\n    if (k ===", "pauseAct(pauseIds()[PAUSE.sel]);\n    if (k ===")
r("PAUSE_ITEMS.forEach((_, i) => { const b = PAUSE_BOX(i); if (mx >= b.x && mx <= b.x + b.w && my >= b.y && my <= b.y + b.h) { PAUSE.sel = i; pauseAct(i); } });",
  "pauseIds().forEach((id, i) => { const b = PAUSE_BOX(i); if (mx >= b.x && mx <= b.x + b.w && my >= b.y && my <= b.y + b.h) { PAUSE.sel = i; pauseAct(id); } });")
r("PAUSE_ITEMS.forEach((n, i) => { const b = PAUSE_BOX(i), on = i === PAUSE.sel;", "pauseIds().forEach((id, i) => { const n = PAUSE_ALL[id], b = PAUSE_BOX(i), on = i === PAUSE.sel;")
r("if (PAUSE.sel === 1 && !G.spar", "if (pauseIds()[PAUSE.sel] === 1 && !G.spar")
r("function pauseOpen() { PAUSE.on = true; PAUSE.sel = 0;", "function pauseOpen() { PAUSE.on = true; PAUSE.sel = 0;")
open(p, 'w', encoding='utf8').write(s)
print('ok')
