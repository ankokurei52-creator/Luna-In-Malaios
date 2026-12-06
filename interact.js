// ===== Interaction zone (apartment with Luna) + stage flow + endings =====
const IMG_APT = new Image(); IMG_APT.src = 'assets/interact/luna_apartment.png';
const SOULS_PER_BLOOD = 5;   // Convert souls: this many souls = 1 blood
const IA = { leaving: null, boostStage: 0, boostNext: false, lockT: 0, fallen: false, visit: false, sel: 0, blushT: 0, flashT: 0, mood: '', feedAmt: 0, fed: 0, ending: null, endT: 0, convAmt: 0, pick: false, pickSel: 0 };
// "Fight mobs" opens this little choice box: Sparring (+5 affection) or Endless (souls)
const PICK_PANEL = { x: 290, y: 165, w: 380, h: 215 }, PICK_BOX = i => ({ x: 320, y: 220 + i * 62, w: 320, h: 50 }), PICK_OPTS = ['Sparring  (+5 affection)', 'Endless  (earn souls)'];
function pickAct(i) { IA.pick = false; if (i === 0) startSpar(); else startEndless(); }
const IA_BTNS = ['Chat  (+10)', 'Feed blood', 'Fight mobs  (+5)', 'Ignore  (-50)', 'Convert souls', 'Upgrades', 'Continue >'];
const contLabel = () => IA.fallen ? 'Retry stage ' + curStage + ' >' : curStage >= 3 ? 'Final goodbye >' : 'Next stage >';
// Luna calls the player "human" while affection is below NAME_AFF, and by their name from then on. {n} = name/human, {N} = capitalised.
const NAME_AFF = 70;
const lunaName = () => (A.aff >= NAME_AFF && playerName) ? playerName : 'human';
const nameFmt = s => { const n = lunaName(); return s.replace(/\{N\}/g, n.charAt(0).toUpperCase() + n.slice(1)).replace(/\{n\}/g, n); };
// chat lines by affection: cold (<70) / warm (70-149) / fond (150+)
const CHAT_TIERS = [
  ['Luna: ...You ask a lot of questions, {n}.', "Luna: The moon is nicer from here. Don't tell anyone I said that.", 'Luna: Humans are strange. You keep waiting for me.', 'Luna: ...Hm. Your voice is not unpleasant.', 'Luna: Do not mistake my patience for kindness, {n}.', 'Luna: I was alone for a long time. I am... used to it.', 'Luna: Speak if you must. Quietly.'],
  ['Luna: ...I came back, and you were still here, {n}. I did not mind.', 'Luna: The moon is nicer from here. Maybe because you are here.', 'Luna: I am not blushing, {n}. It is warm in here.', 'Luna: Tell me something about your world, {n}. Anything.', "Luna: ...Thank you. For earlier. I mean it.", 'Luna: Sit closer, {n}. The cushion is big enough.', "Luna: You are strangely easy to talk to, {n}."],
  ['Luna: {N}... you waited for me tonight.', 'Luna: Stay a little longer, {n}. Just until the moon moves.', "Luna: I used to hate humans, but being with you is calming me now, {n}.", 'Luna: ...Do not tease me, {n}. My heart is not made for it.', 'Luna: Every night I hope you will still be waiting when I return, {n}. Do not tell anyone.', "Luna: I would give you the whole moon, {n}, if I could.", 'Luna: Hold my hand for a moment? ...Only a moment, {n}.'],
];
const chatTier = () => A.aff >= 150 ? 2 : A.aff >= NAME_AFF ? 1 : 0;
function pickChat() { const pool = CHAT_TIERS[chatTier()]; let i; do { i = Math.floor(Math.random() * pool.length); } while (pool.length > 1 && pool[i] === IA.lastChat); IA.lastChat = pool[i]; return nameFmt(pool[i]); }
// feeding lines get sweeter as affection grows
const FEED_TIERS = [
  ['Luna drinks quietly... "Hm. Your blood is... not bad. Do not watch."', 'Luna takes the blood without a word. "...It is better than anyone\'s. Do not let it go to your head."', 'Luna sips, eyes turned away. "Your blood is different, {n}. I hate that I like it."'],
  ['Luna drinks slowly, then smiles a little. "I love your blood, {n}. It is so warm."', 'Luna savours it. "No one\'s blood tastes like yours, {n}. I look forward to it."', 'Luna closes her eyes. "Your blood... I could get used to this. To you, {n}."'],
  ['Luna drinks, then leans against you. "{N}... I love your blood. I love you giving it to me."', 'Luna smiles softly, cheeks flushed. "Only your blood, {n}. I want no one else\'s. Ever."', 'Luna whispers, "Your blood is the sweetest thing in this world, {n}. Thank you for trusting me with it."'],
];
function pickFeed(amt) { const pool = FEED_TIERS[chatTier()]; return nameFmt(pool[Math.floor(Math.random() * pool.length)]) + ' (+' + amt * 5 + ' affection)'; }
const IGNORES = ['Luna: ...I see. Fine.', 'Luna looks away, hugging the cushion tighter.', 'Luna: Then I will just be here. Alone.'];
const IGNORE_LINES = ['Luna: ...So that is how it is. I will go out there alone, then.', 'Luna: ...I thought you were different. I will go on without you.', 'Luna: Do not wait up for me. I will not hurry back.'];
function enterInteract() {
  IA.pick = false; IA.leaving = null; IA.lockT = performance.now(); IA.fallen = false; IA.visit = false; state = 'interact'; IA.sel = 0; IA.flashT = 0; IA.mood = ''; IA.feedAmt = 0; IA.convAmt = 0; A.msg = curStage >= 3 ? 'Luna: This is the last night, is it not...' : 'Luna: ...I am back. You waited? Hm.'; document.getElementById('btn').style.display = 'none';
  saveGame();
}
function returnToInteract(msg) { IA.pick = false; IA.leaving = null; IA.lockT = performance.now(); state = 'interact'; IA.sel = 0; A.msg = msg || ''; document.getElementById('btn').style.display = 'none'; saveGame(); }
const IGNORE_HOLD = 2.2, IGNORE_FADE = 1.3;   // seconds Luna's reply stays on screen, then the fade to black
const bloodFedCap = () => 50 - IA.fed;
function addAff(n, msg, mood) { A.aff = Math.max(0, Math.min(AFF_MAX, A.aff + n)); A.msg = msg; IA.flashT = 0.7; IA.mood = mood || (n >= 0 ? 'good' : 'bad'); IA.blushT = 1; sfx(n >= 0 ? 'heal' : 'hurt'); saveGame(); }
function doInteract(i) {
  if (IA.leaving) return;
  if (i === 0) { const used = A.chatsUsed[curStage] | 0; if (used >= CHAT_MAX) { A.msg = 'Luna: ...We have talked enough for tonight. (chat limit: ' + CHAT_MAX + ' per stage)'; return; }
    A.chatsUsed[curStage] = used + 1; addAff(10, pickChat() + '  (' + (CHAT_MAX - used - 1) + (CHAT_MAX - used - 1 === 1 ? ' chat' : ' chats') + ' left this stage)'); }
  else if (i === 1) {
    const amt = Math.min(IA.feedAmt, A.blood, bloodFedCap()); if (amt <= 0) { A.msg = bloodFedCap() <= 0 ? 'Luna is full. She cannot take more blood.' : 'You have no blood to feed. Convert souls first (' + SOULS_PER_BLOOD + ' souls = 1 blood).'; return; }
    A.blood -= amt; IA.fed += amt; IA.feedAmt = 0; addAff(amt * 5, pickFeed(amt));
  }
  else if (i === 2) { IA.pick = true; IA.pickSel = 0; }
  else if (i === 3) { if (IA.leaving) return; addAff(-IGNORE_PENALTY, IGNORE_LINES[Math.floor(Math.random() * IGNORE_LINES.length)]); IA.boostNext = true; IA.leaving = { t: 0 }; sfx('hurt'); } // Luna replies, the screen fades, then finishInteract() runs (next stage pays +60% souls)
  else if (i === 4) { const c = Math.min(IA.convAmt || 1, Math.floor(G.upgSouls / SOULS_PER_BLOOD)); if (c <= 0) { A.msg = 'Not enough souls (' + SOULS_PER_BLOOD + ' souls = 1 blood).'; return; } G.upgSouls -= c * SOULS_PER_BLOOD; A.blood += c; IA.convAmt = 0; A.msg = 'Converted ' + c * SOULS_PER_BLOOD + ' souls into ' + c + ' blood.'; sfx('heal'); saveGame(); }
  else if (i === 5) { state = 'upgrade'; G.over = 0; IA.visit = true; }
  else if (i === 6) finishInteract();
}
// Luna has fallen: call her back to the apartment (-10 affection). The stage is NOT cleared, so Continue there retries it.
function callLunaBack() {
  const p = G.p; G.enemies = []; G.eproj = []; G.traps = []; G.boss = null; G.hands = []; p.clingers = []; p.grab = null; p.dead = false; p.hp = maxHp(); p.inv = 0;
  IA.pick = false; IA.leaving = null; IA.lockT = performance.now(); A.aff = Math.max(0, A.aff - 10); IA.fallen = true; IA.visit = false; state = 'interact'; IA.sel = 0; IA.feedAmt = 0; IA.convAmt = 0; IA.flashT = 0.7; IA.mood = 'bad';
  A.msg = 'Luna: ...You called me back? Fine. Rest up. (-10 affection)'; document.getElementById('btn').style.display = 'none'; sfx('hurt'); saveGame();
}
function leaveUpgrade() { if (IA.visit) { IA.visit = false; returnToInteract('Luna: Finished? Good.'); } else enterInteract(); }
function finishInteract() {
  if (IA.fallen) { IA.fallen = false; startStage(curStage, { resume: true }); return; }
  if (curStage < 3) { curStage++; startStage(curStage); return; }
  IA.ending = A.aff >= AFF_MAX ? 'stay' : A.aff >= KILL_BELOW ? 'return' : 'kill'; IA.endT = 0; state = 'ending'; galleryUnlock(IA.ending); if (IA.ending === 'stay') saveEndlessUnlock();   // the gallery remembers every ending reached; "Luna stays" also unlocks Endless Battle on the title screen
}
// ---- Endless Battle (title screen): unlocked by the "Luna stays" ending, played with the upgrades Luna finished that run with ----
const ENDLESS_KEY = 'lunaInMalaios.endless.v1';
const endlessUnlocked = () => !!GAL.un.stay;
function saveEndlessUnlock() { try { localStorage.setItem(ENDLESS_KEY, JSON.stringify({ upg: G.upg, souls: G.upgSouls, name: playerName })); } catch (e) {} }
function startPostEndless() {
  let d = null; try { d = JSON.parse(localStorage.getItem(ENDLESS_KEY)); } catch (e) {}
  G.upg = Object.assign({ Scythe: 0, Spear: 0, Health: 0, Damage: 0, Skills: 0 }, d && d.upg); G.upgSouls = d ? d.souls | 0 : 0; if (d && d.name) playerName = d.name;
  META.pe = true; META.wtut = true; startStage(3, { endless: true });   // stage 3 pool = every ghost; K (or Quit in the pause menu) returns to the title
}
const btn5 = document.getElementById('btn5');
if (btn5) btn5.addEventListener('click', () => { if (state === 'title' && endlessUnlocked()) startPostEndless(); btn5.blur(); });
const KILL_BELOW = 50;   // affection under this value = the "Luna kills you" ending
const ENDINGS = {
  stay: { t: 'LUNA STAYS', c: '#ff9ab0', l: ['Luna looks at the empty portal... then at you.', '"...I suppose this world is not so bad. Not with you in it."', 'For the first time, she smiles.'] },
  return: { t: 'LUNA GOES HOME', c: '#9ad0ff', l: ['The portal opens above the forest, cold and bright.', '"Goodbye, {n}. I will remember your name."', 'She steps through, and the moon fades behind her.'] },
  kill: { t: 'LUNA KILLS YOU', c: '#ff3a58', l: ['You fall to your knees. Luna stands over you, sword in hand.', '"You were never kind. You only wanted something from me."', 'Her eyes are cold. The blade rises, and the room goes dark.'] },
};
// ---------------- input ----------------
addEventListener('keydown', e => {
  if (state === 'ending') { if (IA.endT > 6.5 && (e.key === 'Enter' || e.key.toLowerCase() === 'r')) { META.post = true; goTitle(); } return; }   // after any ending: back to the title screen
  if (state !== 'interact' || IA.leaving || performance.now() - IA.lockT < 250) return; const k = e.key.toLowerCase(); // the key that opened this screen must not also press a button
  if (IA.pick) {
    if (k === 'escape') IA.pick = false; else if (k === 'arrowdown' || k === 's' || k === 'arrowup' || k === 'w') IA.pickSel = 1 - IA.pickSel; else if (k === 'enter' || k === ' ') pickAct(IA.pickSel);
    if (k === ' ' || k === 'enter' || k === 'escape' || k.startsWith('arrow')) e.preventDefault(); return;
  }
  if (k === 'arrowdown' || k === 's') IA.sel = (IA.sel + 1) % IA_BTNS.length; else if (k === 'arrowup' || k === 'w') IA.sel = (IA.sel + IA_BTNS.length - 1) % IA_BTNS.length;
  else if (k === 'arrowright' || k === 'd') adjustAmt(1); else if (k === 'arrowleft' || k === 'a') adjustAmt(-1);
  else if (k === 'enter' || k === ' ') doInteract(IA.sel);
  if (k === ' ' || k.startsWith('arrow')) e.preventDefault();
});
function adjustAmt(d) {
  if (IA.sel === 1) IA.feedAmt = Math.max(0, Math.min(Math.min(A.blood, bloodFedCap()), IA.feedAmt + d));
  else if (IA.sel === 4) IA.convAmt = Math.max(0, Math.min(Math.floor(G.upgSouls / SOULS_PER_BLOOD), (IA.convAmt || 0) + d));
}
const IA_TITLE = { x: 596, y: 32, w: 84, h: 28 };
const IA_BOX = i =>({ x: 600, y: 164 + i * 44, w: 320, h: 38 }), CALL_BOX = { x: 300, y: 430, w: 360, h: 44 };
const canCallLuna = () => state === 'over' && !G.spar && !META.pe && curStage >= 2 && G.over > 1.2; // no call-back after a stage 1 defeat
addEventListener('keydown', e => { if (canCallLuna() && e.key.toLowerCase() === 'l') callLunaBack(); });
document.getElementById('c').addEventListener('click', e => {
  const r = e.target.getBoundingClientRect(), mx = (e.clientX - r.left) * 960 / r.width, my = (e.clientY - r.top) * 540 / r.height;
  if (canCallLuna()) { const c = CALL_BOX; if (mx >= c.x && mx <= c.x + c.w && my >= c.y && my <= c.y + c.h) callLunaBack(); return; }
  if (state !== 'interact' || IA.leaving) return;
  if (IA.pick) { const P = PICK_PANEL; let hit = false; PICK_OPTS.forEach((_, i) => { const b = PICK_BOX(i); if (mx >= b.x && mx <= b.x + b.w && my >= b.y && my <= b.y + b.h) { hit = true; pickAct(i); } }); if (!hit && !(mx >= P.x && mx <= P.x + P.w && my >= P.y && my <= P.y + P.h)) IA.pick = false; return; }
  { const t = IA_TITLE; if (performance.now() - IA.lockT > 250 && mx >= t.x && mx <= t.x + t.w && my >= t.y && my <= t.y + t.h) { goTitle(); return; } }
  IA_BTNS.forEach((_, i) => { const b = IA_BOX(i); if (mx >= b.x && mx <= b.x + b.w && my >= b.y && my <= b.y + b.h) { IA.sel = i; if (mx > b.x + b.w - 56 && (i === 1 || i === 4)) adjustAmt(1); else if (mx > b.x + b.w - 112 && (i === 1 || i === 4)) adjustAmt(-1); else doInteract(i); } });
});
// ---------------- drawing ----------------
function heart(x, y, r, col) { ctx.save(); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x, y + r * 0.9); ctx.bezierCurveTo(x - r * 1.6, y - r * 0.2, x - r * 0.8, y - r * 1.5, x, y - r * 0.5); ctx.bezierCurveTo(x + r * 0.8, y - r * 1.5, x + r * 1.6, y - r * 0.2, x, y + r * 0.9); ctx.fill(); ctx.restore(); }
function affTier() { return A.aff >= AFF_MAX ? 'Devoted' : A.aff >= 150 ? 'Fond' : A.aff >= 60 ? 'Warming up' : A.aff >= KILL_BELOW ? 'Wary' : 'Hostile'; }
function drawInteract(dt) {
  IA.flashT -= dt; IA.blushT -= dt;
  if (IA.leaving) { IA.leaving.t += dt; if (IA.leaving.t >= IGNORE_HOLD + IGNORE_FADE) { IA.leaving = null; finishInteract(); return; } }
  ctx.fillStyle = '#0a0408'; ctx.fillRect(0, 0, 960, 540);
  if (IMG_APT.complete && IMG_APT.naturalWidth) {
    ctx.drawImage(blurOnce('apt', IMG_APT, 0, 0, IMG_APT.naturalWidth, IMG_APT.naturalHeight, 580, 620, 'blur(14px) brightness(.4)'), -40, -40);
    const bob = Math.sin(performance.now() / 1400) * 1.5; ctx.drawImage(IMG_APT, 30, 10 + bob, 520, 520);
    ctx.strokeStyle = '#d4a017'; ctx.lineWidth = 3; ctx.strokeRect(30, 10, 520, 520);
    if (IA.flashT > 0) { ctx.fillStyle = IA.mood === 'good' ? 'rgba(255,150,180,' + IA.flashT * 0.3 + ')' : 'rgba(80,0,20,' + IA.flashT * 0.45 + ')'; ctx.fillRect(30, 10, 520, 520); }
    if (IA.mood === 'good' && IA.flashT > 0) for (let i = 0; i < 6; i++) { const rise = (0.7 - IA.flashT) * 120 + (i % 3) * 18, hx = 190 + i * 36 + Math.sin(performance.now() / 300 + i) * 6, hy = 230 - rise + (i % 2) * 22, hs = 7 + (i % 3) * 2; heart(hx, hy, hs, '#ff7a9a'); }
  }
  ctx.fillStyle = 'rgba(10,0,3,.8)'; ctx.fillRect(580, 20, 360, 500); goldFrame(580, 20, 360, 500);
  { const t = IA_TITLE; ctx.fillStyle = '#2a0a10'; ctx.fillRect(t.x, t.y, t.w, t.h); ctx.strokeStyle = '#ffd04a'; ctx.lineWidth = 2; ctx.strokeRect(t.x, t.y, t.w, t.h); txt('< TITLE', t.x + t.w / 2, t.y + 19, '#fff', 14, 'center'); }
  txt('LUNA', 760, 62, '#ffe58a', 28, 'center'); txt(IA.fallen ? 'Stage ' + curStage + ' NOT cleared' : 'Stage ' + curStage + ' cleared', 760, 86, '#cfd6e8', 14, 'center');
  const f = A.aff / AFF_MAX; bar(610, 100, 300, 14, f, '#ff5a8a', '#2a0a16'); txt('Affection ' + A.aff + ' / ' + AFF_MAX + '  (' + affTier() + ')', 610, 134, '#fff', 13);
  IA_BTNS.forEach((n, i) => { const b = IA_BOX(i), on = i === IA.sel; ctx.fillStyle = on ? '#8a0f24' : '#2a0a10'; ctx.fillRect(b.x, b.y, b.w, b.h); ctx.strokeStyle = on ? '#ffd04a' : '#6a3a44'; ctx.lineWidth = on ? 3 : 2; ctx.strokeRect(b.x, b.y, b.w, b.h);
    let label = i === 6 ? contLabel() : i === 0 ? 'Chat  (+10)   ' + (CHAT_MAX - (A.chatsUsed[curStage] | 0)) + '/' + CHAT_MAX + ' left' : i === 3 ? (IA.fallen ? 'Ignore (-50) retry +60%' : curStage >= 3 ? 'Ignore (-50) to ending' : 'Ignore (-50) skip, +60%') : n; if (i === 1) label = 'Feed blood: ' + IA.feedAmt + ' (+' + IA.feedAmt * 5 + ')'; if (i === 4) label = 'Convert: ' + (IA.convAmt || 0) * SOULS_PER_BLOOD + ' souls > ' + (IA.convAmt || 0);
    txt(label, b.x + 14, b.y + 26, '#fff', 16); if (i === 1 || i === 4) txt('< >', b.x + b.w - 12, b.y + 26, '#ffd04a', 16, 'right'); });
  txt('Souls ' + G.upgSouls + '   Blood ' + A.blood + '   Fed ' + IA.fed + '/50', 610, 495, '#cfd6e8', 14);
  ctx.fillStyle = 'rgba(8,0,4,.88)'; ctx.fillRect(40, 440, 500, 80); goldFrame(40, 440, 500, 80);
  wrapText(A.msg || '...', 470, 17).forEach((l, i) => txt(l, 60, 474 + i * 24, '#fff', 17));
  txt('W/S select   A/D amount   ENTER confirm', 560, 532, 'rgba(207,214,232,.6)', 11, 'right');
  if (IA.pick) {
    ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(0, 0, 960, 540); const P = PICK_PANEL; ctx.fillStyle = 'rgba(10,0,3,.95)'; ctx.fillRect(P.x, P.y, P.w, P.h); goldFrame(P.x, P.y, P.w, P.h);
    txt('FIGHT MOBS', 480, P.y + 36, '#ffe58a', 24, 'center');
    PICK_OPTS.forEach((n, i) => { const b = PICK_BOX(i), on = i === IA.pickSel; ctx.fillStyle = on ? '#8a0f24' : '#2a0a10'; ctx.fillRect(b.x, b.y, b.w, b.h); ctx.strokeStyle = on ? '#ffd04a' : '#6a3a44'; ctx.lineWidth = on ? 3 : 2; ctx.strokeRect(b.x, b.y, b.w, b.h); txt(n, 480, b.y + 32, '#fff', 18, 'center'); });
    txt('ESC or click outside to cancel', 480, P.y + P.h - 12, 'rgba(207,214,232,.7)', 12, 'center');
  }
  if (IA.leaving) { const f = Math.max(0, Math.min(1, (IA.leaving.t - IGNORE_HOLD) / IGNORE_FADE)); if (f > 0) { ctx.fillStyle = 'rgba(0,0,0,' + f + ')'; ctx.fillRect(0, 0, 960, 540); } }   // fade to black
}
const END_IMG = {}; for (const n of ['stay', 'return', 'kill']) { END_IMG[n] = new Image(); END_IMG[n].src = 'assets/ending/' + n + '.png'; }
function drawEnding(dt) {
  IA.endT += dt; const E = ENDINGS[IA.ending], t = IA.endT, img = END_IMG[IA.ending]; ctx.fillStyle = '#05030a'; ctx.fillRect(0, 0, 960, 540);
  if (img && img.complete && img.naturalWidth) {
    ctx.save(); ctx.translate(-180, 0); // illustration on the left, text panel on the right
    const k = Math.min(1, t / 2.5), zoom = 1 + t * (IA.ending === 'kill' ? 0.012 : 0.006); // slow push-in
    ctx.drawImage(blurOnce('end:' + IA.ending, img, 0, 0, img.naturalWidth, img.naturalHeight, 1080, 1080, 'blur(16px) brightness(.4)'), -60, -330);
    ctx.save(); ctx.globalAlpha = k; ctx.beginPath(); ctx.rect(210, 0, 540, 540); ctx.clip(); ctx.translate(480, 270); ctx.scale(zoom, zoom); ctx.drawImage(img, -270, -270, 540, 540); ctx.restore();
    ctx.strokeStyle = '#d4a017'; ctx.lineWidth = 3; ctx.strokeRect(210, 1.5, 540, 537);
    ctx.save(); ctx.beginPath(); ctx.rect(210, 0, 540, 540); ctx.clip(); ctx.globalCompositeOperation = 'lighter';
    if (IA.ending === 'return') { glow(480, 230, 230, '120,110,255', 0.14 + 0.06 * Math.sin(t * 2)); for (let i = 0; i < 18; i++) { const x = 230 + (i * 67) % 500, y = 520 - ((t * (25 + i % 4 * 12) + i * 53) % 520); ctx.fillStyle = 'rgba(190,200,255,' + (0.3 + 0.4 * Math.sin(t * 3 + i)) + ')'; ctx.fillRect(x, y, 3, 3); } }
    else if (IA.ending === 'stay') { glow(300, 250, 200, '255,190,110', 0.1 + 0.03 * Math.sin(t * 1.5)); for (let i = 0; i < 8; i++) { const x = 250 + (i * 71) % 460, y = 540 - ((t * (30 + i % 3 * 10) + i * 80) % 540); heart(x, y, 9, 'rgba(255,130,170,' + (0.4 + 0.3 * Math.sin(t * 2 + i)) + ')'); } }
    ctx.restore();
    if (IA.ending === 'kill') drawDarkAura(t, zoom, k); // dark aura around Luna
    if (IA.ending === 'kill') { ctx.save(); ctx.beginPath(); ctx.rect(210, 0, 540, 540); ctx.clip(); ctx.fillStyle = 'rgba(120,0,10,' + (0.12 + 0.08 * Math.sin(t * 5)) + ')'; ctx.fillRect(210, 0, 540, 540);
      const dk = Math.max(0, Math.min(1, (t - 7) / 3)); if (dk > 0) { ctx.fillStyle = 'rgba(0,0,0,' + dk * 0.85 + ')'; ctx.fillRect(210, 0, 540, 540); } ctx.restore(); } // fades toward black like a dying view
    const v = ctx.createRadialGradient(480, 270, 170, 480, 270, 360); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.5)'); ctx.save(); ctx.beginPath(); ctx.rect(210, 0, 540, 540); ctx.clip(); ctx.fillStyle = v; ctx.fillRect(210, 0, 540, 540); ctx.restore();
    ctx.restore();
  }
  ctx.fillStyle = 'rgba(8,0,4,.85)'; ctx.fillRect(595, 20, 335, 500); goldFrame(595, 20, 335, 500);
  ctx.globalAlpha = Math.min(1, t / 1.5); wrapText(E.t, 290, 28).forEach((w, j) => txt(w, 620, 78 + j * 34, E.c, 28)); ctx.globalAlpha = 1;
  let ly = 170; E.l.map(nameFmt).forEach((l, i) => { ctx.globalAlpha = Math.max(0, Math.min(1, (t - 1.5 - i * 1.6) / 1)); wrapText(l, 285, 17).forEach((w, j) => txt(w, 620, ly + j * 24, '#fff', 17)); ly += wrapText(l, 285, 17).length * 24 + 18; }); ctx.globalAlpha = 1;
  if (t > 6.5) { txt('Final affection ' + A.aff, 762, 470, '#cfd6e8', 15, 'center'); txt('Press ENTER to return to the title', 762, 496, '#ffe58a', 14, 'center'); if (IA.ending === 'stay') txt('ENDLESS BATTLE unlocked!', 762, 444, '#8af0d8', 15, 'center'); }
}

