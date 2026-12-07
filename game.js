// ---------- Input ----------
const keys = {}, pressed = {};
addEventListener('keydown', e => { const k = e.key.toLowerCase(); if (!keys[k]) pressed[k] = true; keys[k] = true; if (k === ' ') e.preventDefault(); });
addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });
addEventListener('blur', () => { for (const k in keys) keys[k] = false; });

// ---------- Tuning ----------
const CFG = {
  playerHp: 100, enemyHp: 200, bossHp: 800, enemyDmg: 30, trapDmg: 20,
  slash: 40, chargedSlash: 90, bullet: [35, 45, 75],
  heal: 6, healCharged: 20,
  swordChargeTime: 1.5, bulletStageTimes: [0.5, 1.1],
  speed: 250, dashSpeed: 760, dashTime: 0.2, dashCd: 0.7, jumpV: 900, gravity: 1750, /* higher, floatier jump (~230px peak, was ~146) */
  mashNeed: 50, mashAdd: 10, mashDecay: 5, mashDecayEvery: 0.5,
  reach: 215, chargedReach: 215,         // wider melee ranges
  knock: 520, chargedKnock: 1100,         // knockback speeds
};
const WORLD_END = 7700, BOSS_TRIGGER = 6750, ARENA_CAM = 6560, ARENA_L = 6620, ARENA_R = 7450;
let TRAPS = [1350, 2250, 3150, 3900, 4700, 5350, 6100];   // grave-hand trap x positions: re-rolled for every stage (see rollHazards below)
const ENCOUNTERS = [
  [900, ['pocong', 'pocong']], [1700, ['penanggal', 'pocong']], [2600, ['pocong', 'kunti', 'pocong']],
  [3500, ['penanggal', 'kunti']], [4300, ['pocong', 'penanggal', 'kunti']], [5100, ['kunti', 'pocong', 'penanggal']], [5800, ['pocong', 'penanggal', 'pocong', 'kunti']],
];
const GRAVITY_CAP = 3000;
// ---- stages 2 + 3 (data only; behaviour lives in stages.js) ----
let curStage = 1;
const STAGE_ENC = {
  2: [[900, ['tuyul', 'tuyul']], [1700, ['nenek', 'tuyul']], [2600, ['pocong', 'tuyul', 'nenek']], [3500, ['tuyul', 'tuyul', 'nenek', 'pocong']], [4300, ['nenek', 'nenek', 'tuyul']], [5100, ['pocong', 'tuyul', 'tuyul', 'nenek']], [5800, ['nenek', 'tuyul', 'pocong', 'tuyul']]],
  3: [[900, ['raya']], [1700, ['polong', 'pocong']], [2600, ['raya', 'polong']], [3500, ['kunti', 'raya', 'polong']], [4300, ['polong', 'polong', 'raya']], [5100, ['raya', 'kunti', 'polong']], [5800, ['raya', 'raya', 'polong']]],
};
const ENEMY_HP = { tuyul: 100, nenek: 200, polong: 120, raya: 300 };
const BOSS_HP = [0, 800, 1000, 1200], SOUL_REWARD = [0, 5, 10, 20], KILL_SOULS = [0, 2, 2, 3], BOSS_NAMES = ['', 'POCONG AGUNG', 'HANTU GALAH', 'RED KUNTILANAK'];
const CLEARED = { stage: 0 };   // highest stage whose boss was really beaten (sparring / endless never change this)
const CHAT_MAX = 3, IGNORE_PENALTY = 50, IGNORE_BOOST = 1.6;   // chats per stage; affection lost by ignoring; souls multiplier after ignoring
const A = { chatsUsed: {}, aff: 0, blood: 0, msg: '' }, AFF_MAX = 250, META = { post: false, wtut: false, pe: false };   // pe: playing the post-ending Endless Battle (leaves to the title, never to the apartment)   // wtut: the W/S melee-weapon tutorial has been used   // A = Luna's affection / blood (persists across stages)
const SUMMONERS = { 2: ['nenek'], 3: ['raya', 'polong'] };
// souls per kill: stage 1 = 2; stages 2-3: summoned minion = 2, summoner = 5 (a summoned summoner counts as summoned), anything else = 2 (stage 2) / 3 (stage 3)
function killSouls(e) { const base = e && e.owner ? 2 : e && (SUMMONERS[curStage] || []).includes(e.type) ? 5 : (KILL_SOULS[curStage] || 2); return Math.round(base * (G.soulMult || 1)); }
const killReward = e => { G.kills++; G.upgSouls += killSouls(e); };
// ---- terrain (x = left edge, w = width, h = height above the ground). Max jump height is ~146, so every block is jumpable. ----
const PITS = [{ x: 600, w: 150 }, { x: 1820, w: 170 }, { x: 3545, w: 160 }, { x: 4930, w: 170 }];   // fall in = damage + respawn at the edge
let SPIKES = [{ x: 1600, w: 90 }, { x: 2380, w: 120 }, { x: 3250, w: 100 }, { x: 4500, w: 130 }, { x: 5850, w: 100 }]; // touch = damage + knockback; re-rolled for every stage (see rollHazards below)
const BLOCKS = [{ x: 1050, w: 220, h: 80 }, { x: 2550, w: 240, h: 115 }, { x: 4150, w: 200, h: 90 }, { x: 5550, w: 260, h: 120 }]; // solid high ground: jump on top
const PIT_DMG = 20, SPIKE_DMG = 20;
// ---- random hazards: the spike strips and grave-hand traps are re-rolled for every stage (a new layout each time a stage is started fresh; dying and resuming keeps the same one) ----
// Each hazard is placed inside a RANGE: 4-6 spike strips 70-150 px wide and 4-6 grave-hand traps, kept apart from each other. They never overlap a pit, a raised block, a wave trigger point, the start or the boss arena (the level is crowded, so this is the most that fits).
const HAZ = { seed: 0, stage: 0, lock: false }, SPIKE_RANGE = { n: [4, 6], w: [70, 150], gap: 200 }, TRAP_RANGE = { n: [4, 6], gap: 380 }, HAZ_X = [560, 6300];
function rollHazards(stage) {
  if (!(HAZ.lock && HAZ.stage === stage && HAZ.seed)) { HAZ.seed = 1 + Math.floor(Math.random() * 2147483000); HAZ.stage = stage; }
  const r = srand(HAZ.seed + stage * 7919), ri = (a, b) => a + Math.floor(r() * (b - a + 1));
  const keepOut = [[0, 520], [BOSS_TRIGGER - 300, 99999]];
  for (const t of PITS) keepOut.push([t.x - 60, t.x + t.w + 60]);
  for (const b of BLOCKS) keepOut.push([b.x - 60, b.x + b.w + 60]);
  for (const e of (STAGE_ENC[stage] || ENCOUNTERS)) keepOut.push([e[0] - 90, e[0] + 90]);   // a wave must never start on top of a hazard (or a respawned Luna land in one)
  const free = (x0, x1) => !keepOut.some(k => x0 < k[1] && x1 > k[0]);
  const spikes = [], traps = [], nS = ri(SPIKE_RANGE.n[0], SPIKE_RANGE.n[1]), nT = ri(TRAP_RANGE.n[0], TRAP_RANGE.n[1]);
  for (let tries = 0; spikes.length < nS && tries < 400; tries++) { const w = ri(SPIKE_RANGE.w[0], SPIKE_RANGE.w[1]), x = ri(HAZ_X[0], HAZ_X[1] - w);
    if (free(x, x + w) && !spikes.some(s => x < s.x + s.w + SPIKE_RANGE.gap && x + w > s.x - SPIKE_RANGE.gap)) spikes.push({ x, w }); }
  for (let tries = 0; traps.length < nT && tries < 400; tries++) { const x = ri(HAZ_X[0], HAZ_X[1]);
    if (free(x - 60, x + 60) && !traps.some(q => Math.abs(q - x) < TRAP_RANGE.gap) && !spikes.some(s => x + 60 > s.x - 40 && x - 60 < s.x + s.w + 40)) traps.push(x); }
  SPIKES = spikes.sort((a, b) => a.x - b.x); TRAPS = traps.sort((a, b) => a - b);
}
function floorAt(x) { // height of the surface under x (-9999 = open pit)
  for (const t of PITS) if (x > t.x + 8 && x < t.x + t.w - 8) return -9999;
  let f = 0; for (const b of BLOCKS) if (x >= b.x && x <= b.x + b.w) f = Math.max(f, b.h); return f;
}
function pitFall() {
  const p = G.p, t = PITS.find(t => p.x > t.x - 80 && p.x < t.x + t.w + 80) || PITS[0];
  G.st.dmg += Math.min(PIT_DMG, p.hp); p.hp = Math.max(0, p.hp - PIT_DMG); p.x = t.x - 70; p.y = 0; p.vx = 0; p.vy = 0; p.ground = true; p.dash = 0; p.atk = null; p.inv = 1.5; p.hurtT = 0;
  sfx('pit'); G.shake = 14; G.flash = 0.2; addText(p.x, py() - 190, '-' + PIT_DMG, '#ff4a4a', true); burst(p.x, py() - 60, 16, '#c9d0ff', 300);
  if (p.hp <= 0) { p.dead = true; p.grab = null; state = 'over'; G.over = 0; document.getElementById('btn').textContent = 'RETRY'; }
}

