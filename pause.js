// ===== Pause menu: ENTER during a stage -> Resume / Go back to Apartment / Settings / Quit Game =====
// The world is simply not updated while PAUSE.on is true (render.js draws it frozen and calls drawPause).
const PAUSE = { on: false, sel: 0, t0: 0 };
const PAUSE_ALL = ['Resume', 'Go back to Apartment', 'Settings', 'Quit Game'];
// the apartment option is hidden in stage 1 until it has been cleared once (then it shows for every stage)
const pauseIds = () => [0, 1, 2, 3].filter(i => i !== 1 || (!META.pe && (curStage > 1 || CLEARED.stage >= 1)));   // no apartment during the post-ending Endless Battle
const PAUSE_BOX = i => ({ x: 310, y: 190 + i * 62, w: 340, h: 50 });
const settingsOpen = () => document.getElementById('set').style.display === 'block';

function pauseOpen() { PAUSE.on = true; PAUSE.sel = 0; PAUSE.t0 = performance.now(); sfx('blip'); }
function pauseClose() { PAUSE.on = false; for (const k in keys) keys[k] = false; for (const k in pressed) delete pressed[k]; } // held keys are dropped so Luna doesn't run off on resume
function pauseAct(i) {
  if (i === 0) pauseClose();
  else if (i === 1) { // back to the apartment: a normal stage is NOT cleared, so Continue there retries it; sparring / endless were already cleared
    pauseClose(); G.enemies = []; G.eproj = []; G.boss = null; G.hands = []; G.p.clingers = []; G.p.grab = null;
    if (!G.spar && !G.endless) IA.fallen = true; IA.visit = false;
    returnToInteract(G.spar || G.endless ? 'Luna: Welcome back?, shut it... Fine. You were waiting anyway.' : 'Luna: You pulled me out of the fight? ...Fine. I will rest, then I must go back out there.');
  }
  else if (i === 2) { document.getElementById('set').style.display = 'block'; }
  else if (i === 3) { // quit to the title screen
    pauseClose(); META.pe = false; goTitle();
  }
}
// shared "back to title" (pause menu, Time with Luna menu, Upgrade menu)
function goTitle() {
  IA.pick = false; IA.leaving = null; IA.visit = false; state = 'title';
  const b = document.getElementById('btn'); b.textContent = 'START'; b.style.display = 'block'; b.style.right = ''; document.getElementById('set').style.display = 'none';
}
addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if (PAUSE.on) {
    if (state !== 'play') { PAUSE.on = false; return; }
    if (settingsOpen()) { if (k === 'escape') { document.getElementById('set').style.display = 'none'; e.preventDefault(); } return; }
    if (k === 'escape') pauseClose();
    else if (k === 'arrowdown' || k === 's') PAUSE.sel = (PAUSE.sel + 1) % pauseIds().length;
    else if (k === 'arrowup' || k === 'w') PAUSE.sel = (PAUSE.sel + pauseIds().length - 1) % pauseIds().length;
    else if ((k === 'enter' || k === ' ') && !e.repeat && performance.now() - PAUSE.t0 > 200) pauseAct(pauseIds()[PAUSE.sel]);
    if (k === 'enter' || k === ' ' || k === 'escape' || k.startsWith('arrow')) e.preventDefault();
    return;
  }
  if (k === 'enter' && state === 'play' && !e.repeat) { pauseOpen(); e.preventDefault(); }
});
document.getElementById('c').addEventListener('click', e => {
  if (!PAUSE.on || state !== 'play' || settingsOpen()) return; const r = e.target.getBoundingClientRect(), mx = (e.clientX - r.left) * 960 / r.width, my = (e.clientY - r.top) * 540 / r.height;
  pauseIds().forEach((id, i) => { const b = PAUSE_BOX(i); if (mx >= b.x && mx <= b.x + b.w && my >= b.y && my <= b.y + b.h) { PAUSE.sel = i; pauseAct(id); } });
});
function drawPause() {
  ctx.fillStyle = 'rgba(4,0,8,.72)'; ctx.fillRect(0, 0, 960, 540);
  txt('PAUSED', 480, 135, '#ffe58a', 48, 'center');
  pauseIds().forEach((id, i) => { const n = PAUSE_ALL[id], b = PAUSE_BOX(i), on = i === PAUSE.sel;
    ctx.fillStyle = on ? '#8a0f24' : '#2a0a10'; ctx.fillRect(b.x, b.y, b.w, b.h); ctx.strokeStyle = on ? '#ffd04a' : '#6a3a44'; ctx.lineWidth = on ? 3 : 2; ctx.strokeRect(b.x, b.y, b.w, b.h);
    txt(n, 480, b.y + 33, on ? '#fff' : '#d8c8cc', 22, 'center'); });
  if (pauseIds()[PAUSE.sel] === 1 && !G.spar && !G.endless) txt('This stage is not cleared: you will replay it from the start.', 480, 470, '#ff8a9a', 14, 'center');
  txt('W/S select    ENTER confirm    ESC resume', 480, 505, 'rgba(207,214,232,.7)', 14, 'center');
}
