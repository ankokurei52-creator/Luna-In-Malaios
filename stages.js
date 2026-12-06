// ===== Stage 2 / 3 behaviour: tuyul, nenek kebayan, polong, hantu raya, Hantu Galah, Red Kuntilanak; stage flow, endless + spar modes =====
const SUMMON_CD = 7; // seconds between summons for the other summoners (nenek, hantu raya, polong)
const BOSS_SUMMON_CD = SUMMON_CD * 0.6;   // Red Kuntilanak and Hantu Galah summon 40% faster: 7 s -> 4.2 s between summons
const alive = (owner, type) => G.enemies.filter(k => k.owner === owner && !k.dead && (!type || k.type === type)).length;
const clampX = x => G.bossOn ? Math.max(ARENA_L, Math.min(ARENA_R, x)) : Math.max(60, Math.min(WORLD_END - 60, x));
function spawnMinion(owner, type, x, hpMult) {
  spawnEnemy(type, clampX(x)); const k = G.enemies[G.enemies.length - 1]; k.owner = owner; k.face = owner.face || -1;
  if (hpMult) { k.maxHp = Math.round(k.maxHp * hpMult); k.hp = k.maxHp; }
  burst(k.x, GROUND_Y - 60, 14, '#6affc0', 260); ring(k.x, GROUND_Y, 20, '#6affc0', 0.4); return k;
}
function killPlayerNow() { const p = G.p; if (p.hp > 0 || p.dead) return; p.dead = true; p.grab = null; p.clingers = []; state = 'over'; G.over = 0; sfx('lose'); document.getElementById('btn').textContent = 'RETRY'; }
const pick = a => a[Math.floor(Math.random() * a.length)];