// ---- frame-rate independence: FS = this frame's length in 60 Hz frames; per(n) = how many of an effect that spawns n times per 60 Hz frame to spawn now (stochastic rounding) ----
let FS = 1;
const rc = v => { const c = Math.floor(v); return c + (Math.random() < v - c ? 1 : 0); }, per = n => rc(n * FS), decay = k => Math.pow(k, FS);   // decay(0.88) = the old "x *= 0.88 per frame", at any frame rate
const UPG = ['Scythe', 'Spear', 'Health', 'Damage', 'Skills'], UPG_NODES = 5;
// ---- upgrade tables (index = number of nodes bought) ----
const WPN_COST = [30, 25, 20, 15, 5, 0], WPN_MIN_HP = 30;         // HP spent per scythe / spear attack; lvl 5 = free and no minimum-HP rule
const HP_ADD = [0, 20, 40, 60, 80, 100], DMG_ADD = [0, 5, 10, 15, 20, 30];
const CRIT = [0, 0.10, 0.15, 0.20, 0.20, 0.30], SK_HEAL = [0, 2, 4, 5, 6, 8], ASPD = [0, 0.05, 0.10, 0.12, 0.13, 0.15];
const UPG_COST = [5, 20, 30, 40, 70];                              // soul price per node, same for every row
const SC_DMG = [40, 45, 50], SP_DMG = [80, 95, 115], SP_DUR = [0.8, 0.9, 1.0], SC_CHARGE_DMG = 100, SC_CHARGE_HEAL = 40, SP_THROW_DMG = 130, SP_THROW_COST = 15;
const maxHp = () => CFG.playerHp + HP_ADD[G.upg.Health | 0];
const atkSpeed = () => 1 + ASPD[G.upg.Skills | 0];
const wLevel = w => w === 'scythe' ? G.upg.Scythe | 0 : w === 'spear' ? G.upg.Spear | 0 : 5;
// W / S pick the melee weapon, but each key stays locked until the matching node (Scythe / Spear) has been bought in the upgrade menu
const heldWpn = () => keys['w'] && wLevel('scythe') >= 1 ? 'scythe' : keys['s'] && wLevel('spear') >= 1 ? 'spear' : 'sword';
const upgCost = (name, i) => UPG_COST[Math.min(i, 4)];
let state = 'title'; // title | play | upgrade | win | over
let G;
function newGame() {
  rollHazards(curStage);
  G = { stage: curStage, bg: curStage, spears: [], upg: { Scythe: 0, Spear: 0, Health: 0, Damage: 0, Skills: 0 }, upgSouls: 0, st: { dmg: 0, slash: 0, charged: 0, bullets: 0 }, t: 0, camX: 0, kills: 0, shake: 0, hitstop: 0, flash: 0, over: 0, bossOn: false, camLock: false,
    p: { x: 220, y: 0, vx: 0, vy: 0, face: 1, hp: CFG.playerHp, anim: 'idle', animT: 0, inv: 0, hurtT: 0, atk: null, combo: 0, comboT: 0,
      swordHold: -1, bulletHold: -1, shootT: 0, dash: 0, dashCd: 0, dead: false, grab: null, mash: 0, mashT: 0, ground: true, trail: 0, step: 0, regen: 0, wpn: 'sword', chOK: false },
    enemies: [], bullets: [], eproj: [], fx: [], texts: [], rings: [], slashes: [], cres: [], traps: TRAPS.map(x => ({ x, st: 'idle', t: 0, f: 0 })),
    enc: (STAGE_ENC[curStage] || ENCOUNTERS).map(e => ({ x: e[0], types: e[1], done: false })), boss: null };
}
newGame();

// ---------- Save / continue (localStorage) ----------
const SAVE_KEY = 'lunaInMalaios.save.v1';
let playerName = 'Human';
const CKPT = { stage: 0, cp: -1 };   // latest checkpoint of the stage being played (the last wave-clear "PROGRESS SAVED"); dying resumes from here
function hasSave() { try { return !!localStorage.getItem(SAVE_KEY); } catch (e) { return false; } }
function saveGame() {
  if (META.pe || (typeof RESETTING !== 'undefined' && RESETTING)) return;   // the post-ending Endless Battle never touches the story save; nothing saves while a reset is running
  let cp = -1; while (cp + 1 < G.enc.length && G.enc[cp + 1].cleared) cp++; // last encounter cleared in an unbroken chain
  const data = { upg: G.upg, upgSouls: G.upgSouls, st: G.st, kills: G.kills, name: playerName, stage: curStage, aff: A.aff, blood: A.blood, post: META.post, wt: META.wtut, chats: A.chatsUsed, boost: (typeof IA !== 'undefined' ? IA.boostStage : 0), fed: (typeof IA !== 'undefined' ? IA.fed : 0), cp, bossDone: CLEARED.stage >= curStage, hp: G.p.hp };
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(data)); } catch (e) {}
}
function loadGame() {
  let d; try { d = JSON.parse(localStorage.getItem(SAVE_KEY)); } catch (e) {} if (!d) return false;
  playerName = d.name || 'Human'; curStage = d.stage || 1; A.aff = d.aff | 0; A.blood = d.blood | 0; META.post = !!d.post; META.wtut = !!d.wt; A.chatsUsed = d.chats || {}; if (typeof IA !== 'undefined') IA.fed = d.fed | 0; CLEARED.stage = d.bossDone ? curStage : Math.max(0, curStage - 1); if (typeof IA !== 'undefined') IA.boostStage = d.boost | 0; newGame(); if (typeof IA !== 'undefined' && IA.boostStage === curStage) G.soulMult = IGNORE_BOOST; Object.assign(G.upg, d.upg); Object.assign(G.st, d.st); G.kills = d.kills | 0; G.upgSouls = d.upgSouls | 0;
  G.p.hp = maxHp(); for (let i = 0; i <= d.cp && i < G.enc.length; i++) G.enc[i].done = G.enc[i].cleared = true; CKPT.stage = curStage; CKPT.cp = d.bossDone ? -1 : d.cp;
  if (d.bossDone) { G.bossDone = true; G.bossOn = true; G.camLock = true; G.p.x = ARENA_L + 200; G.p.hp = Math.max(1, Math.min(maxHp(), d.hp || maxHp())); G.camX = ARENA_CAM; return 'upgrade'; }
  if (d.cp >= 0) { G.p.x = G.enc[d.cp].x; G.camX = Math.max(0, G.p.x - 480); }
  return 'play';
}

function spawnEnemy(type, x) {
  G.enemies.push({ type, x, hp: ENEMY_HP[type] || CFG.enemyHp, maxHp: ENEMY_HP[type] || CFG.enemyHp, face: -1, vx: 0, st: 'move', stT: 0, hopT: Math.random(), hit: 0, dead: 0, bob: Math.random() * 6, hy: 0, af: 0 });
}
function spawnBoss() {
  if (curStage === 2) return spawnGalah(); if (curStage === 3) return spawnRKunti();
  G.boss = { type: 'boss', boss: true, x: ARENA_CAM + 760, hp: CFG.bossHp, maxHp: CFG.bossHp, face: -1, vx: 0, st: 'intro', stT: 0, hit: 0, dead: 0, bob: 0, hy: 0, af: 0, nextAtk: 0, did: false, rage: false };
  G.enemies.push(G.boss);
}
function cancelCharge(why) { // charges now survive dashes and hits; only grabs (which clear the holds directly) still drop them
  return; const p = G.p, was = Math.max(p.swordHold, p.bulletHold); p.swordHold = p.bulletHold = -1; if (was < 0.15) return;
  burst(p.x, py() - 100, 14, why === 'hit' ? '#ff4a4a' : '#b0a0d0', 260, 200); ring(p.x, py() - 90, 24, why === 'hit' ? '#ff4a4a' : '#b0a0d0', 0.35);
  if (why === 'hit') addText(p.x, py() - 210, 'INTERRUPTED', '#ff8a8a');
}
function addText(x, y, s, col, big) { G.texts.push({ x, y, s, col, t: 0, big }); }
function burst(x, y, n, col, sp, g) { const c = (typeof IS_MOBILE_RENDER !== 'undefined' && IS_MOBILE_RENDER) ? Math.max(1, Math.ceil(n * 0.5)) : n; for (let i = 0; i < c; i++) { const a = Math.random() * 6.283, v = (0.3 + Math.random()) * (sp || 200);
  G.fx.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 80, t: 0, life: 0.35 + Math.random() * 0.4, col, s: 3 + Math.floor(Math.random() * 4), g: g === undefined ? 700 : g }); } }
function ring(x, y, r, col, life) { G.rings.push({ x, y, r, col, t: 0, life: life || 0.35 }); }
// surfaceY(x): height of the walkable surface under x (a raised block's top, else the ground). Effects use it so they sit on the terrain instead of at ground level.
function surfaceY(x, from) { let f = 0; for (const b of BLOCKS) if (x >= b.x && x <= b.x + b.w && b.h > f && (from === undefined || from >= b.h - 6)) f = b.h; return f; }
function dust(x, n, surf) { const c = (typeof IS_MOBILE_RENDER !== 'undefined' && IS_MOBILE_RENDER) ? Math.max(1, Math.ceil(n * 0.5)) : n; const sy = surf === undefined ? surfaceY(x) : surf; for (let i = 0; i < c; i++) G.fx.push({ x: x + (Math.random() - .5) * 30, y: GROUND_Y - 2 - sy, surf: sy, vx: (Math.random() - .5) * 140, vy: -40 - Math.random() * 60, t: 0, life: 0.4, col: '#6f7f86', s: 4 + Math.floor(Math.random() * 3), g: 50 }); }
const py = () => GROUND_Y - G.p.y; // player feet screen-y

