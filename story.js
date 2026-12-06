// ---------- Intro story (new game) : cutscene player + name entry + tutorial ----------
const SIMG = {}; for (const n of ['castle', 'fight', 'magic', 'lying', 'forest', 'ghosts']) { SIMG[n] = new Image(); SIMG[n].src = 'assets/story/' + n + '.png'; }
const DISCLAIMER = 'This game has nothing to do with any real person or anything. Any similarity of character names, or of anything that exists in this world, does not belong here. It is just beliefs and folklore.';
const SPK = { Luna: '#ff8a9a', Knight: '#cfd6e8', '???': '#9ad0ff' };

const STORY = [
  { k: 'black', text: DISCLAIMER },
  { k: 'show', img: 'castle', cap: 'The castle of Nocturnia' }, { k: 'wait', d: 3.2 },
  { k: 'show', img: 'fight' },
  { k: 'say', who: 'Luna', text: 'Darn, to think I would be cornered like this...' },
  { k: 'say', who: 'Knight', text: 'Shut up, you dirty vampire! The hammer of judgement will fall upon you!' },
  { k: 'show', img: 'magic' },
  { k: 'say', who: 'Knight', text: 'What are you doing?!..' },
  { k: 'say', who: 'Luna', text: "I won't die like this... Sadly, see you later, garbage knights." },
  { k: 'flash' },
  { k: 'show', img: 'lying' }, { k: 'pulse', n: 3 },
  { k: 'show', img: 'forest' },
  { k: 'say', who: 'Luna', text: 'Where am I..?' },
  { k: 'say', who: '???', text: 'Are you okay..?' },
  { k: 'say', who: 'Luna', text: 'Human... do you have a death wish, getting this close to me?' },
  { k: 'say', who: '???', text: "No, I don't... anyway..." },
  { k: 'say', who: '???', text: 'My name is...', hold: true },
  { k: 'name' },
  { k: 'say', who: '{n}', text: 'My name is {n}.' },
  { k: 'say', who: 'Luna', text: "My, my... it's been a while since I saw someone so kind towards me." },
  { k: 'say', who: '{n}', text: 'What does that mea-', fast: true },
  { k: 'show', img: 'ghosts', quick: true, shake: 0.6 },
  { k: 'say', who: 'Luna', text: 'What are those?' },
  { k: 'say', who: '{n}', text: 'Why are there ghosts from folklore here?!' },
  { k: 'say', who: 'Luna', text: "So it's just some ghosts. Then they're nothing in front of me!" },
  { k: 'end' },
];

let S = null; // running cutscene
function beginStory() {
  S = { i: -1, t: 0, black: 1, img: null, cap: '', capT: 0, adv: false, flashT: -1, shake: 0, shakeMax: 0, typing: '', b0: 1, swapped: false };
  state = 'story'; const b = document.getElementById('btn'); b.style.display = 'none'; b.blur(); document.getElementById('btn2').blur();
  nextStep();
}
function nextStep() { S.sfxF = false; S.i++; S.t = 0; S.adv = false; S.swapped = false; S.b0 = S.black; const st = STORY[S.i]; if (st && st.k === 'show') S.cap = ''; if (st && st.k === 'end') endStory(); }
function endStory() { S = null; startGame(); G.tut = 0; G.tutT = 0; }
function sub(s) { return s.replace(/\{n\}/g, playerName); }

function storyAdvance() { if (S) S.adv = true; }
addEventListener('keydown', e => {
  if (state !== 'story' || !S) return; const st = STORY[S.i]; if (!st) return;
  if (st.k === 'name') {
    if (e.key === 'Enter') { if (playerName.trim()) { S.nameDone = true; } }
    else if (e.key === 'Backspace') playerName = playerName.slice(0, -1);
    else if (e.key.length === 1 && /[A-Za-z0-9 _\-]/.test(e.key) && playerName.length < 12) playerName += e.key;
    e.preventDefault(); return;
  }
  if (e.key === 'Escape') { if (playerName === '') playerName = 'Human'; endStory(); return; }
  if (e.key === 'Enter') { e.preventDefault(); if (!e.repeat) storyAdvance(); }
  else if (e.key === ' ') e.preventDefault(); // Space no longer advances (and can't trigger a focused button)
});