// ---------------- per-enemy AI (returns true when it handled the enemy) ----------------
function updateNewEnemy(e, dt, dx, ad) {
  const p = G.p, t = e.type;
  if (t === 'tuyul') {
    if (e.st === 'cling') { e.x = p.x; e.hy = p.y + 70; e.af = Math.floor(e.bob * 8) % 4; e.face = p.face; return true; }
    e.regrab = (e.regrab || 0) - dt; e.face = dx > 0 ? 1 : -1; e.hy = Math.abs(Math.sin(e.bob * 9)) * 14; e.af = Math.floor(e.bob * 8) % 4;
    if (ad > 45) e.x += e.face * (e.regrab > 0 ? 80 : 270) * dt;
    else if (e.regrab <= 0 && !p.dead && !p.grab && p.y < 140 && p.dash <= 0) { e.st = 'cling'; e.drainT = 0; (p.clingers = p.clingers || []).push(e); sfx('rise'); addText(p.x, py() - 230, 'TUYUL!', '#9aff9a', true); }
    return true;
  }
  if (t === 'nenek') {
    e.hy = 0; e.af = Math.floor(e.bob * 6) % 6; e.castT = (e.castT === undefined ? 1.5 : e.castT) - dt; e.sumT = (e.sumT === undefined ? 2.5 : e.sumT) - dt;
    if (e.st === 'move') {
      if (ad > 520) e.x += e.face * 110 * dt; else if (ad < 320) e.x -= e.face * 90 * dt;
      if (e.castT <= 0 && ad < 950) { e.st = 'wind'; e.stT = 0; e.castT = 3; grunt('nenek', 'atk'); }                 // one magic shot every 3 s
      else if (e.sumT <= 0 && alive(e, 'pocong') < 3) { e.st = 'sumn'; e.stT = 0; e.sumT = SUMMON_CD; grunt('nenek', 'atk'); }  // up to 3 pocong per nenek
    } else if (e.st === 'wind') { e.af = 0; if (e.stT > 0.5) { e.st = 'move'; e.stT = 0;
      const sx = e.x + e.face * 40, sy = GROUND_Y - 120, tx = p.x, ty = py() - 90, L = Math.hypot(tx - sx, ty - sy) || 1;
      sfx('spit'); G.eproj.push({ x: sx, y: sy, vx: (tx - sx) / L * 430, vy: (ty - sy) / L * 430, life: 3, t: 0, dmg: 35, magic: true }); burst(sx, sy, 10, '#8aff6a', 220); } }
    else if (e.st === 'sumn') { e.af = 0; if (e.stT > 0.6) { e.st = 'move'; e.stT = 0; spawnMinion(e, 'pocong', e.x + e.face * 110); sfx('summon'); } }
    return true;
  }
  if (t === 'polong') {
    e.hy = 75 + Math.sin(e.bob * 2.5) * 14; e.af = Math.floor(e.bob * 6) % 6; e.sumT = (e.sumT === undefined ? 1.5 : e.sumT) - dt;
    if (e.st === 'move') { if (ad > 650) e.x += e.face * 120 * dt; else if (ad < 400) e.x -= e.face * 100 * dt;
      if (e.sumT <= 0 && alive(e) < 4 && ad < 1100) { e.st = 'wind'; e.stT = 0; e.sumT = SUMMON_CD; grunt('polong', 'atk'); } }                    // scream: 1 summon / 7 s, max 4 alive
    else if (e.st === 'wind') { e.af = 0; if (e.stT > 0.6) { e.st = 'move'; e.stT = 0; spawnMinion(e, pick(['pocong', 'tuyul']), e.x + e.face * 70); sfx('summon'); } }
    return true;
  }
  if (t === 'raya') {
    e.hy = 0; e.roarT = (e.roarT === undefined ? 1.5 : e.roarT) - dt;
    if (e.st === 'move') { e.af = Math.floor(e.bob * 5) % 6; if (ad > 100) e.x += e.face * 150 * dt;
      if (ad < 140 && e.stT > 0.5) { e.st = 'wind'; e.stT = 0; sfx('windup'); }
      else if (e.roarT <= 0 && alive(e, 'kunti') < 3) { e.st = 'roar'; e.stT = 0; e.roarT = SUMMON_CD; e.did = false; grunt('boss', 'atk'); G.shake = Math.max(G.shake, 8); } }  // roar: 7 s cooldown, max 3 kunti
    else if (e.st === 'wind') { e.af = 0; if (e.stT > 0.5) { e.st = 'strike'; e.stT = 0; sfx('pocongStrike'); } }
    else if (e.st === 'strike') { e.af = Math.min(3, Math.floor(e.stT / 0.07)); if (e.stT < 0.2 && ad < 160 && p.y < 150) hurtPlayer(40, e.x); if (e.stT > 0.35) { e.st = 'move'; e.stT = -0.4; } }
    else if (e.st === 'roar') { e.af = Math.min(3, Math.floor(e.stT / 0.12)); if (e.stT > 0.5 && !e.did) { e.did = true; spawnMinion(e, 'kunti', e.x + e.face * 90); ring(e.x, GROUND_Y - 100, 40, '#ff5a3a', 0.5); }
      if (e.stT > 0.9) { e.st = 'move'; e.stT = 0; } }
    return true;
  }
  return false;
}
// render helper: which sprite set a (non-boss) enemy uses
function newMode(e) {
  const t = e.type, s = e.st;
  if (t === 'tuyul') return s === 'cling' ? 'cling' : 'walk';
  if (t === 'nenek') return s === 'wind' || s === 'sumn' ? 'atk' : 'walk';
  if (t === 'polong') return s === 'wind' ? 'atk' : 'walk';
  if (t === 'raya') return s === 'roar' ? 'roar' : s === 'strike' ? 'atk' : 'walk';
  return null;
}

// ---------------- tuyul clinging: drains 5 blood per 0.5 s each; mash J to shake one off (-40 tuyul HP) ----------------
function updateCling(dt) {
  const p = G.p; if (state !== 'play') { p.clingers = []; return; } p.clingers = (p.clingers || []).filter(e => !e.dead && e.st === 'cling'); if (!p.clingers.length) { p.cmash = 0; return; } if (p.dead) return;
  for (const e of p.clingers) { e.x = p.x; e.drainT = (e.drainT || 0) + dt;
    while (e.drainT >= 0.5) { e.drainT -= 0.5; p.hp = Math.max(0, p.hp - 5); G.st.dmg += 5; burst(p.x, py() - 100, 4, '#a00018', 160); if (Math.random() < 0.4) addText(p.x + (Math.random() - .5) * 40, py() - 200, '-5', '#ff4a4a'); } }
  if (p.hp <= 0) { killPlayerNow(); return; }
  p.cmashT = (p.cmashT || 0) + dt;
  if (pressed['j']) { p.cmash = (p.cmash || 0) + CFG.mashAdd; burst(p.x, py() - 70, 4, '#fff', 180); G.shake = Math.max(G.shake, 3); ring(p.x, py() - 80, 10, '#9aff9a', 0.2); }
  while (p.cmashT >= CFG.mashDecayEvery) { p.cmashT -= CFG.mashDecayEvery; p.cmash = Math.max(0, (p.cmash || 0) - CFG.mashDecay); }
  if (p.cmash >= CFG.mashNeed) { // break one tuyul off; it can come back and grab again
    const e = p.clingers[0]; p.cmash = 0; e.st = 'move'; e.regrab = 1.5; e.stT = 0; e.hp -= 40; e.hit = 0.18; e.x = p.x - p.face * 90; e.hy = 0;
    addText(e.x, py() - 190, 'FREE! -40', '#7dffa0', true); burst(p.x, py() - 90, 20, '#9aff9a', 380); ring(p.x, py() - 80, 26, '#fff', 0.35); sfx('free'); G.shake = 8;
    if (e.hp <= 0) { e.dead = 0.01; killReward(e); burst(e.x, py() - 60, 20, '#c9d0ff', 300, 100); }
  }
}