// ---------- Player attacks ----------
const SLASHES = [
  { anim: 's1', dur: 0.7, hit: [0.3 / 0.7, 0.6 / 0.7], arc: 'h' },   // original animation length; the hit window now opens at 0.56x of the old windup
  { anim: 's2', dur: 0.7, hit: [0.3 / 0.7, 0.6 / 0.7], arc: 'u' },
  { anim: 's3', dur: 0.7, hit: [0.3 / 0.7, 0.6 / 0.7], arc: 'd' },
];
const CHARGED = { anim: 'cs', dur: 0.7, hit: [0.28, 0.78], arc: 'c' };
// ---- scythe / spear (hold W / S while pressing J) ----
const SCYTHE = [ // swing up -> down with a small dash, then one horizontal spin that hits all around
  { anim: 'sc1', dur: 0.7, win: [{ k: [0.34, 0.5], front: 215, back: 70 }, { k: [0.52, 0.86], front: 215, back: 215 }] },
  { anim: 'sc1', dur: 0.7, win: [{ k: [0.34, 0.5], front: 215, back: 70 }, { k: [0.52, 0.86], front: 215, back: 215 }] },
  { anim: 'sc1', dur: 0.75, win: [{ k: [0.34, 0.5], front: 215, back: 70 }, { k: [0.52, 0.88], front: 215, back: 215 }] }];
const SCYTHE_C = { anim: 'scc', dur: 1.1, win: [{ k: [0.2, 0.42], front: 215, back: 215 }, { k: [0.55, 0.92], front: 215, back: 215 }] };
const SP_KB = [900, 900, 1900];                                    // the 3rd hit (upward swing) has big knockback
const spearDef = i => [
  { anim: 'sp', dur: SP_DUR[0], win: [{ k: [0.42, 0.62], front: 215, back: 0 }] },      // hit 1: forward thrust
  { anim: 'sp2', dur: SP_DUR[1], win: [{ k: [0.3, 0.8], front: 215, back: 215 }] },     // hit 2: all-round spin
  { anim: 'sp3', dur: SP_DUR[2], win: [{ k: [0.4, 0.66], front: 215, back: 70 }] }][i]; // hit 3: high swing upward
const SPEAR_T = { anim: 'spt', dur: 0.8, win: [] };
function startMelee(charged, wpn) {
  const p = G.p;
  if (wpn === 'sword') return startSlash(charged);
  const lv = wLevel(wpn); charged = charged && lv >= 5;
  if (lv < 5 && p.hp < WPN_MIN_HP) { addText(p.x, py() - 210, 'HP TOO LOW', '#ff8a8a'); return startSlash(false); } // below 30 HP the scythe / spear are locked until fully upgraded
  const i = p.combo % 3, cost = wpn === 'spear' && charged ? SP_THROW_COST : WPN_COST[lv];
  const def = wpn === 'scythe' ? (charged ? SCYTHE_C : SCYTHE[i]) : (charged ? SPEAR_T : spearDef(i));
  G.st.slash++; if (charged) G.st.charged++;
  p.atk = { def, t: 0, charged, wpn, hit: new Set(), fx: false, healed: false, i,
    dmg: wpn === 'scythe' ? (charged ? SC_CHARGE_DMG : SC_DMG[i]) : SP_DMG[i], kb: wpn === 'spear' ? (charged ? 900 : SP_KB[i]) : (charged ? 900 : CFG.knock) };
  if (!charged) p.combo = (p.combo + 1) % 3;
  if (cost > 0) { p.hp = Math.max(1, p.hp - cost); p.regen += cost; addText(p.x + 30, py() - 200, '-' + cost + ' HP', '#c0507a'); }
  p.vx = p.face * (wpn === 'scythe' ? 330 : charged ? 0 : 200);                 // the scythe lunges a little
  sfx(wpn === 'spear' ? 'spearSwing' : 'scytheSwing', { i, ch: charged });
  if (charged) { G.flash = 0.2; ring(p.x, py() - 80, 20, '#8a6aff', 0.4); }
}
function startSlash(charged) {
  const p = G.p, def = charged ? CHARGED : SLASHES[p.combo % 3];
  G.st.slash++; if (charged) G.st.charged++;
  p.atk = { def, t: 0, charged, wpn: 'sword', hit: new Set(), fx: false };
  if (!charged) p.combo = (p.combo + 1) % 3;
  p.vx = p.face * (charged ? 380 : 260);
  if (charged) sfx('charged'); else sfx('slash', p.combo === 0 ? 2 : p.combo - 1);
  if (charged) { G.flash = 0.25; ring(p.x, py() - 80, 20, '#ffd04a', 0.4); }
}
function fireBullet(stage) {
  const p = G.p;
  p.shots = (p.shots || 0) + 1; p.magicCd = 0.15; // 0.15s between shots; after 5 shots a 0.5s cooldown
  if (p.shots >= 5) { p.shots = 0; p.magicCd = 0.5; }
  G.st.bullets += 1;
  const y = py() - 92 + (stage * 2);
  G.bullets.push({ x: p.x + p.face * 70, x0: p.x, fresh: true, y, vx: p.face * (560 + stage * 70), stage, dmg: CFG.bullet[stage], life: 1.6, pierce: stage === 2, hit: new Set(), t: 0 });
  p.shootT = 0.28; p.vx = -p.face * 60; sfx('magic', stage);
  burst(p.x + p.face * 70, y, 8 + stage * 6, '#ff3b5c', 200, 0); ring(p.x + p.face * 60, y, 10 + stage * 8, '#ff6a85', 0.3);
  G.shake = Math.max(G.shake, 2 + stage * 3);
}

function damageEnemy(e, dmg, kb, big, hx) {
  if (e.type === 'ghand') return damageHand(e, dmg, big);
  dmg += DMG_ADD[G.upg.Damage | 0]; const crit = Math.random() < CRIT[G.upg.Skills | 0]; if (crit) { dmg = Math.round(dmg * 2); big = true; }
  e.hp -= dmg; e.hit = 0.18; sfx('hit', big); if (e.hp > 0) grunt(e.boss ? 'boss' : e.type, 'hurt');
  const dir = G.p.x < e.x ? 1 : -1, resist = e.boss ? 0.18 : 1;
  e.vx = dir * kb * resist; if (!e.boss && kb > 0 && e.st !== 'cling') { e.st = 'move'; e.stT = -0.3; } if (e.st === 'cling') e.vx = 0;
  G.shake = Math.max(G.shake, big ? 14 : 5); G.hitstop = big ? 0 : 0.05; /* no freeze on charged hits, shake only */ if (big) G.flash = Math.max(G.flash, 0.3);
  const ey = e.boss ? GROUND_Y - 120 : GROUND_Y - 80 - (e.hy || 0) * 0.5;
  addText(e.x, ey - 70, (crit ? 'CRIT ' : '') + dmg, crit ? '#ff9a2a' : big ? '#ffd04a' : '#fff', big);
  burst(hx !== undefined ? hx : e.x, ey, big ? 26 : 12, '#d01030', big ? 420 : 300); burst(e.x, ey, big ? 10 : 5, '#ffd0d8', 260);
  ring(e.x, ey, big ? 30 : 16, big ? '#ffd04a' : '#fff', 0.25);
  G.slashes.push({ x: e.x, y: ey, a: Math.random() * 3.14, t: 0, big });
  for (let i = 0; i < (big ? 22 : 11); i++) { const a = Math.atan2(-0.3, dir) + (Math.random() - .5) * 1.3, v = 250 + Math.random() * (big ? 650 : 450); // sharp sparks spraying away from the cut
    G.fx.push({ x: e.x, y: ey, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, t: 0, life: 0.2 + Math.random() * 0.25, col: Math.random() < .5 ? '#fff' : (big ? '#ffc23a' : '#ff8aa0'), s: 2 + (Math.random() * 2 | 0), g: 400 }); }
  if (e.hp <= 0 && !e.dead) {
    e.dead = 0.01; grunt(e.boss ? 'boss' : e.type, 'die'); if (e.boss) { G.shake = 30; G.flash = 0.8; burst(e.x, ey, 80, '#fff', 700); burst(e.x, ey, 60, '#d3112c', 600); } else killReward(e);
    burst(e.x, ey, 24, '#c9d0ff', 300, 100);
  }
}
function meleeHeal(a) { // same heal for every melee weapon: 1st enemy hit in a swing = 20, 2nd = 15, 3rd+ = 10, plus the Skills bonus
  const p = G.p, heal = [20, 15, 10][Math.min(a.hit.size, 3) - 1] + SK_HEAL[G.upg.Skills | 0];
  p.hp = Math.min(maxHp(), p.hp + heal); sfx('heal'); addText(p.x - 30, py() - 200, '+' + heal, '#7dffa0'); burst(p.x, py() - 100, 5, '#7dffa0', 120, -200);
}
const hitY = e => e.boss ? GROUND_Y - 120 : GROUND_Y - 80 - (e.hy || 0) * 0.5;
// charged attacks destroy enemy projectiles inside their area (pal = effect colours)
const FLAME_SPK = ['#ffffff', '#ffe08a', '#ff8a2a', '#ff2a3a'];   // glitter palette of the level-2 magic flame
const PAL_BLUE = ['#ffffff', '#9ad0ff', '#b06aff', '#6a8aff'], PAL_FIRE = ['#ffffff', '#7ad0ff', '#3a6aff', '#8a3aff'];   // spear flame is blue
function destroyProj(x0, x1, y0, y1, pal) { for (const b of G.eproj) { if (b.life <= 0) continue; const by = b.ground ? GROUND_Y - 20 : b.y;
    if (b.x < x0 || b.x > x1 || by < y0 || by > y1) continue; b.life = 0; G.shake = Math.max(G.shake, 5); ring(b.x, by, 20, pal[1], 0.3);
    for (let i = 0; i < 14; i++) { const an = Math.random() * 6.283, sp = 200 + Math.random() * 500; G.fx.push({ x: b.x, y: by, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp - 60, t: 0, life: 0.25 + Math.random() * 0.3, col: pal[i % pal.length], s: 2 + (Math.random() * 3 | 0), g: 500, dr: 1.2, bn: 0.3 }); }
    if (typeof sparkle === 'function') for (let i = 0; i < 6; i++) sparkle(b.x, by, true, 0, 0, true); addText(b.x, by - 30, 'DESTROYED', pal[1]); } }