function wrapText(s, maxW, size) {
  ctx.font = 'bold ' + size + 'px ' + FONT; const words = s.split(' '), lines = []; let cur = '';
  for (const w of words) { const t = cur ? cur + ' ' + w : w; if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; }
  if (cur) lines.push(cur); return lines;
}
function drawStoryImg(img) {
  if (!img || !img.complete || !img.naturalWidth) return;
  ctx.drawImage(blurOnce('story:' + img.src.slice(-40), img, 0, 0, img.naturalWidth, img.naturalHeight, 1080, 1080, 'blur(16px) brightness(.45)'), -60, -330);
  ctx.drawImage(img, 210, 0, 540, 540); // whole square illustration, centred
  ctx.strokeStyle = '#d4a017'; ctx.lineWidth = 3; ctx.strokeRect(210, 1.5, 540, 537);
}

// ---- cutscene lighting: additive glows / flicker / vignette layered over each illustration ----
function glow(x, y, r, rgb, a) { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(' + rgb + ',' + a + ')'); g.addColorStop(1, 'rgba(' + rgb + ',0)'); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); }
function drawStoryLight(name, t) {
  ctx.save(); ctx.beginPath(); ctx.rect(210, 0, 540, 540); ctx.clip(); ctx.globalCompositeOperation = 'lighter';
  const fl = 0.75 + 0.25 * Math.sin(t * 13) * Math.sin(t * 7.3) + (Math.random() - .5) * 0.1;
  if (name === 'castle') { // torch-lit windows + cold moon
    glow(330, 250, 130, '255,140,40', 0.22 * fl); glow(630, 250, 130, '255,140,40', 0.22 * (1.5 - fl)); glow(480, 70, 170, '150,170,255', 0.16 + 0.04 * Math.sin(t * 1.5));
    glow(480, 330, 220, '255,90,40', 0.07 * fl);
  } else if (name === 'fight') { // clashing steel: bursts of sparks + red firelight
    glow(480, 330, 260, '255,80,40', 0.16 * fl); const k = Math.floor(t * 4), ph = (t * 4) % 1;
    if (ph < 0.35) { const x = 340 + ((k * 97) % 280), y = 200 + ((k * 61) % 140); glow(x, y, 110 * (1 - ph), '255,230,170', 0.6 * (1 - ph / 0.35)); }
    for (let i = 0; i < 8; i++) { const a = (k * 1.7 + i) * 0.8, d = ph * 90 + i * 6; ctx.fillStyle = 'rgba(255,220,140,' + (1 - ph) + ')'; ctx.fillRect(480 + Math.cos(a) * d - 140 + (k * 97) % 280 - 140 + 140, 280 + Math.sin(a) * d, 3, 3); }
  } else if (name === 'magic') { // Luna casts: pulsing crimson/violet magic with a rotating rune ring and rising motes
    const pulse = 0.5 + 0.5 * Math.sin(t * 3); glow(480, 270, 300, '200,20,80', 0.22 + 0.2 * pulse); glow(480, 270, 150, '170,70,255', 0.25 + 0.2 * pulse); glow(480, 260, 70, '255,230,255', 0.2 + 0.25 * pulse);
    ctx.save(); ctx.translate(480, 300); ctx.scale(1, 0.32); for (let r = 0; r < 3; r++) { ctx.rotate(t * (r % 2 ? -0.8 : 0.6)); ctx.strokeStyle = 'rgba(' + (r === 1 ? '170,90,255' : '255,60,110') + ',' + (0.35 + 0.3 * pulse) + ')'; ctx.lineWidth = 2 + r; ctx.setLineDash([14, 8, 3, 8]); ctx.beginPath(); ctx.arc(0, 0, 120 + r * 45, 0, 6.283); ctx.stroke(); } ctx.restore();
    for (let i = 0; i < 26; i++) { const sd = i * 12.9898, x = 260 + (Math.abs(Math.sin(sd) * 43758) % 440), y = 520 - ((t * (30 + i % 5 * 14) + i * 41) % 520); ctx.fillStyle = 'rgba(' + (i % 2 ? '255,120,180' : '190,120,255') + ',' + (0.4 + 0.4 * Math.sin(t * 4 + i)) + ')'; ctx.fillRect(x, y, 3, 3); }
    if (Math.random() < 0.06) glow(480, 270, 330, '255,255,255', 0.25); // lightning-like crackle
  } else if (name === 'lying') { glow(480, 250, 280, '120,160,255', 0.1 + 0.05 * Math.sin(t * 1.2)); }
  else if (name === 'forest') { // moonbeams + drifting fireflies
    glow(600, 40, 300, '170,200,255', 0.16 + 0.03 * Math.sin(t)); ctx.fillStyle = 'rgba(190,210,255,.045)'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(560 + i * 50, 0); ctx.lineTo(600 + i * 50, 0); ctx.lineTo(420 + i * 110, 540); ctx.lineTo(300 + i * 110, 540); ctx.fill(); }
    for (let i = 0; i < 16; i++) { const x = 230 + (i * 71) % 500 + Math.sin(t * 0.6 + i) * 25, y = 160 + (i * 53) % 330 + Math.cos(t * 0.5 + i * 2) * 20, b = 0.5 + 0.5 * Math.sin(t * 2.5 + i * 1.9); glow(x, y, 16, '200,255,120', 0.8 * b); }
  } else if (name === 'ghosts') { // sickly green flicker, red eyes glow, lightning strobes
    glow(480, 280, 300, '60,220,120', 0.1 + 0.08 * Math.sin(t * 9) * Math.sin(t * 2.3)); glow(480, 200, 200, '255,30,60', 0.08 + 0.06 * Math.sin(t * 5)); if (Math.sin(t * 3.1) > 0.97) glow(480, 270, 400, '230,240,255', 0.35);
  }
  ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.rect(210, 0, 540, 540); ctx.clip(); const v = ctx.createRadialGradient(480, 270, 170, 480, 270, 360); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.55)'); ctx.fillStyle = v; ctx.fillRect(210, 0, 540, 540); ctx.restore();
}
function drawStory(dt) {
  const st = STORY[S.i]; if (!st) return; S.t += dt;
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, 960, 540);
  ctx.save();
  if (S.shake > 0) { S.shake -= dt; const m = S.shake / S.shakeMax * 10; ctx.translate((Math.random() - .5) * m, (Math.random() - .5) * m); }
  drawStoryImg(S.img);
  if (S.img) { S.lt = (S.lt || 0) + dt; drawStoryLight(Object.keys(SIMG).find(k => SIMG[k] === S.img), S.lt); }
  ctx.restore();
  if (S.cap) { const n = Math.min(S.cap.length, Math.floor(S.capT * 28)); S.capT += dt; ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(216, 14, 340, 40); txt(S.cap.slice(0, n), 228, 42, '#ffe58a', 20); }

  if (st.k === 'black') {
    S.black = 1; const n = Math.min(st.text.length, Math.floor(S.t * 38)), full = n >= st.text.length;
    let a = 1; if (S.fadeOut != null) a = Math.max(0, 1 - (S.t - S.fadeOut) / 1.0);
    ctx.globalAlpha = a; const lines = wrapText(st.text.slice(0, n), 700, 22); lines.forEach((l, i) => txt(l, 480, 220 + i * 34, '#e8e0e0', 22, 'center')); ctx.globalAlpha = 1;
    if (full && S.fadeOut == null && (S.adv || S.t > st.text.length / 38 + 2.6)) S.fadeOut = S.t;
    if (S.fadeOut != null && S.t - S.fadeOut > 1.0) { S.fadeOut = null; nextStep(); }
    else if (!full && S.adv) { S.t = st.text.length / 38 + 0.01; S.adv = false; }
    return;
  }
  if (st.k === 'show') {
    const fo = st.quick ? 0.12 : (S.b0 > 0.99 ? 0 : 0.45), fi = st.quick ? 0.2 : 1.0;
    if (S.t < fo) S.black = S.b0 + (1 - S.b0) * (S.t / fo);
    else { if (!S.swapped) { S.swapped = true; S.img = SIMG[st.img]; S.lt = 0; if (st.img === 'ghosts') { sfx('thunder'); grunt('kunti', 'atk'); grunt('pocong', 'atk'); } if (st.img === 'magic') sfx('flash'); S.black = 1; if (st.shake) { S.shake = S.shakeMax = st.shake; } } S.black = Math.max(0, 1 - (S.t - fo) / fi); }
    if (S.t >= fo + fi) { S.black = 0; if (st.cap) { S.cap = st.cap; S.capT = 0; } nextStep(); }
  } else if (st.k === 'wait') { if (S.t > st.d || S.adv) nextStep(); }
  else if (st.k === 'pulse') { // fade in/out several times: she is about to wake
    const d = st.n * 1.5; S.black = 0.5 - 0.5 * Math.cos(S.t / d * st.n * Math.PI * 2) * (1 - 0.15 * S.t / d); if (S.t >= d) { S.black = 0; nextStep(); }
  } else if (st.k === 'flash') {
    if (!S.sfxF) { S.sfxF = true; sfx('flash'); setTimeout(() => sfx('thunder'), 1800); }
    const cols = ['#ff1020', '#2050ff', '#a020ff', '#ffffff'], seg = S.t / 0.5, ci = Math.min(3, Math.floor(seg));
    if (S.t < 2.0) { const flick = 0.55 + 0.45 * Math.abs(Math.sin(S.t * 18)); ctx.globalAlpha = flick; ctx.fillStyle = cols[ci]; ctx.fillRect(0, 0, 960, 540); ctx.globalAlpha = 1; S.black = 0; }
    else { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, 960, 540); S.black = Math.min(1, (S.t - 2.0) / 0.7); }
    if (S.t >= 2.7) { S.black = 1; nextStep(); }
  } else if (st.k === 'say') drawSay(st, dt);
  else if (st.k === 'name') drawName();

  if (S && S.black > 0 && st.k !== 'black') { ctx.globalAlpha = S.black; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, 960, 540); ctx.globalAlpha = 1; }
  if (S) txt('ENTER: continue    ESC: skip', 948, 530, 'rgba(207,214,232,.6)', 12, 'right');
}