// ---------------- Hantu Galah (stage 2 boss): only feet + hands are on screen; hands can be hurt only while stuck in the ground ----------------
// Hantu Galah tuning: attack delay -40% (2.5 -> 1.5 s first, 3 -> 1.8 s between slams), stuck window 4 -> 2.5 s, slam damage 60 -> 50
const GALAH_FIRST_CD = 1.5, GALAH_CD = 1.8, GALAH_STUCK = 2.5, GALAH_DMG = 50;
function spawnGalah() {
  const b = G.boss = { type: 'galah', galah: true, boss: true, x: -99999, hp: BOSS_HP[2], maxHp: BOSS_HP[2], face: -1, vx: 0, st: 'intro', stT: 0, hit: 0, dead: 0, bob: 0, hy: 0, af: 0, atkT: GALAH_FIRST_CD, minT: 7, rage: false };
  G.enemies.push(b); G.hands = [];
  for (let i = 0; i < 2; i++) { const h = { type: 'ghand', owner: b, x: -99999, hx: ARENA_L + 200 + i * 430, home: ARENA_L + 200 + i * 430, tipY: 40, st: 'idle', stT: 0, hit: 0, dead: 0, bob: i * 2, hy: 0, af: 0, ew: 70, hp: 1, maxHp: 1, boss: false }; G.enemies.push(h); G.hands.push(h); }
}
function updateGalah(dt) {
  const b = G.boss, p = G.p;
  if (b.dead) { for (const h of G.hands) { h.dead = 0.49; h.x = -99999; } return; }
  b.rage = b.hp < b.maxHp * 0.5; const sp = b.rage ? 1.4 : 1;
  if (b.st === 'intro') { if (b.stT > 1.6) { b.st = 'fight'; b.stT = 0; } return; }
  b.atkT -= dt; b.minT -= dt;
  const idle = G.hands.find(h => h.st === 'idle');
  if (b.atkT <= 0 && idle) { idle.st = 'wind'; idle.stT = 0; b.atkT = 999; sfx('windup'); grunt('boss', 'atk'); }
  if (b.minT <= 0 && alive(b) < 4) { b.minT = BOSS_SUMMON_CD; sfx('summon'); for (const ty of ['pocong', 'tuyul']) spawnMinion(b, ty, p.x + (Math.random() < .5 ? -1 : 1) * (300 + Math.random() * 200)); G.shake = Math.max(G.shake, 8); }
  for (const h of G.hands) { h.stT += dt; h.bob += dt; h.hit -= dt;
    if (h.st === 'idle') { h.hx += (h.home - h.hx) * Math.min(1, dt * 3); h.tipY = 40 + Math.sin(h.bob * 2) * 10; h.x = -99999; }
    else if (h.st === 'wind') { const d = 1.0 / sp; if (h.stT < d * 0.6) h.hx += (p.x - h.hx) * Math.min(1, dt * 6); h.hx = Math.max(ARENA_L, Math.min(ARENA_R, h.hx)); h.tipY = 20 - Math.sin(Math.min(1, h.stT / d) * Math.PI) * 20;
      if (h.stT >= d) { h.st = 'slam'; h.stT = 0; } }
    else if (h.st === 'slam') { h.tipY = lerp(20, GROUND_Y + 8, Math.min(1, h.stT / 0.1));
      if (h.stT >= 0.1) { h.st = 'stuck'; h.stT = 0; h.tipY = GROUND_Y + 8; h.x = h.hx; sfx('slam'); G.shake = 20; dust(h.hx, 14); burst(h.hx, GROUND_Y, 20, '#4a3a2a', 400); ring(h.hx, GROUND_Y - 10, 50, '#e8e0b8', 0.5);
        if (Math.abs(p.x - h.hx) < 95 && p.y < 120) hurtPlayer(GALAH_DMG, h.hx); } }         // dodge with a dash [U]
    else if (h.st === 'stuck') { h.x = h.hx; if (h.stT >= GALAH_STUCK) { h.st = 'retract'; h.stT = 0; h.x = -99999; b.atkT = GALAH_CD; } }   // the fist is stuck for a short window: that is the time to hit it
    else if (h.st === 'retract') { h.tipY = lerp(GROUND_Y + 8, 40, Math.min(1, h.stT / 0.5)); if (h.stT >= 0.5) { h.st = 'idle'; h.stT = 0; } }
  }
}
function damageHand(e, dmg, big) {
  if (e.st !== 'stuck') return; const b = G.boss; if (!b || b.dead) return;
  dmg += DMG_ADD[G.upg.Damage | 0]; const crit = Math.random() < CRIT[G.upg.Skills | 0]; if (crit) { dmg = Math.round(dmg * 2); big = true; }
  b.hp -= dmg; e.hit = 0.18; sfx('hit', big); grunt('boss', 'hurt'); G.shake = Math.max(G.shake, big ? 12 : 5); G.hitstop = big ? 0 : 0.05;
  const y = GROUND_Y - 60; addText(e.hx, y - 40, (crit ? 'CRIT ' : '') + dmg, crit ? '#ff9a2a' : big ? '#ffd04a' : '#fff', big);
  burst(e.hx, y, big ? 24 : 12, '#d01030', 320); ring(e.hx, y, big ? 30 : 16, '#fff', 0.25); G.slashes.push({ x: e.hx, y, a: Math.random() * 3.14, t: 0, big });
  if (b.hp <= 0 && !b.dead) { b.dead = 0.01; grunt('boss', 'die'); G.shake = 30; G.flash = 0.8; burst(e.hx, y, 80, '#fff', 700); burst(e.hx, y, 60, '#d3112c', 600); }
}