const MELEE_FRONT = 215;   // max reach in front of Luna for every melee hit (sword, scythe, spear; normal and charged)
function meleeLand(e, a) { const p = G.p; a.hit.add(e); damageEnemy(e, a.dmg, a.kb, a.charged || a.wpn === 'spear', p.x + p.face * 60); if (a.wpn === 'spear') spearImpact(e, a); else scytheImpact(e, a); meleeHeal(a); }
// the visible slash / streak is also a hitbox: the weapon's hand->tip line and the swept tip trail (wpts) damage anything they touch
function vfxHitbox(a) {
  const p = G.p, d = a.def, k = a.t / d.dur; if (!d.win || !d.win.length || p.dead) return;
  if (!(d.win.some(q => k >= q.k[0] - 0.1 && k <= q.k[1] + 0.05))) return;
  const w = weaponTip(p, a.wpn), pts = [w.t, w.b, w.h, [(w.t[0] + w.b[0]) / 2, (w.t[1] + w.b[1]) / 2], [(w.t[0] + w.h[0]) / 2, (w.t[1] + w.h[1]) / 2]];
  for (const o of wpts) if (o.kind === a.wpn) pts.push([o.x, o.y]);
  const padX = a.wpn === 'scythe' ? (a.charged ? 70 : 48) : 30, padY = a.wpn === 'scythe' ? (a.charged ? 60 : 40) : 24;
  for (const e of G.enemies) {
    if (e.dead || a.hit.has(e) || (e.type === 'ghand' && e.st !== 'stuck')) continue;
    const ew = e.ew || (e.boss ? 70 : 28), eh = e.boss ? 110 : 62, ey = hitY(e);
    if ((e.x - p.x) * p.face > MELEE_FRONT + ew) continue;   // the VFX hitbox obeys the same front limit
    if (pts.some(q => Math.abs(q[0] - e.x) < ew + padX && Math.abs(q[1] - ey) < eh + padY)) meleeLand(e, a);
  }
}
function spearImpact(e, a) {
  sfx('spearHit', { i: a.i | 0, ch: !!a.charged });
  const p = G.p, f = p.face, ey = hitY(e), kind = a.i | 0, up = kind === 2, spin = kind === 1;
  G.slashes.push({ x: e.x, y: ey, a: 0, t: 0, big: true, spear: true, face: f, kind }); G.shake = Math.max(G.shake, up ? 20 : 14); G.hitstop = Math.max(G.hitstop, 0.07); G.flash = Math.max(G.flash, 0.12);
  ring(e.x, GROUND_Y - 10, 40, '#ffffff', 0.35); dust(e.x, 10);   // heavy: ground shockwave + dust
  for (let i = 0; i < 8; i++) G.fx.push({ x: e.x + (Math.random() - .5) * 50, y: GROUND_Y - 4, vx: (Math.random() - .5) * 700, vy: -250 - Math.random() * 450, t: 0, life: 0.6, col: i % 2 ? '#5a4650' : '#8a7078', s: 4 + (Math.random() * 4 | 0), g: 1600, bn: 0.35 });   // rock chips
  for (let i = 0; i < 12; i++) { const an = spin ? Math.random() * 6.283 : up ? -Math.PI / 2 + (Math.random() - .5) * 1.2 + f * 0.3 : (f > 0 ? 0 : Math.PI) + (Math.random() - .5) * 0.8, sp = 380 + Math.random() * 620;
    G.fx.push({ x: e.x, y: ey, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp - 60, t: 0, life: 0.35 + Math.random() * 0.35, col: ['#ffffff', '#ff3a58', '#ff1a3a'][i % 3], s: 2 + (Math.random() * 3 | 0), g: 1100, dr: 0.9, bn: 0.4 }); }
  ring(e.x, ey, 34, '#ff3a58', 0.28);
  if (up && !e.boss) e.pop = 0.5; // the uppercut pops the enemy into the air
}
function scytheImpact(e, a) {
  sfx('scytheHit', { ch: !!a.charged });
  const p = G.p, f = p.face, ey = hitY(e), n = a.charged ? 14 : 9;
  G.slashes.push({ x: e.x, y: ey, a: 0, t: 0, big: !!a.charged, scythe: true, face: f }); G.shake = Math.max(G.shake, a.charged ? 14 : 7);
  for (let i = 0; i < n; i++) { const an = (f > 0 ? -0.35 : Math.PI + 0.35) + (Math.random() - .5) * 1.7, sp = 220 + Math.random() * 520; // blood sprays forward along the swing, falls, splashes on the floor
    G.fx.push({ x: e.x + (Math.random() - .5) * 20, y: ey + (Math.random() - .5) * 30, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp - 120, t: 0, life: 0.6 + Math.random() * 0.5, col: (a.charged ? ['#6a8aff', '#8a3aff', '#3a2a9a'] : ['#ff3a52', '#c0102c', '#8a2ab0'])[i % 3], s: 3 + (Math.random() * 4 | 0), g: 1200, bn: 0.25, splat: !a.charged }); }
  for (let i = 0; i < 10; i++) { const an = Math.random() * 6.283, sp = 300 + Math.random() * 700; G.fx.push({ x: e.x, y: ey, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp - 80, t: 0, life: 0.2 + Math.random() * 0.3, col: i % 3 === 0 ? '#ffffff' : a.charged ? (i % 2 ? '#9ad0ff' : '#b06aff') : (i % 2 ? '#ff2a48' : '#c04aff'), s: 2 + (Math.random() * 2 | 0), g: 700, dr: 1.2, bn: 0.3 }); }
  ring(e.x, ey, a.charged ? 46 : 30, a.charged ? '#8a8aff' : '#ff3a58', 0.3);
  for (let i = 0; i < (a.charged ? 22 : 14); i++) sparkle(e.x + (Math.random() - .5) * 40, ey + (Math.random() - .5) * 50, !!a.charged, f * 140, -60, true);   // sparkling burst where the scythe lands
}
function hurtPlayer(dmg, fromX, noKB) {
  const p = G.p; if (state !== 'play' || p.inv > 0 || p.dead || p.dash > 0) return false;
  sfx('hurt'); cancelCharge('hit'); G.st.dmg += Math.min(dmg, p.hp); p.hp = Math.max(0, p.hp - dmg); p.inv = noKB ? 0.3 : 1.0; p.atk = null;
  if (!noKB) { p.hurtT = 0.32; p.vx = (p.x < fromX ? -1 : 1) * 380; p.vy = 280; }
  G.shake = 14; G.flash = 0.15; addText(p.x, py() - 190, '-' + dmg, '#ff4a4a', true);
  burst(p.x, py() - 90, 18, '#ff2040', 320);
  if (p.hp <= 0) { p.dead = true; p.grab = null; state = 'over'; G.over = 0; sfx('lose'); document.getElementById('btn').textContent = 'RETRY'; }
  return true;
}

// ---------- Traps ----------
function updateTraps(dt) {
  const p = G.p;
  for (const tr of G.traps) {
    tr.t += dt;
    if (tr.st === 'idle') {
      if (Math.abs(p.x - tr.x) < 110 && p.y < 60 && !p.dead) { tr.st = 'rise'; tr.t = 0; sfx('rise'); burst(tr.x, GROUND_Y, 18, '#3a2e22', 260); G.shake = 8; dust(tr.x, 8); }
    } else if (tr.st === 'rise') {
      tr.f = Math.max(0, Math.min(5, Math.floor(tr.t / 0.09)));
      if (tr.t > 0.5) {
        if (Math.abs(p.x - tr.x) < 140 && p.y < 120 && !p.dead && p.dash <= 0 && p.inv <= 0 && !p.grab) { // GRAB
          tr.st = 'hold'; tr.t = 0; p.grab = tr; p.queuedSlash = null; p.mash = 0; p.mashT = 0; p.atk = null; p.swordHold = p.bulletHold = -1; p.vx = 0; p.dash = 0;
          p.x = tr.x; hurtPlayer(CFG.trapDmg, tr.x, true); p.inv = 0; p.hp = Math.max(p.hp, 0);
        } else { tr.st = 'sink'; tr.t = 0; }
      }
    } else if (tr.st === 'sink') { tr.f = Math.max(0, 5 - Math.floor(tr.t / 0.07)); if (tr.t > 0.45) { tr.st = 'gone'; } }
    else if (tr.st === 'hold') { tr.f = Math.floor(tr.t * 8) % 4; }
  }
}
function updateGrab(dt) {
  const p = G.p; if (!p.grab) return;
  p.vx = 0; p.vy = 0; p.y = 0; p.mashT += dt;
  if (pressed['j']) { p.mash += CFG.mashAdd; burst(p.x, py() - 70, 4, '#fff', 180); G.shake = Math.max(G.shake, 3); ring(p.x, py() - 80, 10, '#ffd04a', 0.2); }
  while (p.mashT >= CFG.mashDecayEvery) { p.mashT -= CFG.mashDecayEvery; p.mash = Math.max(0, p.mash - CFG.mashDecay); }
  if (p.mash >= CFG.mashNeed) { // break free
    const tr = p.grab; p.grab = null; tr.st = 'sink'; tr.t = 0; p.inv = 0.8; p.vy = 520; p.vx = -p.face * 200; p.ground = false;
    burst(p.x, py() - 60, 30, '#fff', 480); burst(p.x, GROUND_Y, 20, '#3a2e22', 300); ring(p.x, py() - 60, 30, '#fff', 0.4); G.shake = 12; G.hitstop = 0.06;
    sfx('free'); addText(p.x, py() - 190, 'FREE!', '#7dffa0', true);
  }
}