function dialogBox(who, shown, col, blink) {
  ctx.fillStyle = 'rgba(8,0,4,.82)'; ctx.fillRect(40, 392, 880, 128); goldFrame(40, 392, 880, 128);
  txt(who, 70, 428, col, 22);
  wrapText(shown, 810, 22).forEach((l, i) => txt(l, 70, 466 + i * 30, '#fff', 22));
  if (blink && Math.floor(performance.now() / 350) % 2) txt('▼', 890, 505, '#ffe58a', 18, 'right');
}
function drawSay(st, dt) {
  const text = sub(st.text), who = sub(st.who), col = SPK[st.who] || '#ffe58a', rate = st.fast ? 60 : 38;
  const n = Math.min(text.length, Math.floor(S.t * rate)), full = n >= text.length;
  if (n !== S.lastN) { S.lastN = n; if (!full && n % 2 === 0) sfx('blip'); }
  dialogBox(who, text.slice(0, n), col, full);
  if (S.adv) { if (!full) { S.t = text.length / rate + 0.01; S.adv = false; } else if (S.t > 0.05) nextStep(); }
}
function drawName() {
  const st0 = STORY[S.i - 1]; if (st0) dialogBox(st0.who, sub(st0.text), SPK[st0.who] || '#fff', false);
  ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(0, 0, 960, 392);
  ctx.fillStyle = 'rgba(8,0,4,.92)'; ctx.fillRect(280, 130, 400, 140); goldFrame(280, 130, 400, 140);
  txt('Enter your name', 480, 175, '#ffe58a', 24, 'center');
  const cur = Math.floor(performance.now() / 400) % 2 ? '_' : ' ';
  ctx.fillStyle = '#1a0408'; ctx.fillRect(320, 195, 320, 40); ctx.strokeStyle = '#d4a017'; ctx.lineWidth = 2; ctx.strokeRect(320, 195, 320, 40);
  txt(playerName + cur, 480, 224, '#fff', 24, 'center'); txt('type your name, then press ENTER', 480, 258, '#cfd6e8', 13, 'center');
  if (S.nameDone) { S.nameDone = false; playerName = playerName.trim(); nextStep(); }
}

