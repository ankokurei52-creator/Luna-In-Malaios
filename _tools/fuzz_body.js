const ERRS = new Set(); window.addEventListener('error', e => ERRS.add('ERR ' + e.message + ' @' + (e.filename || '').split('/').pop() + ':' + e.lineno));
let seed = 12345; const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
const KEYS = ['a', 'd', 'w', 's', 'j', 'i', 'u', ' '];
function nanCheck(tag) {
  const p = G.p; for (const k of ['x', 'y', 'vx', 'vy', 'hp']) if (!Number.isFinite(p[k])) ERRS.add('NaN player.' + k + ' ' + tag);
  for (const e of G.enemies) for (const k of ['x', 'hp']) if (!Number.isFinite(e[k])) ERRS.add('NaN enemy.' + e.type + '.' + k + ' ' + tag);
  if (!Number.isFinite(G.camX)) ERRS.add('NaN camX ' + tag);
  if (G.fx.length > 4000) ERRS.add('fx leak ' + G.fx.length + ' ' + tag);
  if (G.enemies.length > 160) ERRS.add('enemy leak ' + G.enemies.length + ' ' + tag);
  if (G.eproj.length > 400) ERRS.add('eproj leak ' + G.eproj.length + ' ' + tag);
  if (typeof sct !== 'undefined' && sct.length > 500) ERRS.add('sct leak');
}
function play(frames, tag) {
  for (let f = 0; f < frames; f++) {
    if (f % 6 === 0) for (const k of KEYS) { keys[k] = rnd() < (k === 'd' ? 0.6 : 0.25); if (keys[k] && rnd() < 0.5) pressed[k] = true; }
    if (state === 'upgrade') { if (rnd() < 0.5) leaveUpgrade(); }
    if (state === 'interact') { doInteract(Math.floor(rnd() * 5)); if (rnd() < 0.2) doInteract(5); if (rnd() < 0.2) leaveUpgrade(); if (state === 'interact' && rnd() < 0.3) doInteract(6); }
    if (state === 'over') { if (canCallLuna() && rnd() < 0.5) callLunaBack(); else retry(); }
    if (state === 'ending') { META.post = true; startGame(); }
    if (state === 'win') break;
    if (state === 'play' || state === 'over' || state === 'upgrade') {
      G.p.hp = Math.max(G.p.hp, rnd() < 0.002 ? 1 : G.p.hp); if (rnd() < 0.01) G.p.hp = maxHp();
      try { update(1 / 60); lunaStep(1 / 60); if (f % 3 === 0) { ctx.setTransform(HI, 0, 0, HI, 0, 0); drawWorld(); if (state === 'upgrade') drawUpgrade(); } } catch (e) { ERRS.add('EXC ' + tag + ' ' + e.message + ' | ' + (e.stack || '').split('\n')[1]); return false; }
    } else if (state === 'interact') { try { drawInteract(1 / 60); } catch (e) { ERRS.add('EXC interact ' + e.message); return false; } }
    if (f % 30 === 0) nanCheck(tag + '@' + f);
    for (const k in pressed) delete pressed[k];
  }
  return true;
}
const REPORT = [];
try {
  for (const st of [1, 2, 3]) for (const mode of ['normal', 'boss', 'endless', 'spar']) {
    seed = st * 100 + mode.length;
    startStage(st, mode === 'endless' ? { endless: true } : mode === 'spar' ? { spar: true } : {}); G.upg = { Scythe: 5, Spear: 5, Health: 3, Damage: 2, Skills: 2 }; G.p.hp = maxHp();
    if (mode === 'boss') { G.p.x = BOSS_TRIGGER + 10; }
    if (mode === 'normal') for (const e of G.enc) if (!e.done && rnd() < 0.5) { G.p.x = e.x + 10; break; }
    const ok = play(60 * 40, 'st' + st + mode); REPORT.push('st' + st + ' ' + mode + ' ok=' + ok + ' state=' + state + ' kills=' + G.kills);
    for (const k of KEYS) keys[k] = false;
  }
  // visuals of every state
  state = 'ending'; for (const e of ['stay', 'return', 'kill']) { IA.ending = e; IA.endT = 3; drawEnding(0.016); }
} catch (e) { ERRS.add('FATAL ' + e.stack); }
window.__RESULT = REPORT.join(' ;; ') + ' ;; ' + (ERRS.size ? [...ERRS].join(' ;; ') : 'NO ERRORS');
document.body.innerHTML = '<pre id="o">' + window.__RESULT + '</pre>';