// ---------- Update ----------
function update(dt) {
  const p = G.p; FS = Math.min(dt, 0.05) * 60;
  if (G.hitstop > 0) { G.hitstop -= dt; return; }
  G.t += dt; G.shake *= decay(0.88); G.flash = Math.max(0, G.flash - dt);
  if (p.slowT > 0) { p.slowT -= dt; if (per(0.4)) G.fx.push({ x: p.x + (Math.random() - .5) * 30, y: py() - 20 - Math.random() * 40, vx: 0, vy: 30, t: 0, life: 0.4, col: '#a00018', s: 4, g: 600 }); }
  if (p.regen > 0 && !p.dead) { const r = Math.min(p.regen, 8 * dt); p.regen -= r; p.hp = Math.min(maxHp(), p.hp + r); } // spent weapon HP flows back at a fixed rate and never stacks
  p.inv -= dt; p.hurtT -= dt; p.shootT -= dt; p.dashCd -= dt; p.comboT -= dt; p.magicCd = (p.magicCd || 0) - dt;
  if (p.comboT <= 0 && !p.atk) p.combo = 0;
  // new inputs, functions to be defined later (keys['w'] = held, pressed['w'] = just pressed)
  if (pressed['w']) { /* W: not assigned yet */ }
  if (pressed['s']) { /* S: not assigned yet */ }

  if (!p.dead) {
    if (p.grab) updateGrab(dt);
    else {
      const dir = (keys['d'] ? 1 : 0) - (keys['a'] ? 1 : 0);
      const busy = p.atk || p.hurtT > 0;
      if (pressed['u'] && p.dashCd <= 0 && p.hurtT <= 0) {
        cancelCharge('dash'); p.queuedSlash = null; p.dash = CFG.dashTime; p.dashCd = CFG.dashCd; p.atk = null;
        if (dir) p.face = dir; p.inv = Math.max(p.inv, CFG.dashTime + 0.1); p.vy = Math.max(p.vy, 0) * 0; ring(p.x, py() - 70, 20, '#b0a0d0', 0.3);
        dust(p.x, 6, p.ground ? p.y : surfaceY(p.x, p.y)); sfx('dash');
      }
      if (p.dash > 0) { p.dash -= dt; p.vx = p.face * CFG.dashSpeed; p.trail -= dt;
        if (p.trail <= 0) { p.trail = 0.025; G.fx.push({ x: p.x, y: py(), img: true, anim: 'dash', face: p.face, t: 0, life: 0.28 }); } }
      else {
        if (!busy) { p.vx = dir * CFG.speed * (p.slowT > 0 ? 0.45 : 1); /* no slow-down while charging; blood slows */ if (dir) p.face = dir; }
        else if (p.atk && !p.ground && p.hurtT <= 0 && dir) { p.vx = dir * CFG.speed * (p.slowT > 0 ? 0.45 : 1); p.face = dir; } // steer freely in the air while attacking
        else { p.vx *= decay(0.88); if (dir && p.atk) p.face = dir; }
        if (pressed[' '] && p.ground && p.hurtT <= 0) { p.vy = CFG.jumpV; p.ground = false; sfx('jump'); dust(p.x, 6, p.y); ring(p.x, GROUND_Y - p.y, 14, '#8aa', 0.25); }
      }
      // sword and magic charge independently and at the same time; starting one never waits on or cancels the other,
      // and neither is blocked by attacking, hurt or dashing. Releasing fires immediately.
      if (pressed['j'] && p.swordHold < 0 && !p.grab && !(p.clingers && p.clingers.length)) { p.swordHold = 0; p.wpn = heldWpn(); if (p.wpn !== 'sword' && !META.wtut) { META.wtut = true; saveGame(); } p.chOK = p.wpn === 'sword' || wLevel(p.wpn) >= 5; }
      if (pressed['i'] && p.bulletHold < 0) p.bulletHold = 0; // can start charging during the cooldown
      if (p.swordHold >= 0) { if (keys['j']) { p.swordHold += dt; if (p.swordHold > 0 && p.chOK) swordChargeFx(p); if (p.chOK && p.swordHold > 0 && p.swordHold - dt <= 0) sfx('chargeUp'); } // charge starts the instant the key goes down
        else { const ch = p.chOK && p.swordHold >= CFG.swordChargeTime, w = p.wpn; p.swordHold = -1; if (p.atk) p.queuedSlash = { ch, w }; else startMelee(ch, w); } }
      if (!p.atk && p.queuedSlash) { const q = p.queuedSlash; p.queuedSlash = null; startMelee(q.ch, q.w); } // buffered slash starts only after the previous animation ends
      if (p.bulletHold >= 0) { if (keys['i']) { p.bulletHold += dt; if (p.bulletHold > 0) magicChargeFx(p); }
        else if ((p.magicCd || 0) <= 0) { const h = p.bulletHold, st = h >= CFG.bulletStageTimes[1] ? 2 : h >= CFG.bulletStageTimes[0] ? 1 : 0; p.bulletHold = -1; fireBullet(st); } }
      // slash resolve
      if (p.atk) {
        const a = p.atk, d = a.def; a.t += dt * atkSpeed(); const k = a.t / d.dur;
        if (k >= (d.hit ? d.hit[0] : 0.3) - 0.12 && !a.fx) { a.fx = true; if (a.charged) { G.shake = 8; } }
        const wins = a.wpn !== 'sword' ? d.win : (!a.charged ? [{ k: d.hit, front: CFG.reach, back: 40 }] : [{ k: d.hit, front: CFG.chargedReach, back: 40 }]); // charged sword = 2 hitboxes: the slash itself (90) and the crescent wave (60)
        for (const w of wins) if (k >= w.k[0] && k <= w.k[1]) {
          const fr = Math.min(w.front, MELEE_FRONT), bk = Math.min(w.back, MELEE_FRONT), x0 = p.x - (p.face > 0 ? bk : fr), x1 = p.x + (p.face > 0 ? fr : bk);
          if (a.charged) destroyProj(x0, x1, py() - 240, py() + 50, a.wpn === 'scythe' ? PAL_BLUE : PAL_FIRE);
          for (const e of G.enemies) {
            const ew = e.ew || (e.boss ? 70 : 28), eh = e.boss ? 0 : (e.hy || 0);
            if (e.dead || a.hit.has(e) || e.x + ew < x0 || e.x - ew > x1 || p.y > 260 + eh || (e.type === 'ghand' && e.st !== 'stuck')) continue;
            if (a.wpn === 'sword') { a.hit.add(e); damageEnemy(e, a.charged ? CFG.chargedSlash : CFG.slash, a.charged ? CFG.chargedKnock : CFG.knock, !!a.charged, p.x + p.face * 60); meleeHeal(a); }
            else meleeLand(e, a); // identical heal for every melee hit: sword, scythe, spear, charged or not
          }
        }
        if (a.wpn === 'spear' && a.charged && k >= 0.3 && k <= 0.9) destroyProj(p.x - (p.face > 0 ? 40 : MELEE_FRONT), p.x + (p.face > 0 ? MELEE_FRONT : 40), py() - 240, py() + 50, PAL_FIRE);
        if (a.wpn !== 'sword' && !a.charged || a.wpn === 'scythe') vfxHitbox(a); // anything the VFX touches is hit too
        if (a.wpn === 'spear' && a.charged && !a.thrown && k >= 0.5) { a.thrown = true; G.shake = 6; sfx('magic', 2); G.spears.push({ x: p.x + p.face * 70, y: py() - 92, vx: p.face * 1000, d: p.face, life: 1.3, hit: new Set(), t: 0 }); }
        if (a.wpn === 'sword' && a.charged && !a.cres && a.t >= 0.35) { a.cres = true; G.shake = 6; G.cres.push({ x: p.x + p.face * 60, y: py() - 90, vx: p.face * 700, d: p.face, life: 2.5, hit: new Set() }); } // crescent launches 0.35s into the charged animation
        if (k >= 1) { p.atk = null; p.comboT = 0.5; }
      }
    }
    // physics
    if (!p.grab) {
      const px0 = p.x; p.x += p.vx * dt;
      for (const b of BLOCKS) if (p.y < b.h - 8 && p.x + 18 > b.x && p.x - 18 < b.x + b.w) { // solid sides: can't walk through high ground
        p.x = px0 <= b.x + b.w / 2 ? b.x - 18 : b.x + b.w + 18; p.vx = 0; }
      const fl = floorAt(p.x); p.floor = fl;
      if (p.ground && p.y > fl + 0.5) p.ground = false; // walked off an edge
      if (!p.ground || p.vy > 0) { p.y += p.vy * dt; p.vy = Math.max(-GRAVITY_CAP, p.vy - CFG.gravity * dt);
        if (p.y <= fl && p.vy <= 0) { if (!p.ground && p.vy < -300) { sfx('land'); dust(p.x, 7, fl); ring(p.x, GROUND_Y - fl, 16, '#8aa', 0.25); } p.y = fl; p.vy = 0; p.ground = true; } else p.ground = false; }
      if (p.y < -150) pitFall();
      if (!p.dead) for (const s of SPIKES) if (p.y < 38 && p.x + 10 > s.x && p.x - 10 < s.x + s.w) { if (hurtPlayer(SPIKE_DMG, s.x + s.w / 2)) burst(p.x, py() - 20, 14, '#c9d0ff', 280); break; }
    }
    const lo = G.bossOn ? ARENA_L : 40, hi = G.bossOn ? ARENA_R : WORLD_END; p.x = Math.max(lo, Math.min(hi, p.x));
    if (p.ground && Math.abs(p.vx) > 40 && !p.atk) { p.step -= dt; if (p.step <= 0) { p.step = 0.14; dust(p.x - p.face * 20, 1, p.y); } }
  }

  // anim select
  let an = 'idle';
  if (p.dead) an = 'dead'; else if (p.grab) an = 'grab'; else if (p.hurtT > 0) an = 'hurt'; else if (p.dash > 0) an = 'dash';
  else if (p.atk) an = p.atk.def.anim; else if (p.shootT > 0) an = 'shoot';
  else if (p.swordHold >= 0 && p.chOK) an = 'charge'; else if (p.bulletHold >= 0) an = 'mcharge';
  else if (!p.ground) an = p.vy > 0 ? 'jump' : 'fall';
  else if (Math.abs(p.vx) > 25) an = 'run';
  if (an !== p.anim) { p.anim = an; p.animT = 0; } p.animT += dt;

  // encounters / boss trigger
  if (!G.bossOn && !G.endless && !G.spar) {   // endless / sparring have no boss: walking right must not summon one
    for (const e of G.enc) if (!e.done && p.x > e.x) { e.done = true; e.types.forEach((t, i) => spawnEnemy(t, p.x + 620 + i * 150)); }
    if (p.x > BOSS_TRIGGER) { G.bossOn = true; G.camLock = true; if (curStage === 3) { G.rush = { phase: 'waves', t: 0, wave: 0, sp: 0 }; addText(p.x, py() - 230, 'FINAL STAND: SURVIVE ' + RUSH_TIME + 's', '#ff6a85', true); } else spawnBoss(); G.bossName = 0; sfx('thunder'); grunt('boss', 'atk'); G.shake = 18; G.flash = 0.4; }
  }
  updateTraps(dt); updateCling(dt); updateModes(dt);
  updateBullets(dt); updateEnemies(dt);
  if (state === 'play' && !G.bossOn && !G.endless && !G.spar && G.enc.some(e => e.done && !e.cleared) && !G.enemies.some(e => !e.dead)) { // wave cleared -> checkpoint
    for (const e of G.enc) if (e.done) e.cleared = true; let cp = -1; while (cp + 1 < G.enc.length && G.enc[cp + 1].cleared) cp++; CKPT.stage = curStage; CKPT.cp = cp; saveGame(); addText(G.p.x, py() - 230, 'PROGRESS SAVED', '#ffe58a');
  }
  if (G.boss && G.boss.dead > 1.8 && state === 'play' && !G.rush) bossVictory(false);   // (stage 3 uses the boss rush instead, which ends in bossVictory(true))
  // fx
  for (const f of G.fx) { f.t += dt; if (f.sp) { const k = f.t / f.life, a = f.a0 + f.w * f.t, rr = f.r0 * (1 - k); f.x = G.p.x + Math.cos(a) * rr; f.y = py() - 90 + Math.sin(a) * rr * 0.8; } else if (!f.img) { if (f.dr) { const m = Math.exp(-f.dr * dt); f.vx *= m; f.vy *= m; } f.x += f.vx * dt; f.y += f.vy * dt; f.vy += (f.g === undefined ? 700 : f.g) * dt;
      const fl4 = f.bn ? GROUND_Y + 4 - surfaceY(f.x, GROUND_Y - f.y + Math.max(0, f.vy) * dt + 2) : 0;   /* the surface this particle is above (a block's top, else the ground); looks one step back so a fast-falling particle can't tunnel through the top */
      if (f.bn && f.y > fl4 && f.vy > 0) { if (f.splat) { addSplat(f.x, f.col, f.s, fl4 + 6); f.splat = false; } f.y = fl4; f.vy *= -f.bn; f.vx *= 0.75; if (Math.abs(f.vy) < 40) f.life = Math.min(f.life, f.t + 0.08); } } }
  G.fx = G.fx.filter(f => f.t < f.life);
  const maxFx = (typeof IS_MOBILE_RENDER !== 'undefined' && IS_MOBILE_RENDER) ? 90 : 300;
  if (G.fx.length > maxFx) G.fx.splice(0, G.fx.length - maxFx);
  for (const r of G.rings) r.t += dt; G.rings = G.rings.filter(r => r.t < r.life);
  if (G.splats) { for (const q of G.splats) q.t += dt; G.splats = G.splats.filter(q => q.t < 5); const maxSplats = (typeof IS_MOBILE_RENDER !== 'undefined' && IS_MOBILE_RENDER) ? 30 : 100; if (G.splats.length > maxSplats) G.splats.splice(0, G.splats.length - maxSplats); }
  for (const s of G.slashes) s.t += dt; G.slashes = G.slashes.filter(s => s.t < 0.3);
  for (const t of G.texts) t.t += dt; G.texts = G.texts.filter(t => t.t < 0.95);

  // camera
  let target = p.x - 480 + p.face * 80; if (G.camLock) target = ARENA_CAM;
  G.camX += (target - G.camX) * Math.min(1, dt * (G.camLock ? 3 : 7)); G.camX = Math.max(0, Math.min(WORLD_END - 960, G.camX));
}
function swordChargeFx(p) { // spiral arms of blue particles winding in toward the player; more arms and brighter as the charge fills
  const f = Math.min(1, p.swordHold / CFG.swordChargeTime), arms = f >= 1 ? 4 : 2 + (f > 0.5 ? 1 : 0), base = G.t * 9;
  for (let i = 0; i < arms; i++) if (per(0.6 + f * 0.4))
    G.fx.push({ sp: true, a0: base + i * 6.283 / arms, w: 9, r0: 120 - f * 20, x: p.x, y: py() - 90, t: 0, life: 0.5, col: f >= 1 ? '#d8f0ff' : (Math.random() < .5 ? '#3a8dff' : '#7cc0ff'), s: 3 + Math.round(f * 3), g: 0 });
}
function magicChargeFx(p) { // particles grow and shift red -> purple -> blue with each charge level
  const h = p.bulletHold, st = h >= CFG.bulletStageTimes[1] ? 2 : h >= CFG.bulletStageTimes[0] ? 1 : 0;
  if (per(0.5 + st * 0.2)) { const a = Math.random() * 6.283, r = 70 + Math.random() * 30;
    G.fx.push({ x: p.x + Math.cos(a) * r, y: py() - 90 + Math.sin(a) * r, vx: -Math.cos(a) * 160, vy: -Math.sin(a) * 160, t: 0, life: 0.45, col: ['#ff3b5c', '#ff7a2a', '#3a8dff'][st], s: [4, 8, 13][st], g: 0 }); }
}

