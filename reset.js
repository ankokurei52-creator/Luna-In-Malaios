// ===== Reset terminal: the "D" button (bottom-left of the title screen) opens a small terminal; the right code wipes all progress =====
// Wipes: the story save, unlocked endings (gallery), the Endless Battle unlock. Keeps: sound settings and the FPS-counter choice.
var RESET_CODE = 'DevR';                        // change the code here
var RESETTING = false;                                // saveGame() does nothing while true, so nothing can re-write the save during the wipe
var resetReload = () => location.reload();            // restarts the game from a clean state (tests replace this)
const RESET_KEEP = ['lunaInMalaios.audio', 'lunaInMalaios.fps'];
function wipeProgress() {
  try {
    const ks = []; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.indexOf('lunaInMalaios.') === 0 && RESET_KEEP.indexOf(k) < 0) ks.push(k); }
    ks.forEach(k => localStorage.removeItem(k)); return ks.length;
  } catch (e) { return -1; }
}
(function () {
  const btn = document.getElementById('btnD'), term = document.getElementById('term'), log = document.getElementById('termLog'), inp = document.getElementById('termIn');
  if (!btn || !term || !log || !inp) return;
  const say = (s, cls) => { const d = document.createElement('div'); d.textContent = s; if (cls) d.className = cls; log.appendChild(d); log.scrollTop = log.scrollHeight; };
  const open = () => { term.style.display = 'block'; if (!log.childNodes.length) { say('LUNA TERMINAL v1.0'); say('Enter the reset code to erase all progress.'); } inp.value = ''; setTimeout(() => inp.focus(), 0); };
  const close = () => { term.style.display = 'none'; inp.blur(); };
  btn.addEventListener('click', () => { if (term.style.display === 'block') close(); else open(); btn.blur(); });
  for (const ev of ['keydown', 'keyup', 'keypress']) inp.addEventListener(ev, e => e.stopPropagation());   // typing here must never reach the game's key handlers (M = mute, W/S, F3...)
  inp.addEventListener('keydown', e => {
    if (e.key === 'Escape') { close(); return; }
    if (e.key !== 'Enter' || RESETTING) return;
    const v = inp.value.trim(); inp.value = ''; if (!v) return; say('> ' + '*'.repeat(v.length));
    if (v.toUpperCase() === RESET_CODE.toUpperCase()) {
      RESETTING = true; const n = wipeProgress(); inp.disabled = true;
      say('CODE ACCEPTED', 'ok'); say(n < 0 ? 'could not clear storage' : 'erased ' + n + ' save entr' + (n === 1 ? 'y' : 'ies'), 'ok'); say('restarting from zero...', 'ok');
      setTimeout(resetReload, 1100);
    } else { say('ACCESS DENIED', 'bad'); }
  });
  // called every frame: the D button and terminal exist on the title screen only
  window.termSync = onTitle => { btn.style.display = onTitle ? 'block' : 'none'; if (!onTitle && term.style.display === 'block') close(); };
})();