// ---------------- Red Kuntilanak (stage 3 boss) ----------------
const ANY_MINION = ['pocong', 'kunti', 'penanggal', 'tuyul', 'nenek', 'polong', 'raya'];   // summons ignore the stage, bosses excluded
function spawnRKunti() {
  const b = G.boss = { type: 'rkunti', boss: true, x: ARENA_CAM + 760, hp: BOSS_HP[3], maxHp: BOSS_HP[3], face: -1, vx: 0, st: 'intro', stT: 0, hit: 0, dead: 0, bob: 0, hy: 90, af: 0, mode: 'idle', nextAtk: 2.5, sumN: 0, sumT: 1.5, sumCd: 0, did: false, rage: false, flashT: 0 };
  G.enemies.push(b);
}
function rkuntiAI(e, dt, dx, ad) {
  const p = G.p; e.rage = e.hp < e.maxHp * 0.5; const sp = e.rage ? 1.3 : 1; e.flashT -= dt;
  if (e.st !== 'plunge' && e.st !== 'spit') e.face = dx > 0 ? 1 : -1;
  e.x = Math.max(ARENA_L - 60, Math.min(ARENA_R + 100, e.x));
  if (e.st === 'intro') { e.hy = 90; e.mode = 'idle'; e.af = Math.floor(e.bob * 8) % 8; if (e.stT > 1.6) { e.st = 'walk'; e.stT = 0; } return; }
  // summoning runs in the background: 2 enemies (+20% HP) every SUMMON_CD s; once 5+ are out it rests for 10 s
  if (e.st === 'walk' || e.st === 'recover') {
    if (e.sumCd > 0) e.sumCd -= dt;
    else { e.sumT -= dt; if (e.sumT <= 0 && alive(e) < 7) { e.sumT = BOSS_SUMMON_CD; e.flashT = 0.5; sfx('summon'); for (let i = 0; i < 2; i++) spawnMinion(e, pick(ANY_MINION), e.x + e.face * (120 + i * 140 + Math.random() * 120), 1.2); G.shake = Math.max(G.shake, 5); // 2 at once, +20% HP
      e.sumN += 2; if (e.sumN >= 5) { e.sumN = 0; e.sumCd = 10; addText(e.x, GROUND_Y - 330, 'SUMMON REST', '#ff8a8a'); } } }
  }
  if (e.st === 'walk') {
    e.mode = e.flashT > 0 ? 'sumn' : 'walk'; e.af = Math.floor(e.bob * 8) % 8; e.hy = 90 + Math.sin(e.bob * 2.4) * 16;
    if (ad > 420) e.x += e.face * 170 * sp * dt; else if (ad < 240) e.x -= e.face * 110 * dt;
    e.nextAtk -= dt;
    if (e.nextAtk <= 0) { e.nextAtk = (2.2 + Math.random()) / sp; e.did = false; if (ad < 520 && Math.random() < 0.45) { e.st = 'plunge'; e.stT = 0; e.ph = 0; grunt('kunti', 'atk'); } else { e.st = 'spit'; e.stT = 0; grunt('kunti', 'atk'); } }
  } else if (e.st === 'spit') {
    e.mode = 'spit'; e.af = Math.min(3, Math.floor(e.stT / 0.12));
    if (e.stT > 0.45 && !e.did) { e.did = true; sfx('spit'); for (let i = 0; i < (e.rage ? 2 : 1); i++) { const sx = e.x + e.face * 60, sy = GROUND_Y - 90 - e.hy * 0.9 + i * 40, tx = p.x, ty = py() - 90 + i * 30, L = Math.hypot(tx - sx, ty - sy) || 1;
      G.eproj.push({ x: sx, y: sy, vx: (tx - sx) / L * 520, vy: (ty - sy) / L * 520, life: 2.5, t: 0, dmg: 40 }); } burst(e.x + e.face * 60, GROUND_Y - 160, 12, '#d3112c', 300); }
    if (e.stT > 0.9 / sp) { e.st = 'walk'; e.stT = 0; }
  } else if (e.st === 'plunge') { // rise, lock on, dive: 50 damage + grab
    e.mode = 'plunge'; e.af = Math.min(3, Math.floor(e.stT / 0.15));
    if (e.ph === 0) { e.hy += (280 - e.hy) * Math.min(1, dt * 6); e.x += (p.x - e.x) * Math.min(1, dt * 4); if (e.stT > 0.7 / sp) { e.ph = 1; e.stT = 0; sfx('windup'); } }
    else if (e.ph === 1) { e.hy = lerp(280, 0, Math.min(1, e.stT / 0.18));
      if (e.stT >= 0.18) { e.ph = 2; e.stT = 0; sfx('slam'); G.shake = 16; dust(e.x, 10);
        if (Math.abs(p.x - e.x) < 95 && p.y < 140 && !p.dead && hurtPlayer(50, e.x, true)) { p.grab = { st: 'hold', t: 0, x: e.x, boss: true }; p.queuedSlash = null; p.mash = 0; p.mashT = 0; p.atk = null; p.swordHold = p.bulletHold = -1; p.vx = 0; p.dash = 0; p.inv = 0; addText(p.x, py() - 230, 'GRABBED!', '#ff4a4a', true); } } }
    else { e.hy += (90 - e.hy) * Math.min(1, dt * 3); if (e.stT > 0.9) { e.st = 'walk'; e.stT = 0; } }
  }
}