// ---- bullet hit boxes: each one matches what is drawn. Measured from the rendered effects (render.js), from the bullet's centre:
//   level 1 orb: 25 px ahead, 25 px up / down      level 2 flame: 41 px ahead, 27 px up / down      level 3 fireball: 88 px ahead and behind, 85 px up / down
// (the long tail behind the orb / flame is only decoration, it never damages). An enemy is hit when that box overlaps the enemy's body box (the same width and
// height melee uses), so a bullet passes under a floating ghost and over a low one instead of hitting anything in its column. ----
const BULLET_BOX = [{ ahead: 25, back: 18, h: 25 }, { ahead: 41, back: 22, h: 27 }, { ahead: 88, back: 60, h: 85 }];
function bulletTouches(b, e) {
  const bx = BULLET_BOX[b.stage] || BULLET_BOX[0], d = Math.sign(b.vx) || 1, ew = e.ew || (e.boss ? 70 : 28), eh = e.boss ? 110 : 62, ey = hitY(e);
  // the box is swept over everything the bullet covered since last frame (b.px) -> a fast bullet can't skip an enemy at a low frame rate, and on its first frame it
  // covers the stretch from Luna's hand (b.x0) to the muzzle, so something standing right on her still gets hit
  const a = Math.min(b.px === undefined ? b.x : b.px, b.x), c = Math.max(b.px === undefined ? b.x : b.px, b.x);
  const x0 = a - (d > 0 ? bx.back : bx.ahead), x1 = c + (d > 0 ? bx.ahead : bx.back), fromX = b.x0 === undefined ? x0 : Math.min(b.x0, x0), toX = b.x0 === undefined ? x1 : Math.max(b.x0, x1);
  const lo = b.fresh ? Math.min(fromX, x0) : x0, hi = b.fresh ? Math.max(toX, x1) : x1;
  return hi > e.x - ew && lo < e.x + ew && b.y + bx.h > ey - eh && b.y - bx.h < ey + eh;
}
function updateBullets(dt) {
  for (const sp of G.spears) { sp.x += sp.vx * dt; sp.life -= dt; sp.t += dt;
    if (per(0.8)) G.fx.push({ x: sp.x - sp.d * (20 + Math.random() * 50), y: sp.y + (Math.random() - .5) * 16, vx: 0, vy: 0, t: 0, life: 0.25, col: Math.random() < .5 ? '#ffe9a0' : '#ffb03a', s: 3 + (Math.random() * 3 | 0), g: 0 });
    destroyProj(sp.x - 70, sp.x + 90, sp.y - 100, sp.y + 100, PAL_FIRE);
    for (let n = per(4), k = 0, i0 = Math.random() * 4 | 0; k < n; k++) { const i = (i0 + k) % 4, bx = 20 + Math.random() * 180, ph = (i % 2) * Math.PI, y = Math.sin((80 - -bx) * 0.075 - sp.t * 26 + ph) * (12 + 34 * (bx + 0) / 280); G.fx.push({ x: sp.x - sp.d * bx, y: sp.y + y, vx: -sp.d * (30 + Math.random() * 90), vy: (Math.random() - .5) * 60, t: 0, life: 0.4 + Math.random() * 0.4, col: ['#b06aff', '#8a3aff', '#d09aff', '#5a1aa0'][i], s: 2 + (Math.random() * 3 | 0), g: 0, dr: 1.2 }); }   // purple particles trail behind the red gale
    for (let n = per(3); n-- > 0;) G.fx.push({ x: sp.x - sp.d * (10 + Math.random() * 90), y: sp.y + (Math.random() - .5) * 40, vx: -sp.d * 80 + (Math.random() - .5) * 120, vy: -80 - Math.random() * 200, t: 0, life: 0.35 + Math.random() * 0.35, col: PAL_FIRE[Math.random() * 4 | 0], s: 3 + (Math.random() * 5 | 0), g: -350, dr: 1.5 });   // flames rise off the spear
    for (const e of G.enemies) if (!e.dead && !sp.hit.has(e) && Math.abs(e.x - sp.x) < (e.boss ? 80 : 44)) { sp.hit.add(e); damageEnemy(e, SP_THROW_DMG, 700, true, sp.x); sfx('spearHit', { i: 2, ch: true }); } } // pierces everything
  G.spears = G.spears.filter(sp => sp.life > 0);
  for (const b of G.bullets) {
    b.px = b.x; b.x += b.vx * dt; b.life -= dt; b.t += dt;
    if (b.vy) b.y += b.vy * dt;
    if (b.stage === 1) { // red flame: embers rise off the tail, plus glittering sparkles that twinkle and fall away
      const sg = -Math.sign(b.vx);
      for (let n = per(2); n-- > 0;) G.fx.push({ x: b.x + sg * (8 + Math.random() * 46), y: b.y + (Math.random() - .5) * 18, vx: sg * (30 + Math.random() * 60), vy: -30 - Math.random() * 70, t: 0, life: 0.3 + Math.random() * 0.35, col: ['#ff2a3a', '#ff6a1e', '#ffb02e', '#ffe08a'][Math.random() * 4 | 0], s: 3 + (Math.random() * 4 | 0), g: -240, dr: 1.2 });
      if (per(0.85)) sparkle(b.x + sg * Math.random() * 50, b.y + (Math.random() - .5) * 26, false, -b.vx * 0.12, (Math.random() - .5) * 60, false, FLAME_SPK);
    }
    if (b.stage === 2) { // fireball: flies straight and homes toward the nearest enemy; the twist is purely a rendered effect
      let tg = null, best = 1e9;
      for (const e of G.enemies) { const dx = (e.x - b.x) * Math.sign(b.vx); if (!e.dead && !b.hit.has(e) && dx > -20 && dx < best) { best = dx; tg = e; } }
      if (tg) { const want = Math.sign(tg.x - b.x) * Math.abs(b.vx); b.vx += (want - b.vx) * Math.min(1, 4 * dt); }
      for (let n = per(3); n-- > 0;) G.fx.push({ x: b.x - Math.sign(b.vx) * (8 + Math.random() * 18), y: b.y + (Math.random() - .5) * 28, vx: (Math.random() - .5) * 40, vy: -20 - Math.random() * 50, t: 0, life: 0.3 + Math.random() * 0.3, col: ['#ff2a3a', '#c01040', '#9a3cff', '#6a1fd0', '#ff5a30'][Math.floor(Math.random() * 5)], s: 4 + Math.floor(Math.random() * 6), g: 0 });
    }
    if (b.stage === 0 && per(0.9)) G.fx.push({ x: b.x - Math.sign(b.vx) * 14, y: b.y + (Math.random() - .5) * (10 + b.stage * 10), vx: 0, vy: 0, t: 0, life: 0.25, col: b.stage === 2 ? '#fff0a0' : '#ff4a6a', s: 4 + b.stage * 2, g: 0 });
    for (const e of G.enemies) if (!e.dead && !b.hit.has(e) && bulletTouches(b, e)) {
      b.hit.add(e); damageEnemy(e, b.dmg, 200, b.stage > 0, b.x); if (!b.pierce) b.life = 0;
      if (b.stage === 1) { const ey = b.y, sd = Math.sign(b.vx); burst(b.x, ey, 16, '#ff3a1a', 380, -120); burst(b.x, ey, 10, '#ffb02e', 300, -120); burst(b.x, ey, 6, '#ffe9a0', 220, 0); G.rings.push({ x: b.x, y: ey, r: 12, col: '#ff5a2a', t: 0, life: 0.3 });
        for (let i = 0; i < 10; i++) sparkle(b.x, ey, false, sd * (40 + Math.random() * 140), -80 - Math.random() * 140, true, FLAME_SPK); } // fire burst + a shower of glitter on impact
    }
  }
  for (const b of G.bullets) b.fresh = false;
  G.bullets = G.bullets.filter(b => b.life > 0);
  for (const c of G.cres) { c.x += c.vx * dt; c.life -= dt;
    if (per(0.8)) G.fx.push({ x: c.x - c.d * (10 + Math.random() * 30), y: c.y + (Math.random() - .5) * 90, vx: 0, vy: 0, t: 0, life: 0.3, col: Math.random() < .5 ? '#9fd0ff' : '#3a8dff', s: 4 + (Math.random() * 4 | 0), g: 0 });
    destroyProj(c.x - 60, c.x + 60, c.y - 110, c.y + 110, PAL_BLUE);
    for (const e of G.enemies) if (!e.dead && !c.hit.has(e) && Math.abs(e.x - c.x) < (e.boss ? 70 : 34) + 30) { c.hit.add(e); damageEnemy(e, 60, 300, true, c.x); } } // pierces everything, 60 damage each
  G.cres = G.cres.filter(c => c.life > 0);
  const p = G.p;
  for (const b of G.eproj) { b.x += b.vx * dt; b.life -= dt; b.t += dt; if (b.vy) b.y += b.vy * dt;
    if (b.blood) { if (Math.abs(p.x - b.x) < 36 && Math.abs((py() - 90) - b.y) < 70 && hurtPlayer(10, b.x, true)) { b.life = 0; p.slowT = 2.5; addText(p.x, py() - 230, 'SLOWED', '#c01030'); burst(b.x, b.y, 14, '#8a0010', 260); }
      else if (b.y > GROUND_Y) b.life = 0; }
    else if (b.ground) { if (Math.abs(p.x - b.x) < 40 && p.y < 60) { if (hurtPlayer(b.dmg || CFG.enemyDmg, b.x)) b.life = 0; } }
    else if (Math.abs(p.x - b.x) < 40 && Math.abs((py() - 90) - b.y) < 70) { if (hurtPlayer(b.dmg || CFG.enemyDmg, b.x)) b.life = 0; }
    if (per(0.7)) G.fx.push({ x: b.x, y: b.ground ? GROUND_Y - Math.random() * 40 : b.y, vx: 0, vy: -30, t: 0, life: 0.3, col: '#d3112c', s: 5, g: 0 }); }
  G.eproj = G.eproj.filter(b => b.life > 0);
}

