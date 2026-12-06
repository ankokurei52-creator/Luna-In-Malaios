// ===== Procedural audio (WebAudio, no asset files): BGM per scene, SFX, enemy grunts =====
const AU = { vol: { music: 1, sfx: 1 }, ctx: null, master: null, musicG: null, sfxG: null, track: null, cur: '', noiseBuf: null, muted: false };
function auInit() {
  if (AU.ctx) { if (AU.ctx.state === 'suspended') AU.ctx.resume(); return; }
  const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
  const c = AU.ctx = new C(); AU.master = c.createGain(); AU.master.connect(c.destination);
  AU.musicG = c.createGain(); AU.musicG.connect(AU.master);
  AU.sfxG = c.createGain(); AU.sfxG.connect(AU.master); auApply();
  const n = c.sampleRate * 1.5, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; AU.noiseBuf = b;
  if (AU.want) bgm(AU.want);
}
function auApply() { if (!AU.ctx) return; AU.master.gain.value = AU.muted ? 0 : 0.8; AU.musicG.gain.value = 0.32 * AU.vol.music; AU.sfxG.gain.value = 0.7 * AU.vol.sfx; }
function auSave() { try { localStorage.setItem('lunaInMalaios.audio', JSON.stringify({ v: AU.vol, m: AU.muted })); } catch (e) {} }
try { const d = JSON.parse(localStorage.getItem('lunaInMalaios.audio')); if (d) { AU.vol = Object.assign(AU.vol, d.v); AU.muted = !!d.m; } } catch (e) {}
addEventListener('keydown', e => { if (e.key.toLowerCase() === 'm' && !(state === 'story' && STORY[S && S.i] && STORY[S.i].k === 'name')) { AU.muted = !AU.muted; auApply(); auSave(); const c = document.getElementById('vMute'); if (c) c.checked = AU.muted; } });
// settings panel
(function () {
  const $ = id => document.getElementById(id), set = $('set'); if (!set) return;
  $('vMusic').value = AU.vol.music * 100; $('vSfx').value = AU.vol.sfx * 100; $('vMute').checked = AU.muted;
  $('vMusic').oninput = e => { AU.vol.music = e.target.value / 100; auApply(); auSave(); };
  $('vSfx').oninput = e => { AU.vol.sfx = e.target.value / 100; auApply(); auSave(); sfx('hit', false); };
  $('vMute').onchange = e => { AU.muted = e.target.checked; auApply(); auSave(); };
  $('btn3').onclick = () => { set.style.display = 'block'; $('btn3').blur(); };
  $('setClose').onclick = () => { set.style.display = 'none'; $('setClose').blur(); };
})();
// try to start audio immediately; browsers that block autoplay get it on the first click / key / touch
auInit();
for (const ev of ['keydown', 'pointerdown', 'mousedown', 'touchstart', 'click']) addEventListener(ev, auInit, { capture: true });
// ---- primitives ----
function tone(f0, f1, dur, type, vol, delay, dest) {
  if (!AU.ctx) return; const c = AU.ctx, t = c.currentTime + (delay || 0), o = c.createOscillator(), g = c.createGain();
  o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t); if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.2, t + Math.min(0.02, dur / 4)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(dest || AU.sfxG); o.start(t); o.stop(t + dur + 0.05);
}
function noise(dur, vol, fType, f0, f1, delay, q, dest) {
  if (!AU.ctx) return; const c = AU.ctx, t = c.currentTime + (delay || 0), s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
  s.buffer = AU.noiseBuf; s.loop = true; f.type = fType || 'bandpass'; f.Q.value = q || 1; f.frequency.setValueAtTime(f0, t); if (f1) f.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.015, dur / 4)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f); f.connect(g); g.connect(dest || AU.sfxG); s.start(t); s.stop(t + dur + 0.05);
}
const rr = (a, b) => a + Math.random() * (b - a);