// ---------------- game-mode flow ----------------
// each endless stage keeps every monster of the previous stages and adds its own (stage 3 = stage 1 + stage 2 + polong / raya)
const ENDLESS_NEW = { 1: ['pocong', 'kunti', 'penanggal'], 2: ['tuyul', 'tuyul', 'nenek'], 3: ['polong', 'raya'] };
const ENDLESS_POOL = { 1: ENDLESS_NEW[1], 2: [...ENDLESS_NEW[1], ...ENDLESS_NEW[2]], 3: [...ENDLESS_NEW[1], ...ENDLESS_NEW[2], ...ENDLESS_NEW[3]] };
const END_ZONE = WORLD_END - 1100;   // past this x the level has run out: enemies keep spawning all around the player instead of only ahead
function endlessSpawnX(p, i) { // a spot 380..1000 px from Luna on a random side; when the world edge blocks one side it flips to the other
  const d = 380 + Math.random() * 620 + i * 40; let x = p.x + (Math.random() < 0.5 ? -d : d); if (x < 60 || x > WORLD_END - 60) x = p.x + (x < 60 ? d : -d); return clampX(x); }
function endlessSpawn(type, x) { spawnEnemy(type, x); const e = G.enemies[G.enemies.length - 1]; ring(x, GROUND_Y - 40, 20, '#8a3aff', 0.4); burst(x, GROUND_Y - 40, 8, '#8a3aff', 200); return e; }
function startStage(n, o) {
  o = o || {}; if (IA.boostNext && !o.spar) { IA.boostNext = false; IA.boostStage = n; } else if (IA.boostStage !== n) IA.boostStage = 0; /* the +60% sticks to that stage across retries and repeats, and ends when you move on */ if (!o.spar) { IA.fallen = false; IA.visit = false; } const keep = { u: G.upg, s: G.upgSouls, k: G.kills }; curStage = n; HAZ.lock = !!o.resume; newGame(); HAZ.lock = false; /* resuming after a death keeps this stage's hazard layout; anything else rolls a new one */ G.upg = keep.u; G.upgSouls = keep.s; G.p.hp = maxHp(); resetLuna(); state = 'play'; G.cardT = 0;
  document.getElementById('btn').style.display = 'none';
  if (IA.boostStage === n) { G.soulMult = IGNORE_BOOST; addText(G.p.x, py() - 230, 'SOULS +60% THIS STAGE', '#ffe58a', true); }
  // dying: resume from the latest checkpoint of this stage (waves already cleared stay cleared, Luna stands at that checkpoint with full HP); any other start is a fresh stage
  if (o.resume && !o.spar && !o.endless && CKPT.stage === n && CKPT.cp >= 0 && CKPT.cp < G.enc.length) { for (let i = 0; i <= CKPT.cp; i++) G.enc[i].done = G.enc[i].cleared = true; G.p.x = G.enc[CKPT.cp].x; G.camX = Math.max(0, G.p.x - 480); G.tut = null; }
  else if (!o.spar && !o.endless) { CKPT.stage = n; CKPT.cp = -1; }
  if (o.endless || o.spar) { for (const e of G.enc) e.done = true; G.tut = null; }   // skip the level's own encounters, but never mark anything cleared / bossDone (that would corrupt saves)
  if (o.endless) { G.endless = true; G.wave = 0; G.waveT = 1.2; }
  if (o.spar) { G.spar = true; G.sparT = 0; const pool = ENDLESS_POOL[n]; for (let i = 0; i < 3; i++) spawnEnemy(pick(pool), G.p.x + 620 + i * 160); }
}
function retry() {
  if (G.spar) { returnToInteract('Luna: ...You lost to those? Hmm. Be more careful.'); return; }
  startStage(curStage, G.endless ? { endless: true } : { resume: true });
}
function repeatStage() { startStage(curStage); }
function startSpar() { startStage(curStage, { spar: true }); }
function startEndless() { startStage(curStage, { endless: true }); }
function leaveEndless() {
  G.endless = false; G.enemies = []; G.eproj = []; G.p.clingers = [];
  if (META.pe) { META.pe = false; goTitle(); return; }   // post-ending Endless Battle: back to the title, the finished save stays untouched
  state = 'upgrade'; G.over = 0; saveGame();
}
const RUSH_TIME = 20, RUSH_BOSSES = ['boss', 'galah', 'rkunti'];
const bossKey = b => b && (b.type === 'galah' ? 2 : b.type === 'rkunti' ? 3 : 1);
function rushSpawnBoss(i) { G.bossCleaned = false; G.hands = []; G.enemies = []; G.eproj = []; G.p.clingers = []; G.p.grab = null; G.p.hp = Math.min(maxHp(), G.p.hp + Math.round(maxHp() * 0.4)); // short breather: 40% heal between bosses
  if (i === 0) { G.boss = { type: 'boss', boss: true, x: ARENA_CAM + 760, hp: CFG.bossHp, maxHp: CFG.bossHp, face: -1, vx: 0, st: 'intro', stT: 0, hit: 0, dead: 0, bob: 0, hy: 0, af: 0, nextAtk: 0, did: false, rage: false }; G.enemies.push(G.boss); }
  else if (i === 1) spawnGalah(); else spawnRKunti();
  sfx('thunder'); G.shake = 18; G.flash = 0.4; }