function updateEnemies(dt) {
  const p = G.p; if (G.boss && G.boss.galah) updateGalah(dt);
  for (const e of G.enemies) {
    if (e.type === 'ghand') { if (e.dead) e.dead += dt; continue; } // hands are timed by updateGalah only (they were being ticked twice per frame)
    e.bob += dt; e.hit -= dt; e.stT += dt; if (e.pop > 0) e.pop -= dt;
    if (e.dead) { e.dead += dt; continue; }
    if (e.type === 'ghand' || e.galah) continue;
    const dx = p.x - e.x, ad = Math.abs(dx);
    if (e.hit > 0) { e.x += e.vx * dt; e.vx *= decay(0.88); if (e.boss) { /* superarmor: carry on */ } else continue; }
    if (e.boss) { bossAI(e, dt, dx, ad); continue; }
    if (e.st !== 'strike' && e.st !== 'wind') e.face = dx > 0 ? 1 : -1;
    if (updateNewEnemy(e, dt, dx, ad)) { /* tuyul / nenek / polong / raya */ }
    else if (e.type === 'pocong') {
      if (e.st === 'move') { e.hopT += dt; const ph = (e.hopT % 0.8) / 0.8; e.af = Math.floor(ph * 6) % 6; e.hy = [0, 10, 26, 10, 0, 0][e.af];
        if (ph < 0.65 && ad > 80) e.x += e.face * 210 * dt; if (ad < 160 && e.stT > 0.6) { e.st = 'wind'; e.stT = 0; sfx('windup'); grunt('pocong', 'atk'); } if (e.af === 2 && !e.hopped) { e.hopped = true; sfx('pocongHop'); } else if (e.af !== 2) e.hopped = false; }
      else if (e.st === 'wind') { e.hy = 0; e.af = 0; if (e.stT > 0.5) { e.st = 'strike'; e.stT = 0; sfx('pocongStrike'); } }
      else if (e.st === 'strike') { e.x += e.face * 420 * dt; e.af = Math.min(3, Math.floor(e.stT / 0.07)); if (e.stT < 0.22 && ad < 75 && p.y < 120) hurtPlayer(CFG.enemyDmg, e.x); if (e.stT > 0.3) { e.st = 'move'; e.stT = -0.5; } }
    } else if (e.type === 'penanggal') { // floating head: keeps its distance and spits slowing blood
      e.hy = 100 + Math.sin(e.bob * 2.5) * 16; e.af = Math.floor(e.bob * 6) % 6;
      if (e.st === 'move') { if (ad > 520) e.x += e.face * 120 * dt; else if (ad < 300) e.x -= e.face * 100 * dt; if (ad < 760 && e.stT > 1.2) { e.st = 'wind'; e.stT = 0; grunt('penanggal', 'atk'); } else if (e.stT > 0 && Math.random() < dt * 0.25) grunt('penanggal', 'idle'); }
      else if (e.st === 'wind') { e.af = 0; if (e.stT > 0.6) { e.st = 'strike'; e.stT = 0;
        const sx = e.x + e.face * 40, sy = GROUND_Y - 80 - e.hy * 0.9, tx = p.x, ty = py() - 90, L = Math.hypot(tx - sx, ty - sy) || 1;
        sfx('spit'); G.eproj.push({ x: sx, y: sy, vx: (tx - sx) / L * 460, vy: (ty - sy) / L * 460, life: 2, t: 0, blood: true }); burst(sx, sy, 10, '#8a0010', 220); } }
      else if (e.st === 'strike') { e.af = Math.min(3, Math.floor(e.stT / 0.07)); if (e.stT > 0.3) { e.st = 'move'; e.stT = -0.8; } }
    } else {
      e.hy = 55 + Math.sin(e.bob * 3) * 14; e.af = Math.floor(e.bob * 6) % 6;
      if (e.st === 'move') { if (ad > 200) e.x += e.face * 130 * dt; if (ad < 320 && e.stT > 0.8) { e.st = 'wind'; e.stT = 0; grunt('kunti', 'atk'); } else if (e.stT > 0 && Math.random() < dt * 0.25) grunt('kunti', 'idle'); }
      else if (e.st === 'wind') { e.af = 0; if (e.stT > 0.55) { e.st = 'strike'; e.stT = 0; sfx('kuntiStrike'); } }
      else if (e.st === 'strike') { e.x += e.face * 560 * dt; if (e.stT < 0.34 && ad < 80) hurtPlayer(CFG.enemyDmg, e.x); if (e.stT > 0.42) { e.st = 'move'; e.stT = -0.5; } }
    }
  }
  G.enemies = G.enemies.filter(e => !e.dead || e.dead < (e.boss ? 3 : 0.5));
}