// ---- sound effects ----
const SFX = {
  slash(i) { noise(0.22, 0.5, 'bandpass', 2400 + i * 500, 500, 0, 1.2); tone(520 - i * 60, 140, 0.18, 'sawtooth', 0.07); },
  charged() { noise(0.55, 0.6, 'bandpass', 3200, 300, 0, 0.9); tone(180, 900, 0.35, 'sawtooth', 0.12); tone(900, 120, 0.4, 'square', 0.08, 0.2); tone(60, 40, 0.5, 'sine', 0.35, 0.25); },
  // ---- scythe: sharp, wet, steely. swing = metal shing + blood-slick swish; hit = steel bite + wet tear. charged = deeper, longer, extra rings ----
  scytheSwing(o) { const ch = o && o.ch, i = (o && o.i) | 0, f = rr(0.94, 1.06);
    noise(ch ? 0.5 : 0.26, ch ? 0.5 : 0.42, 'bandpass', (3600 + i * 300) * f, ch ? 600 : 1100, 0, 2.2);                 // steel shing
    noise(ch ? 0.4 : 0.2, 0.3, 'highpass', 5200 * f, 2400, 0.02);                                                     // hiss on the edge
    tone((2200 + i * 260) * f, 700, ch ? 0.4 : 0.2, 'sawtooth', 0.05); tone((3300 + i * 390) * f, 1100, 0.16, 'square', 0.035);   // ringing blade
    noise(0.18, 0.2, 'bandpass', 800, 300, 0.04, 3);                                                                 // wet drag
    if (ch) { tone(1760 * f, 880, 0.7, 'triangle', 0.06, 0.1); tone(70, 40, 0.5, 'sine', 0.3, 0.12); noise(0.3, 0.3, 'lowpass', 900, 100, 0.12); } },
  scytheHit(o) { const ch = o && o.ch, f = rr(0.92, 1.08);
    noise(0.1, 0.55, 'highpass', 3000, 5500, 0, 1.4); tone(1900 * f, 800, 0.12, 'square', 0.1); tone(2850 * f, 1200, 0.1, 'sawtooth', 0.06);     // steel bite
    noise(0.28, 0.5, 'bandpass', 700 * f, 180, 0.015, 2.5); noise(0.18, 0.35, 'lowpass', 1400, 200, 0.03); tone(150, 55, 0.2, 'sawtooth', 0.14, 0.02);   // wet tear / splash
    for (let k = 0; k < (ch ? 5 : 2); k++) noise(0.05, 0.18, 'bandpass', rr(500, 1400), 300, 0.06 + k * 0.045, 3);                             // blood drips
    if (ch) { tone(1320, 660, 0.6, 'triangle', 0.1, 0.02); tone(2640, 1320, 0.45, 'sine', 0.06, 0.03); tone(55, 28, 0.5, 'sine', 0.4, 0.02); noise(0.35, 0.5, 'highpass', 2500, 6000, 0.01, 1); } },
  // ---- spear: heavy, powerful, wind-cutting. every hit of the 3-hit combo sounds different: thrust / whirling spin / rising uppercut ----
  spearSwing(o) { const ch = o && o.ch, i = (o && o.i) | 0, f = rr(0.95, 1.05);
    if (i === 0) { noise(0.3, 0.55, 'bandpass', 1500 * f, 260, 0, 1.1); tone(210, 70, 0.28, 'sawtooth', 0.14); noise(0.12, 0.3, 'highpass', 3500, 6000, 0.12); }                       // thrust: low whoomp + stabbing crack
    else if (i === 1) { for (let k = 0; k < 3; k++) { noise(0.26, 0.4, 'bandpass', (900 + k * 120) * f, 350 + k * 60, k * 0.17, 1.3); tone(160 + k * 25, 90, 0.2, 'sawtooth', 0.07, k * 0.17); } noise(0.5, 0.25, 'lowpass', 1200, 200, 0.05); } // spin: three whirling gusts
    else { noise(0.42, 0.55, 'bandpass', 500 * f, 3200, 0, 1.4); tone(130, 520, 0.4, 'sawtooth', 0.12); tone(70, 45, 0.4, 'sine', 0.3, 0.1); }                                       // upswing: rising roar
    if (ch) { noise(0.7, 0.5, 'bandpass', 3000, 250, 0, 0.9); tone(95, 40, 0.8, 'sine', 0.45); tone(190, 1100, 0.5, 'sawtooth', 0.13); noise(0.4, 0.4, 'highpass', 2200, 5200, 0.1); } },
  spearHit(o) { const ch = o && o.ch, i = (o && o.i) | 0, f = rr(0.93, 1.07);
    tone(95 * f, 36, 0.28, 'sine', 0.5); noise(0.16, 0.65, 'lowpass', 1500, 120); tone(260 * f, 90, 0.18, 'square', 0.16);                                                   // heavy thud
    noise(0.07, 0.5, 'highpass', 2800, 6000, 0, 1.2); tone(1500 * f, 500, 0.1, 'sawtooth', 0.09);                                                                           // piercing crack
    if (i === 1) { noise(0.35, 0.3, 'bandpass', 1800, 400, 0.03, 1.5); } else if (i === 2) { tone(300, 900, 0.3, 'sawtooth', 0.1, 0.02); noise(0.5, 0.4, 'lowpass', 900, 100, 0.03); tone(60, 30, 0.6, 'sine', 0.45, 0.04); }
    if (ch) { tone(48, 24, 0.7, 'sine', 0.6); noise(0.5, 0.6, 'lowpass', 1100, 60, 0.01); noise(0.12, 0.6, 'highpass', 3500, 7000, 0.01, 1.4); tone(2100 * f, 700, 0.35, 'square', 0.12, 0.01); tone(3200, 1400, 0.25, 'sawtooth', 0.07, 0.02); tone(1100, 550, 0.5, 'triangle', 0.08, 0.04); } },
  chargeUp() { tone(220, 880, 0.9, 'triangle', 0.08); },
  hit(big) { noise(0.16, big ? 0.7 : 0.5, 'lowpass', 1800, 200); tone(big ? 110 : 160, 50, 0.2, 'square', 0.22); tone(1400, 400, 0.06, 'square', 0.1); },
  magic(st) { noise(0.35, 0.3, 'bandpass', 900 + st * 500, 3000, 0, 2); tone(300 + st * 120, 900 + st * 300, 0.3, 'sine', 0.18); tone(150 + st * 60, 60, 0.4 + st * 0.1, 'sawtooth', 0.1); },
  dash() { noise(0.2, 0.35, 'highpass', 1200, 4000); },
  jump() { tone(220, 440, 0.12, 'sine', 0.1); },
  land() { noise(0.1, 0.25, 'lowpass', 500, 120); },
  hurt() { tone(330, 120, 0.3, 'sawtooth', 0.22); tone(250, 90, 0.35, 'square', 0.1, 0.03); noise(0.2, 0.4, 'lowpass', 1500, 200); },
  heal() { tone(660, 990, 0.12, 'sine', 0.08); },
  windup() { tone(120, 240, 0.45, 'sawtooth', 0.07); },
  spit() { noise(0.3, 0.45, 'bandpass', 700, 200, 0, 3); tone(200, 70, 0.25, 'sine', 0.15); },
  pocongHop() { tone(90, 60, 0.12, 'sine', 0.2); noise(0.08, 0.15, 'lowpass', 400, 100); },
  pocongStrike() { noise(0.25, 0.5, 'bandpass', 1500, 300, 0, 1); tone(140, 55, 0.25, 'sawtooth', 0.2); },
  kuntiStrike() { noise(0.35, 0.45, 'bandpass', 2600, 700, 0, 1.5); tone(1100, 350, 0.35, 'triangle', 0.12); },
  slam() { tone(70, 28, 0.6, 'sine', 0.5); noise(0.5, 0.6, 'lowpass', 900, 80); },
  summon() { tone(80, 400, 0.9, 'sawtooth', 0.14); noise(0.9, 0.3, 'bandpass', 300, 1500, 0, 2); },
  rise() { noise(0.4, 0.4, 'lowpass', 600, 150); tone(70, 110, 0.4, 'sawtooth', 0.12); },
  free() { tone(440, 880, 0.2, 'square', 0.1); tone(660, 1320, 0.25, 'triangle', 0.1, 0.08); },
  pit() { tone(500, 60, 0.7, 'sine', 0.25); },
  flash() { noise(0.6, 0.4, 'bandpass', 400, 6000, 0, 0.8); tone(100, 600, 0.6, 'sawtooth', 0.12); },
  blip() { tone(520, 520, 0.03, 'square', 0.03); },
  thunder() { noise(1.4, 0.6, 'lowpass', 400, 40); },
  win() { [523, 659, 784, 1046].forEach((f, i) => tone(f, f, 0.5, 'triangle', 0.15, i * 0.15)); },
  lose() { [330, 262, 220, 165].forEach((f, i) => tone(f, f * 0.98, 0.7, 'sawtooth', 0.1, i * 0.3)); },
};
// ---- grunts: formant-ish voiced noise, different per creature ----
function voice(f0, f1, dur, form, vol, type, delay) {
  if (!AU.ctx) return; const c = AU.ctx, t = c.currentTime + (delay || 0), o = c.createOscillator(), g = c.createGain(), fl = c.createBiquadFilter();
  o.type = type || 'sawtooth'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  const v = c.createOscillator(), vg = c.createGain(); v.frequency.value = 22; vg.gain.value = f0 * 0.05; v.connect(vg); vg.connect(o.frequency); v.start(t); v.stop(t + dur + 0.05); // growl wobble
  fl.type = 'bandpass'; fl.Q.value = 4; fl.frequency.setValueAtTime(form[0], t); fl.frequency.linearRampToValueAtTime(form[1], t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.04); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(fl); fl.connect(g); g.connect(AU.sfxG); o.start(t); o.stop(t + dur + 0.05);
}
const GRUNT = {
  pocong(kind) { if (kind === 'hurt') voice(rr(110, 140), 70, 0.3, [500, 300], 0.5); else if (kind === 'atk') voice(160, 90, 0.35, [700, 400], 0.55); else if (kind === 'die') { voice(130, 40, 0.9, [600, 200], 0.55); noise(0.7, 0.2, 'lowpass', 500, 80); } else voice(rr(80, 100), 70, 0.5, [350, 450], 0.25); },
  penanggal(kind) { if (kind === 'hurt') voice(rr(420, 520), 260, 0.28, [1200, 800], 0.35, 'square'); else if (kind === 'atk') { voice(300, 700, 0.35, [900, 1600], 0.4); noise(0.3, 0.3, 'bandpass', 800, 300, 0.1, 3); } else if (kind === 'die') voice(600, 70, 1.0, [1500, 300], 0.4, 'square'); else voice(rr(250, 320), rr(300, 380), 0.6, [1000, 1300], 0.15, 'triangle'); },
  kunti(kind) { if (kind === 'hurt') voice(rr(600, 760), 400, 0.35, [1800, 1200], 0.3, 'sawtooth'); else if (kind === 'atk') { voice(500, 1200, 0.5, [1500, 2600], 0.4); voice(520, 1250, 0.5, [1600, 2700], 0.2, 'square'); } else if (kind === 'die') voice(900, 120, 1.2, [2000, 400], 0.4); else voice(rr(450, 520), rr(500, 600), 0.9, [1400, 1900], 0.12, 'sine'); },
  boss(kind) { if (kind === 'hurt') voice(rr(70, 90), 45, 0.4, [300, 200], 0.55); else if (kind === 'atk') { voice(95, 40, 0.8, [500, 250], 0.7); noise(0.6, 0.3, 'lowpass', 600, 80); } else if (kind === 'die') { voice(80, 22, 2.2, [400, 120], 0.7); SFX.thunder(); } else voice(60, 45, 0.9, [250, 200], 0.3); },
};
function grunt(type, kind) { if (!AU.ctx) return; (GRUNT[type] || GRUNT.pocong)(kind); }
function sfx(name, a) { if (AU.ctx && SFX[name]) SFX[name](a); }