function updateRush(dt) {
  const r = G.rush, p = G.p; if (!r) return;
  if (r.phase === 'waves') { r.t += dt;
    if (r.t < RUSH_TIME) { const wv = 1 + Math.floor(r.t / 5); if (wv !== r.wave) { r.wave = wv; addText(p.x, py() - 230, 'WAVE ' + wv, '#ffe58a', true); sfx('thunder'); }
      r.sp = (r.sp || 0) - dt; const alive = G.enemies.filter(e => !e.dead && !e.owner).length, cap = 6 + wv * 2; // several waves: the cap and the pace rise every 5 s
      if (r.sp <= 0 && alive < cap) { r.sp = Math.max(0.5, 1.4 - wv * 0.2); const n = 1 + (wv > 2 ? 1 : 0); for (let i = 0; i < n; i++) endlessSpawn(pick(ENDLESS_POOL[3]), endlessSpawnX(p, i)); } }
    else if (!G.enemies.some(e => !e.dead && !e.owner) || r.t > RUSH_TIME + 12) { r.phase = 'boss'; r.i = 0; for (const e of G.enemies) if (!e.dead) e.dead = 0.01; rushSpawnBoss(0); addText(p.x, py() - 230, 'BOSS RUSH', '#ff6a85', true); } }
  else if (r.phase === 'boss' && G.boss && G.boss.dead > 1.5) { r.i++; if (r.i < RUSH_BOSSES.length) rushSpawnBoss(r.i); else { r.phase = 'done'; bossVictory(true); } }
}
function bossVictory(congrats) { state = congrats ? 'win' : 'upgrade'; G.over = 0; G.winCongrats = !!congrats; G.lastReward = Math.round(SOUL_REWARD[curStage] * (G.soulMult || 1)); G.upgSouls += G.lastReward; G.bossDone = true; CLEARED.stage = Math.max(CLEARED.stage, curStage); saveGame(); document.getElementById('btn').textContent = 'PLAY AGAIN'; }
function updateModes(dt) {
  const p = G.p;
  if (G.boss && G.boss.dead && !G.bossCleaned) { G.bossCleaned = true; // boss is down: wipe everything else so nothing can hurt Luna in the upgrade menu
    for (const e of G.enemies) if (!e.dead && e !== G.boss && e.type !== 'ghand') e.dead = 0.01; G.eproj = []; p.clingers = []; if (p.grab) p.grab = null; for (const t of G.traps) t.st = 'gone'; }
  if (state !== 'play') return;
  updateRush(dt);
  if (G.endless) {
    if (!G.enemies.some(e => !e.dead)) { G.waveT += dt; if (G.waveT > 2) { G.waveT = 0; G.wave++; const n = Math.min(8, 2 + Math.floor(G.wave / 2)), pool = ENDLESS_POOL[curStage];
      const atEnd = p.x > END_ZONE; for (let i = 0; i < n; i++) endlessSpawn(pick(pool), atEnd ? endlessSpawnX(p, i) : clampX(p.x + 620 + i * 140)); addText(p.x, py() - 230, 'WAVE ' + G.wave, '#ffe58a', true); sfx('thunder'); } } else G.waveT = 0;
    if (p.x > END_ZONE) { G.endT = (G.endT || 0) + dt; G.endW = (G.endW || 0) + dt; if (G.endW > 15) { G.endW = 0; G.wave++; addText(p.x, py() - 230, 'WAVE ' + G.wave, '#ffe58a', true); }   // the stream gets denser every 15 s
      const alive = G.enemies.filter(e => !e.dead && !e.owner).length, cap = Math.min(14, 5 + Math.floor((G.wave || 0) / 2)); // end of the level: a steady stream from every side, no waiting for the wave to be cleared
      if (G.endT > 1.5 && alive < cap) { G.endT = 0; endlessSpawn(pick(ENDLESS_POOL[curStage]), endlessSpawnX(p, 0)); } } else G.endT = 0;
    if (pressed['k']) leaveEndless();
  }
  if (G.spar) { G.sparT += dt; if (G.sparT > 1 && !G.enemies.some(e => !e.dead)) { A.aff = Math.min(AFF_MAX, A.aff + 5); saveGame(); returnToInteract('Luna: Not bad. (+5 affection)'); } }
}