function bossAI(e, dt, dx, ad) {
  if (e.type === 'rkunti') return rkuntiAI(e, dt, dx, ad);
  const p = G.p; e.rage = e.hp < e.maxHp * 0.5; const sp = e.rage ? 1.35 : 1;
  if (e.st !== 'slam' && e.st !== 'spit' && e.st !== 'sumn') e.face = dx > 0 ? 1 : -1;
  if (e.st === 'intro') { e.x -= 0; if (e.stT > 1.6) { e.st = 'walk'; e.stT = 0; } return; }
  if (e.st === 'walk') { e.af = Math.max(0, Math.floor(e.stT * 7 * sp)) % 8; if (ad > 150) e.x += e.face * 100 * sp * dt;
    if (e.stT > 1.0 / sp) { const r = Math.random(); e.st = ad < 250 ? (r < 0.6 ? 'slam' : (e.rage && r < .8 ? 'sumn' : 'spit')) : (r < 0.5 ? 'spit' : (e.rage ? 'sumn' : 'walk')); e.stT = 0; e.did = false; if (e.st === 'walk') e.stT = 0; else grunt('boss', 'atk'); } }
  else if (e.st === 'slam') { e.af = Math.max(0, Math.min(5, Math.floor(e.stT / (0.13 / sp))));
    if (e.af >= 3 && !e.did) { e.did = true; sfx('slam'); G.shake = 18; dust(e.x + e.face * 120, 14); burst(e.x + e.face * 130, GROUND_Y, 20, '#4a3a2a', 400); ring(e.x + e.face * 130, GROUND_Y - 10, 40, '#e8e0b8', 0.5);
      if (Math.abs(p.x - (e.x + e.face * 130)) < 120 && p.y < 70) hurtPlayer(CFG.enemyDmg, e.x);
      for (const s of [-1, 1]) G.eproj.push({ x: e.x + e.face * 130, vx: s * 460 * sp, life: 1.4, ground: true, t: 0 }); }
    if (e.stT > 0.95 / sp) { e.st = 'walk'; e.stT = -0.2; } }
  else if (e.st === 'spit') { e.af = Math.max(0, Math.min(3, Math.floor(e.stT / (0.14 / sp))));
    if (e.stT > 0.5 / sp && !e.did) { e.did = true; sfx('spit'); for (let i = 0; i < (e.rage ? 2 : 1); i++) G.eproj.push({ x: e.x + e.face * 90, y: GROUND_Y - 150 - i * 110, vx: e.face * (400 + i * 40) * sp, life: 2.2, t: 0 }); burst(e.x + e.face * 90, GROUND_Y - 150, 14, '#d3112c', 300); G.shake = 6; }
    if (e.stT > 0.95 / sp) { e.st = 'walk'; e.stT = -0.2; } }
  else if (e.st === 'sumn') { e.af = 0; if (e.stT > 0.2 && !e.did) { e.did = true; sfx('summon'); // trap hands burst under the player
      for (const o of [0, 220, -220]) { const x = Math.max(ARENA_L, Math.min(ARENA_R, p.x + o)); G.traps.push({ x, st: 'rise', t: -0.35, f: 0, boss: true }); ring(x, GROUND_Y, 20, '#3a2e22', 0.5); } burst(e.x, GROUND_Y - 150, 30, '#d3112c', 400); G.shake = 10; }
    if (e.stT > 0.9) { e.st = 'walk'; e.stT = -0.3; } }
  e.x = Math.max(ARENA_L - 60, Math.min(ARENA_R + 100, e.x));
  if (ad < 70 && p.y < 100 && e.st === 'walk') hurtPlayer(CFG.enemyDmg, e.x);
}

function resetInput() { for (const k in pressed) delete pressed[k]; }
function startGame() { IA.fallen = false; IA.visit = false; IA.fed = 0; IA.boostNext = false; IA.boostStage = 0; A.chatsUsed = {}; CLEARED.stage = 0; curStage = 1; A.aff = 0; A.blood = 0; A.msg = ''; META.post = false; META.wtut = false; META.pe = false; CKPT.stage = 1; CKPT.cp = -1; newGame(); G.p.hp = maxHp(); resetLuna(); state = 'play'; document.getElementById('btn').style.display = 'none'; G.cardT = 0; }
function continueGame() {
  const s = loadGame(); if (!s) return startGame(); META.pe = false;
  resetLuna(); state = s; G.over = 0; document.getElementById('btn').style.display = 'none';
  if (s === 'upgrade') document.getElementById('btn').textContent = 'PLAY AGAIN';
}
document.getElementById('btn2').addEventListener('click', () => { continueGame(); document.getElementById('btn2').blur(); });
document.getElementById('btn').addEventListener('click', () => { if (state === 'title') { playerName = ''; beginStory(); } else retry(); document.getElementById('btn').blur(); });
function leaveCongrats() { G.winCongrats = false; state = 'upgrade'; G.over = 0; for (const k in keys) keys[k] = false; }
addEventListener('keydown', e => { if (state === 'win' && G.winCongrats && G.over > 1.5 && (e.key.toLowerCase() === 'r' || e.key === 'Enter' || e.key === ' ')) { leaveCongrats(); return; }
  if (state === 'over' && META.pe && G.over > 1.2 && (e.key.toLowerCase() === 't' || e.key === 'Escape')) { META.pe = false; goTitle(); return; }   // post-ending Endless Battle: T / Esc = back to the title
  if ((state === 'over' || state === 'win') && G.over > 1.2 && (e.key.toLowerCase() === 'r' || e.key === 'Enter')) retry(); });

// ---------- Upgrade menu (shown after the boss falls, before the end screen) ----------
const UPG_NEXT = { x: 745, y: 452, w: 170, h: 50 }, UPG_REPEAT = { x: 440, y: 452, w: 140, h: 50 }, UPG_ENDLESS = { x: 590, y: 452, w: 145, h: 50 };
const UPG_TITLE = { x: 322, y: 452, w: 108, h: 50 };
function upgNodePos(row, i) { return { x: 660 + i * 55, y: 185 + row * 52 }; }
function buyUpgrade(name) { const c = upgCost(name, G.upg[name]); if (G.upg[name] < UPG_NODES && G.upgSouls >= c) { G.upg[name]++; G.upgSouls -= c; if (name === 'Health') G.p.hp = Math.min(maxHp(), G.p.hp + 20); saveGame(); } }
function upgradeClick(mx, my) {
  const tt = UPG_TITLE; if (mx >= tt.x && mx <= tt.x + tt.w && my >= tt.y && my <= tt.y + tt.h) { goTitle(); return; }
  const n = UPG_NEXT; if (mx >= n.x && mx <= n.x + n.w && my >= n.y && my <= n.y + n.h) { leaveUpgrade(); return; }
  if (!IA.visit) {
    const en = UPG_ENDLESS; if (mx >= en.x && mx <= en.x + en.w && my >= en.y && my <= en.y + en.h) { startEndless(); return; }
    const rp = UPG_REPEAT; if (mx >= rp.x && mx <= rp.x + rp.w && my >= rp.y && my <= rp.y + rp.h) { repeatStage(); return; }
  }
  UPG.forEach((name, r) => { for (let i = 0; i < UPG_NODES; i++) { const p = upgNodePos(r, i); if (Math.hypot(mx - p.x, my - p.y) < 20 && i === G.upg[name]) buyUpgrade(name); } });
}
// mouse position in canvas coordinates (the upgrade menu shows a tooltip for the node under the cursor)
const MOUSE = { x: -1, y: -1 };
document.getElementById('c').addEventListener('mousemove', e => { const r = e.target.getBoundingClientRect(); MOUSE.x = (e.clientX - r.left) * 960 / r.width; MOUSE.y = (e.clientY - r.top) * 540 / r.height; });
document.getElementById('c').addEventListener('mouseleave', () => { MOUSE.x = MOUSE.y = -1; });
document.getElementById('c').addEventListener('click', e => {
  if (state === 'win' && G.winCongrats && G.over > 1.5) { leaveCongrats(); return; }
  if (state !== 'upgrade') return; const r = e.target.getBoundingClientRect();
  upgradeClick((e.clientX - r.left) * 960 / r.width, (e.clientY - r.top) * 540 / r.height);
});
addEventListener('keydown', e => { if (state === 'upgrade' && (e.key === 'Enter')) leaveUpgrade(); });