// ---------- Tutorial (shown at the start of a new game's first stage) ----------
const TUT = [
  ['MOVE', 'Press  A / D  to walk', () => keys['a'] || keys['d']],
  ['JUMP', 'Press  SPACE  to jump', () => pressed[' ']],
  ['SWORD', 'Press  J  to slash  (hold to charge a big slash)', () => pressed['j']],
  ['MAGIC', 'Press  I  to shoot blood magic  (hold to charge)', () => pressed['i']],
  ['DASH', 'Press  U  to dash away from danger', () => pressed['u']],
];
// shown once, in the first fight after the Scythe and / or Spear node is bought; it disappears when she swings a W / S weapon for the first time
function drawWeaponTutorial() {
  if (META.wtut || (wLevel('scythe') < 1 && wLevel('spear') < 1)) return; const w = 640, x = 160, y = 96, h = 70, a = 0.82 + 0.18 * Math.sin(performance.now() / 300);
  ctx.globalAlpha = a; ctx.fillStyle = 'rgba(8,0,4,.85)'; ctx.fillRect(x, y, w, h); goldFrame(x, y, w, h); ctx.globalAlpha = 1;
  const keysTxt = wLevel('scythe') >= 1 && wLevel('spear') >= 1 ? 'W = Scythe     S = Spear' : wLevel('scythe') >= 1 ? 'W = Scythe' : 'S = Spear';
  txt('NEW WEAPON  -  ' + keysTxt, 480, y + 28, '#ff8a9a', 16, 'center'); txt('Hold W/S to use different melee weapon  (then press J)', 480, y + 54, '#fff', 19, 'center');
}
function drawTutorial(dt) {
  if (G.tut == null) { if (!G.endless) drawWeaponTutorial(); return; } G.tutT += dt; const w = 640, x = 160, y = 96, h = 70;
  if (G.tut >= TUT.length) { // finished: show the goal for a few seconds
    if (G.tutT > 4.5) { G.tut = null; return; }
    ctx.globalAlpha = Math.min(1, 4.5 - G.tutT); ctx.fillStyle = 'rgba(8,0,4,.8)'; ctx.fillRect(x, y, w, h); goldFrame(x, y, w, h);
    txt('Head right and destroy the ghosts!', 480, y + 42, '#ffe58a', 22, 'center'); ctx.globalAlpha = 1; return;
  }
  const t = TUT[G.tut]; ctx.fillStyle = 'rgba(8,0,4,.8)'; ctx.fillRect(x, y, w, h); goldFrame(x, y, w, h);
  txt('TUTORIAL ' + (G.tut + 1) + '/' + TUT.length + ' - ' + t[0], 480, y + 28, '#ff8a9a', 16, 'center'); txt(t[1], 480, y + 54, '#fff', 19, 'center');
  if (G.tutT > 0.6 && t[2]()) { G.tut++; G.tutT = 0; }
}