// ---- background music: tiny step sequencer per scene ----
// each track: bpm, root midi, scale/chords (semitone offsets), bass pattern, lead pattern, drum level, pad
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
const TRACKS = {
  title:   { bpm: 84, root: 52, prog: [[0, 3, 7], [-5, -2, 2], [-4, 0, 3], [-2, 2, 5]], lead: [12, 10, 7, 10, 12, 15, 14, 10], leadOct: 12, wave: 'triangle', drums: 1, pad: 0.9, bass: 1.0, bar: 8, bell: true, choir: true, vol: 10 },
  castle:  { bpm: 54, root: 38, prog: [[0, 3, 7], [-2, 2, 5], [-4, 0, 3], [-5, 0, 2]], lead: [7, 3, 5, 2, 3, 0, 2, -2], leadOct: 12, wave: 'sine', drums: 0, pad: 0.6, bass: 0.4, bar: 8, bell: true },
  fight:   { bpm: 150, root: 40, prog: [[0, 3, 7], [0, 3, 7], [-2, 1, 5], [-4, 0, 3]], lead: [0, 3, 7, 3, 12, 7, 3, 1], leadOct: 12, wave: 'sawtooth', drums: 2, pad: 0.2, bass: 0.9, bar: 8 },
  magic:   { bpm: 80, root: 43, prog: [[0, 3, 6], [1, 4, 7], [0, 3, 6], [-1, 2, 5]], lead: [0, 6, 3, 9, 6, 12, 9, 6], leadOct: 12, wave: 'square', drums: 0, pad: 0.8, bass: 0.5, bar: 8, arp: true },
  forest:  { bpm: 58, root: 41, prog: [[0, 4, 7], [-3, 0, 4], [-5, -1, 2], [-7, -3, 0]], lead: [4, 7, 4, 2, 0, 2, 4, 0], leadOct: 12, wave: 'sine', drums: 0, pad: 0.7, bass: 0.3, bar: 8, bell: true },
  ghosts:  { bpm: 110, root: 38, prog: [[0, 1, 7], [0, 1, 6], [-2, 1, 5], [-1, 2, 6]], lead: [0, 1, 0, 6, 1, 0, 7, 6], leadOct: 12, wave: 'sawtooth', drums: 1, pad: 0.4, bass: 1.0, bar: 8 },
  play:    { bpm: 118, root: 36, prog: [[0, 3, 7], [-4, 0, 3], [-2, 2, 5], [-5, -2, 2]], lead: [0, 3, 7, 10, 7, 3, 5, 2], leadOct: 24, wave: 'square', drums: 1, pad: 0.3, bass: 1.0, bar: 8 },
  boss:    { bpm: 144, root: 33, prog: [[0, 1, 7], [0, 3, 6], [-2, 1, 5], [-1, 2, 8]], lead: [0, 1, 0, 3, 6, 3, 1, 0], leadOct: 24, wave: 'sawtooth', drums: 2, pad: 0.4, bass: 1.0, bar: 8, choir: true },
  upgrade: { bpm: 70, root: 43, prog: [[0, 4, 7], [-3, 0, 4], [-5, -1, 2], [-7, -3, 0]], lead: [7, 4, 0, 4, 7, 11, 7, 4], leadOct: 12, wave: 'triangle', drums: 0, pad: 0.7, bass: 0.4, bar: 8, bell: true },
  win:     { bpm: 90, root: 48, prog: [[0, 4, 7], [5, 9, 12], [7, 11, 14], [0, 4, 7]], lead: [0, 4, 7, 12, 7, 4, 7, 12], leadOct: 12, wave: 'triangle', drums: 0, pad: 0.6, bass: 0.5, bar: 8, bell: true },
  over:    { bpm: 48, root: 38, prog: [[0, 3, 7], [-4, -1, 3], [-5, -2, 2], [-7, -4, 0]], lead: [3, 2, 0, -2, 0, -2, -4, -5], leadOct: 0, wave: 'sine', drums: 0, pad: 0.8, bass: 0.6, bar: 8 },
};
function bgm(name) {
  AU.want = name; if (!AU.ctx || AU.cur === name) return; AU.cur = name;
  const c = AU.ctx, old = AU.track; if (old) { old.g.gain.cancelScheduledValues(c.currentTime); old.g.gain.setValueAtTime(old.g.gain.value, c.currentTime); old.g.gain.linearRampToValueAtTime(0, c.currentTime + 1.2); clearInterval(old.timer); setTimeout(() => old.g.disconnect(), 1500); }
  const T = TRACKS[name]; if (!T) { AU.track = null; return; }
  const g = c.createGain(); g.gain.setValueAtTime(0, c.currentTime); g.gain.linearRampToValueAtTime(10, c.currentTime + 1.2); g.connect(AU.musicG);
  const step = 60 / T.bpm / 2; let n = 0, next = c.currentTime + 0.1;
  const schedule = () => {
    while (next < c.currentTime + 0.4) {
      const bar = Math.floor(n / T.bar) % T.prog.length, ch = T.prog[bar], i = n % T.bar, t = next - c.currentTime;
      if (i === 0 && T.pad) for (const iv of ch) tone2(mtof(T.root + 12 + iv), step * T.bar * 1.02, T.pad * 0.07, 'sawtooth', t, g, 700);
      if (T.bass && i % 2 === 0) tone2(mtof(T.root + ch[0] - (T.root > 40 ? 12 : 0)), step * 1.8, 0.16 * T.bass, 'triangle', t, g);
      const lv = T.lead[(n + bar * 3) % T.lead.length];
      if (T.arp) tone2(mtof(T.root + 24 + ch[i % 3]), step * 0.9, 0.05, T.wave, t, g, 2400);
      else if (i % 2 === 0 || T.drums > 1) { if ((n + bar) % 3 !== 2) tone2(mtof(T.root + T.leadOct + lv), step * (T.bell ? 3 : 1.6), T.bell ? 0.09 : 0.05, T.wave, t, g, T.wave === 'sawtooth' || T.wave === 'square' ? 1800 : 6000); }
      if (T.choir && i === 0) for (const iv of [0, 7]) tone2(mtof(T.root + 24 + ch[0] + iv), step * T.bar, 0.05, 'sawtooth', t, g, 900);
      if (T.drums) { // kick on beats, snare on 2/4, hats for the faster tracks
        if (i % 4 === 0) kickAt(t, g, 0.5); if (i % 4 === 2 && T.drums > 0) hatAt(t, g, 0.1, 300, 1200);
        if (T.drums > 1 && i % 2 === 1) hatAt(t, g, 0.06, 6000, 7000); if (T.drums > 1 && i % 4 === 2) kickAt(t, g, 0.35); }
      next += step; n++;
    }
  };
  schedule(); AU.track = { g, timer: setInterval(schedule, 120) };
}
function tone2(f, dur, vol, type, delay, dest, lp) {
  const c = AU.ctx, t = c.currentTime + delay, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.value = f;
  let out = o; if (lp) { const fl = c.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = lp; o.connect(fl); out = fl; }
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.06, dur / 3)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  out.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + 0.05);
}
function kickAt(delay, dest, vol) { const c = AU.ctx, t = c.currentTime + delay, o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.15);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2); o.connect(g); g.connect(dest); o.start(t); o.stop(t + 0.25); }
function hatAt(delay, dest, vol, f0, f1) { const c = AU.ctx, t = c.currentTime + delay, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = AU.noiseBuf; f.type = 'bandpass'; f.frequency.value = f0 + (f1 - f0) * 0.5; f.Q.value = 1.5;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.08); s.connect(f); f.connect(g); g.connect(dest); s.start(t); s.stop(t + 0.1); }

// ---- scene selection: called every frame ----
function audioScene() {
  let s = 'title';
  if (state === 'story' && S) { const st = STORY[S.i], img = S.img ? Object.keys(SIMG).find(k => SIMG[k] === S.img) : 'castle'; s = (st && st.k === 'black') ? 'castle' : ({ castle: 'castle', fight: 'fight', magic: 'magic', lying: 'forest', forest: 'forest', ghosts: 'ghosts' }[img] || 'castle'); }
  else if (state === 'play') s = G.bossOn && !G.bossDone ? 'boss' : 'play';
  else if (state === 'upgrade') s = 'upgrade'; else if (state === 'interact') s = 'forest'; else if (state === 'ending') s = 'win'; else if (state === 'gallery') s = 'forest'; else if (state === 'win') s = 'win'; else if (state === 'over') s = 'over';
  bgm(s);
}
