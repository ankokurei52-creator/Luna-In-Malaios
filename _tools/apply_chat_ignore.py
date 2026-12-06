import sys, os
root = sys.argv[1]
def edit(p, pairs):
    s = open(os.path.join(root, p), encoding='utf8').read()
    for a, b in pairs:
        assert s.count(a) == 1, (p, a[:70], s.count(a)); s = s.replace(a, b)
    open(os.path.join(root, p), 'w', encoding='utf8').write(s)

NL = chr(10)
edit('game.js', [
 ("const A = { aff: 0,", "const CHAT_MAX = 3, IGNORE_PENALTY = 50, IGNORE_BOOST = 1.6;   // chats per stage; affection lost by ignoring; souls multiplier after ignoring" + NL + "const A = { chatsUsed: {}, aff: 0,"),
 ("function killSouls(e) { if (e && e.owner) return 2; if (e && (SUMMONERS[curStage] || []).includes(e.type)) return 5; return KILL_SOULS[curStage] || 2; }",
  "function killSouls(e) { const base = e && e.owner ? 2 : e && (SUMMONERS[curStage] || []).includes(e.type) ? 5 : (KILL_SOULS[curStage] || 2); return Math.round(base * (G.soulMult || 1)); }"),
 ("G.lastReward = SOUL_REWARD[curStage];", "G.lastReward = Math.round(SOUL_REWARD[curStage] * (G.soulMult || 1));"),
 ("post: META.post, fed:", "post: META.post, chats: A.chatsUsed, boost: (typeof IA !== 'undefined' ? IA.boostStage : 0), fed:"),
 ("META.post = !!d.post; if (typeof IA", "META.post = !!d.post; A.chatsUsed = d.chats || {}; if (typeof IA"),
 ("function startGame() { IA.fallen = false; IA.visit = false; IA.fed = 0;", "function startGame() { IA.fallen = false; IA.visit = false; IA.fed = 0; IA.boostNext = false; IA.boostStage = 0; A.chatsUsed = {};"),
])

edit('interact.js', [
 ("const IA = { lockT: 0,", "const IA = { boostStage: 0, boostNext: false, lockT: 0,"),
 ("const IA_BTNS = ['Chat  (+10)', 'Feed blood', 'Fight mobs  (+5)', 'Ignore  (-20)',", "const IA_BTNS = ['Chat  (+10)', 'Feed blood', 'Fight mobs  (+5)', 'Ignore  (-50)',"),
 ("  if (i === 0) { addAff(10, CHATS[A.chats++ % CHATS.length]); }",
  "  if (i === 0) { const used = A.chatsUsed[curStage] | 0; if (used >= CHAT_MAX) { A.msg = 'Luna: ...We have talked enough for tonight. (chat limit: ' + CHAT_MAX + ' per stage)'; return; }" + NL +
  "    A.chatsUsed[curStage] = used + 1; addAff(10, CHATS[A.chats++ % CHATS.length] + '  (' + (CHAT_MAX - used - 1) + ' chats left this stage)'); }"),
 ("  else if (i === 3) { addAff(-20, IGNORES[Math.floor(Math.random() * IGNORES.length)]); }",
  "  else if (i === 3) { addAff(-IGNORE_PENALTY, IGNORES[Math.floor(Math.random() * IGNORES.length)]); IA.boostNext = true; finishInteract(); } // ignoring her skips ahead: that stage pays +60% souls"),
 ("let label = i === 6 ? contLabel() : n;",
  "let label = i === 6 ? contLabel() : i === 0 ? 'Chat  (+10)   ' + (CHAT_MAX - (A.chatsUsed[curStage] | 0)) + '/' + CHAT_MAX + ' left' : i === 3 ? (IA.fallen ? 'Ignore  (-50)  retry, +60% souls' : curStage >= 3 ? 'Ignore  (-50)  to the ending' : 'Ignore  (-50)  next stage, +60% souls') : n;"),
])

edit('stages.js', [
 ("o = o || {}; if (!o.spar) { IA.fallen = false; IA.visit = false; } const keep =",
  "o = o || {}; if (IA.boostNext && !o.spar) { IA.boostNext = false; IA.boostStage = n; } else if (IA.boostStage !== n) IA.boostStage = 0; /* the +60% sticks to that stage across retries and repeats, and ends when you move on */ if (!o.spar) { IA.fallen = false; IA.visit = false; } const keep ="),
 ("  document.getElementById('btn').style.display = 'none';" + NL + "  if (o.endless || o.spar)",
  "  document.getElementById('btn').style.display = 'none';" + NL + "  if (IA.boostStage === n) { G.soulMult = IGNORE_BOOST; addText(G.p.x, py() - 230, 'SOULS +60% THIS STAGE', '#ffe58a', true); }" + NL + "  if (o.endless || o.spar)"),
])
print('applied')