// Dark aura around Luna in the "kills you" ending: maps image coordinates (1024px art) into the zoomed frame, so it follows the slow push-in.
function drawDarkAura(t, zoom, k) {
  const sc = 540 / 1024, X = ix => 480 + (ix - 512) * sc * zoom, Y = iy => 270 + (iy - 512) * sc * zoom, R = r => r * sc * zoom;
  const cx = X(740), cy = Y(560), fade = Math.min(1, Math.max(0, (t - 0.8) / 2)) * k;
  ctx.save(); ctx.beginPath(); ctx.rect(210, 0, 540, 540); ctx.clip();
  // base glow: dark violet core with a crimson rim, pulsing
  const pu = 0.85 + 0.15 * Math.sin(t * 2.6);
  let g = ctx.createRadialGradient(cx, cy, R(60), cx, cy, R(420 * pu)); g.addColorStop(0, 'rgba(10,0,20,0)'); g.addColorStop(0.45, 'rgba(40,0,60,' + 0.2 * fade + ')'); g.addColorStop(0.8, 'rgba(90,0,30,' + 0.2 * fade + ')'); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(210, 0, 540, 540);
  // smoke wisps rising from the floor around her feet, drifting up and sideways
  for (let i = 0; i < 34; i++) {
    const seed = i * 12.9898, life = ((t * (0.18 + (i % 5) * 0.04) + i * 0.137) % 1), side = (Math.abs(Math.sin(seed) * 43758) % 1) - 0.5;
    const bx = 740 + side * 380, by = 860 - life * (520 + (i % 4) * 90), sway = Math.sin(t * 1.4 + i) * 26 * life;
    const x = X(bx + sway), y = Y(by), r = R(34 + life * 70 + (i % 3) * 14), al = Math.sin(life * Math.PI) * 0.4 * fade;
    const wg = ctx.createRadialGradient(x, y, 0, x, y, r); wg.addColorStop(0, 'rgba(8,0,14,' + al + ')'); wg.addColorStop(0.6, 'rgba(34,0,48,' + al * 0.55 + ')'); wg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = wg; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  // thin flame-like tendrils licking up around her silhouette
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 12; i++) {
    const side = i / 11 - 0.5, life = (t * 0.5 + i * 0.211) % 1, bx = 740 + side * 360, by = 880, h = 260 + (i % 4) * 90;
    ctx.beginPath(); for (let j = 0; j <= 10; j++) { const u = j / 10, w = Math.sin(t * 2.4 + i * 1.7 + u * 7) * 46 * u + side * 90 * u; const px = X(bx + w), py = Y(by - u * h * (0.6 + 0.4 * life)); j ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
    ctx.strokeStyle = 'rgba(150,20,70,' + (0.16 * fade * (1 - life * 0.6)) + ')'; ctx.lineWidth = R(7); ctx.lineCap = 'round'; ctx.stroke();
    ctx.strokeStyle = 'rgba(210,60,120,' + (0.1 * fade * (1 - life * 0.6)) + ')'; ctx.lineWidth = R(2.5); ctx.stroke();
  }
  // eyes burn brighter with the aura
  glow(X(696), Y(300), R(70), '255,30,40', 0.22 * fade * pu); glow(X(730), Y(298), R(70), '255,30,40', 0.22 * fade * pu);
  ctx.restore();
}
