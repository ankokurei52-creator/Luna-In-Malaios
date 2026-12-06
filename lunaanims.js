// ===== Luna animation clips (puppet): lean / squash / shift / bob / boot stepping / sword angle / aura =====
// sw: 0=down 90=forward 180=up 270=back.  hy: squash(-)/stretch(+).  sh: body shift forward.  by: bob up.
// ffx/fbx: front/back boot offset, ffl/fbl: boot lift.  Hair + skirt sway are simulated automatically (rig.js).
const REST = { lean: 0, head: 0, hy: 0, ffx: 8, ffl: 0, fbx: -9, fbl: 0, hfx: 16, hfy: 30, hbx: -3, hby: 40, sw: 62, swl: 1, two: 0, glow: 0.3, eyes: 0, mouth: 0, hurt: 0, skirt: 0, rot: 0, hx: 0, sh: 0, by: 0, aura: 0 };
const POSE_KEYS = Object.keys(REST);
function sampleClip(keys, t) {
  let prev = Object.assign({}, REST); const full = keys.map(k => { prev = Object.assign({}, prev, k[1]); return [k[0], prev, k[2] || 'io']; });
  t = Math.max(0, Math.min(1, t)); let i = 0; while (i < full.length - 2 && t > full[i + 1][0]) i++;
  const a = full[i], b = full[Math.min(i + 1, full.length - 1)], span = b[0] - a[0], u = span > 0 ? Math.max(0, Math.min(1, (t - a[0]) / span)) : 1, e = ease[b[2]](u);
  const out = {}; for (const k of POSE_KEYS) out[k] = lerp(a[1][k], b[1][k], e); return out;
}
const R0 = { lean: 0, sh: 0, hy: 0, ffx: 10, fbx: -10, ffl: 0, fbl: 0, sw: 62, glow: 0.3, aura: 0, skirt: 0 }; // recover target
const CLIPS = {
  // 3-hit combo: anticipation -> hold -> snap (contact ~0.5-0.6) -> follow-through -> recover
  s1: [[0, {}], [0.22, { lean: -7, sh: -9, hy: -6, ffx: 22, fbx: -24, sw: 262, glow: 0.9, skirt: -1 }, 'out'], [0.4, { lean: -9, sh: -11, hy: -7, sw: 274, glow: 1 }, 'lin'],
    [0.56, { lean: 16, sh: 16, hy: 2, ffx: 34, fbx: -26, sw: 88, glow: 1, skirt: 1.6 }, 'in'], [0.7, { lean: 19, sh: 20, sw: 28, glow: 1, skirt: 1.2 }, 'out'], [1, R0, 'io']],
  s2: [[0, {}], [0.24, { lean: 9, sh: -3, hy: -11, ffx: 30, fbx: -28, sw: 38, glow: 0.9, skirt: 0.4 }, 'out'], [0.42, { lean: 10, sh: -2, hy: -12, sw: 24, glow: 1 }, 'lin'],
    [0.58, { lean: -6, sh: 12, hy: 7, ffx: 22, fbx: -22, fbl: 5, sw: 150, glow: 1, skirt: 1.8 }, 'in'], [0.72, { lean: -10, sh: 14, hy: 9, sw: 204, glow: 1, skirt: 2.2 }, 'out'], [1, R0, 'io']],
  s3: [[0, {}], [0.28, { lean: -11, sh: -7, hy: 5, ffx: 14, fbx: -18, sw: 214, glow: 0.9, skirt: 1.4 }, 'out'], [0.44, { lean: -13, sh: -8, hy: 6, sw: 224, glow: 1 }, 'lin'],
    [0.6, { lean: 21, sh: 13, hy: -9, ffx: 38, fbx: -30, sw: 100, glow: 1, skirt: -1.6 }, 'in'], [0.74, { lean: 25, sh: 16, hy: -11, sw: 38, glow: 1, skirt: -2 }, 'out'], [1, R0, 'io']],
  // charged: starts from the charge pose
  cs: [[0, { lean: -4, sh: -10, hy: -6, ffx: 20, fbx: -22, sw: 252, glow: 1, aura: 0.9, skirt: 0.6 }], [0.3, { lean: -9, sh: -15, hy: -8, ffx: 24, fbx: -28, sw: 268, aura: 1, skirt: 1.2 }, 'out'],
    [0.45, { lean: -11, sh: -17, hy: -9, sw: 277, aura: 1 }, 'lin'], [0.58, { lean: 24, sh: 28, hy: -6, ffx: 48, fbx: -32, sw: 90, aura: 1, skirt: -2.2 }, 'in'],
    [0.7, { lean: 19, sh: 20, hy: 2, sw: 28, aura: 0.7, skirt: 1.2 }, 'out'], [1, R0, 'io']], // follow-through + recover identical to s1
  sc1: [[0, {}], [0.2, { lean: -8, sh: -10, hy: -7, ffx: 24, fbx: -26, sw: 250, glow: 0.9, skirt: -1 }, 'out'], [0.34, { lean: 14, sh: 18, hy: 2, ffx: 36, fbx: -28, sw: 170, glow: 1, skirt: 1.6 }, 'in'],
    [0.5, { lean: 18, sh: 22, hy: 4, sw: 40, skirt: 1.8 }, 'out'], [0.6, { lean: 6, sh: 8, hy: -4, sw: 95, skirt: -1 }, 'lin'], [0.86, { lean: 4, sh: 4, sw: 455, skirt: -2.4, glow: 1 }, 'lin'], [1, R0, 'io']],
  scc: [[0, { lean: -4, sh: -10, hy: -6, ffx: 20, fbx: -22, sw: 250, glow: 1, aura: 0.9 }], [0.18, { lean: -9, sh: -14, hy: -8, sw: 275, aura: 1 }, 'out'], [0.3, { lean: 16, sh: 22, hy: 2, ffx: 40, fbx: -30, sw: 60, aura: 1, skirt: 2 }, 'in'],
    [0.5, { lean: -4, sh: 0, hy: -3, sw: 150, aura: 1 }, 'out'], [0.92, { lean: 4, sh: 2, hy: -4, sw: 520, skirt: -2.4, aura: 1 }, 'lin'], [1, R0, 'io']],
  sp: [[0, {}], [0.3, { lean: -9, sh: -14, hy: -7, ffx: 28, fbx: -30, sw: 120, swl: 1, glow: 1, skirt: 0.8 }, 'out'], [0.42, { lean: -11, sh: -16, hy: -8, sw: 118 }, 'lin'],
    [0.56, { lean: 20, sh: 30, hy: -4, ffx: 46, fbx: -32, sw: 92, skirt: -2 }, 'in'], [0.66, { lean: 22, sh: 32, hy: -3, sw: 92 }, 'lin'], [1, R0, 'io']],
  sp2: [[0, {}], [0.22, { lean: -10, sh: -12, hy: -7, ffx: 28, fbx: -30, sw: 205, swl: 1, glow: 1, skirt: 1 }, 'out'], [0.3, { lean: -10, sh: -12, sw: 205 }, 'lin'],
    [0.82, { lean: 8, sh: 8, hy: -3, ffx: 30, fbx: -30, sw: 625, skirt: -2.4, glow: 1 }, 'lin'], [0.93, { lean: 4, sh: 2, sw: 640, skirt: -1 }, 'out'], [1, R0, 'io']],
  sp3: [[0, {}], [0.3, { lean: -12, sh: -16, hy: -4, ffx: 26, fbx: -30, sw: 300, swl: 1, glow: 1, skirt: 0.8 }, 'out'], [0.4, { lean: -14, sh: -18, hy: -4, sw: 300 }, 'lin'],
    [0.52, { lean: 16, sh: 24, hy: -2, ffx: 42, fbx: -32, sw: 455, skirt: -2.2 }, 'in'], [0.66, { lean: 20, sh: 28, hy: -4, sw: 560, skirt: -2 }, 'out'], [1, R0, 'io']],
  spt: [[0, {}], [0.3, { lean: -12, sh: -16, hy: -8, ffx: 26, fbx: -30, sw: 168, glow: 1, aura: 1 }, 'out'], [0.45, { lean: -14, sh: -18, hy: -9, sw: 175 }, 'lin'],
    [0.56, { lean: 22, sh: 28, hy: -5, ffx: 44, fbx: -32, sw: 96, swl: 0, skirt: -2.2, aura: 1 }, 'in'], [1, Object.assign({}, R0, { swl: 1 }), 'io']],
  shoot: [[0, { lean: -3, sw: 100 }], [0.22, { lean: -10, sh: -7, hy: -4, ffx: 18, fbx: -20, sw: 122, glow: 1, skirt: 0.6 }, 'out'],
    [0.42, { lean: 5, sh: 4, hy: 1, ffx: 22, fbx: -22, sw: 92, glow: 1, skirt: -0.5 }, 'in'], [1, R0, 'io']],
  hurt: [[0, { lean: -17, sh: -11, hy: -6, ffx: 18, fbx: -22, sw: 150, eyes: 1, mouth: 1, hurt: 1, skirt: 1.8, glow: 0.1 }]],
  jump: [[0, { lean: 4, hy: 9, ffx: 20, ffl: 24, fbx: -10, fbl: 28, sw: 125, skirt: 1.4, glow: 0.7 }]],
  fall: [[0, { lean: 0, hy: 5, ffx: 10, ffl: 12, fbx: -10, fbl: 15, sw: 150, skirt: 2, glow: 0.8 }]],
  dash: [[0, { lean: 23, sh: 15, hy: -11, ffx: 38, ffl: 5, fbx: -36, fbl: 18, sw: 262, skirt: -2.2, glow: 1, aura: 0.55 }]],
  grab: [[0, { lean: -8, sh: -4, hy: -8, ffx: 6, fbx: -6, sw: 175, eyes: 1, mouth: 1, hurt: 1, skirt: 1 }]],
  dead: [[0, { lean: -10, eyes: 1, mouth: 1, hurt: 1, sw: 150 }], [0.35, { lean: -26, rot: -20, hy: -12, ffx: 14, fbx: -20, sw: 190, glow: 0 }, 'out'],
    [1, { lean: -20, rot: -88, hy: -30, ffx: 20, ffl: 10, fbx: -4, fbl: 2, sw: 120, glow: 0, eyes: 1 }, 'out']],
};
function loopPose(name, ph) { // ph in radians
  const s = Math.sin(ph), c = Math.cos(ph), P = Object.assign({}, REST);
  if (name === 'idle') Object.assign(P, { hy: Math.sin(ph * 0.5) * 1.8, by: Math.sin(ph * 0.5) * 0.4, lean: 0.4 + s * 0.4, sw: 62 + s * 1.8, glow: 0.35 + 0.1 * s, ffx: 9, fbx: -9, skirt: 0.15 * s });
  else if (name === 'run') Object.assign(P, { lean: 8 + c * 1.2, by: Math.abs(c) * 3.4, hy: -2.2 * (1 - Math.abs(c)), sh: 0, ffx: 26 * s + 8, ffl: 15 * Math.max(0, c), fbx: -26 * s - 9, fbl: 15 * Math.max(0, -c), sw: 74 + 6 * s, skirt: -0.9, glow: 0.5 });
  else if (name === 'charge') Object.assign(P, { lean: -2, sh: -8, hy: -5 + s * 0.6, ffx: 18, fbx: -20, sw: 252 + s * 2, glow: 1, skirt: 0.5 + s * 0.3, aura: 0.5 });
  else if (name === 'mcharge') Object.assign(P, { lean: -4, sh: -4, hy: -3, ffx: 16, fbx: -18, sw: 120, glow: 1, skirt: 0.5 + s * 0.3, aura: 0.5 });
  return P;
}
const LOOPS = { idle: 2.6, run: 0.62, charge: 0.4, mcharge: 0.3 };
const CFG_CHARGE = 1.5;
function poseSmooth(p) { // p = player state -> pose params
  const a = p.anim;
  if (a === 'charge' || a === 'mcharge') { // upper body charges, legs keep walking / airborne; aura grows with the charge
    const P = loopPose(a, (p.animT / LOOPS[a]) * 6.283);
    P.aura = a === 'charge' ? Math.min(1, Math.max(0, (p.swordHold || 0) / CFG_CHARGE)) * 0.95 : Math.min(1, Math.max(0, (p.bulletHold || 0) / 1.1)) * 0.95;
    if (!p.ground) Object.assign(P, { ffx: 20, ffl: 26, fbx: -10, fbl: 30, hy: P.hy + 4 });
    else if (Math.abs(p.vx) > 25) {
      const w = loopPose('run', (p.animT / 0.85) * 6.283), k = 0.8;
      Object.assign(P, { ffx: w.ffx * k, ffl: w.ffl * k, fbx: w.fbx * k, fbl: w.fbl * k, by: w.by * 0.7, lean: P.lean + 5, skirt: -0.6 });
    }
    return P;
  }
  if (LOOPS[a]) return loopPose(a, (p.animT / LOOPS[a]) * 6.283);
  let t = 0;
  if (a === 's1' || a === 's2' || a === 's3' || a === 'cs' || a === 'sc1' || a === 'scc' || a === 'sp' || a === 'sp2' || a === 'sp3' || a === 'spt') t = p.atk ? p.atk.t / p.atk.def.dur : 1;
  else if (a === 'shoot') t = p.animT / 0.28; else if (a === 'dead') t = p.animT / 0.6;
  return sampleClip(CLIPS[a] || CLIPS.hurt, t);
}

// ---- pose-to-pose: the sword hand snaps between held key poses (on twos), while the body keeps flowing ----
// SMOOTH_POSE = true: the sword arm is animated continuously (every frame, so a 120 / 144 / 240 Hz screen shows a 120 / 144 / 240 fps swing).
// false = the old hand-drawn "pose-to-pose on twos" look: the arm holds each key pose and snaps between them at POSE_FPS.
const SMOOTH_POSE = true, POSE_FPS = 12, ARM_CH = ['sw', 'armU', 'swl'];
const POSE_STEPPED = { sc1: 1, scc: 1, sp: 1, sp2: 1, sp3: 1, spt: 1, s1: 1, s2: 1, s3: 1, cs: 1, shoot: 1, run: 1, charge: 1, mcharge: 1, dash: 1 };
function poseFor(p) {
  const P = poseSmooth(p);
  P.wpn = p.atk ? (p.atk.wpn || 'sword') : p.swordHold >= 0 ? (p.wpn || 'sword') : heldWpn(); // holding W / S swaps the weapon in her hand (once that weapon's node is bought)
  // charge overlay: the aura of whichever charges are held shows over any other animation (attacking, dashing, running...)
  const sa = p.swordHold >= 0.15 ? Math.min(1, p.swordHold / CFG_CHARGE) : 0, ma = p.bulletHold >= 0.1 ? Math.min(1, p.bulletHold / 1.1) : 0;
  if (sa || ma) P.aura = Math.max(P.aura || 0, Math.min(1, Math.max(sa, ma) * 0.95 + (sa && ma ? 0.1 : 0)));
  if (SMOOTH_POSE || !POSE_STEPPED[p.anim]) return P;
  const q = Object.assign({}, p), st = x => Math.floor(x * POSE_FPS + 1e-6) / POSE_FPS;
  q.animT = st(p.animT); if (p.atk) q.atk = { t: st(p.atk.t), def: p.atk.def };
  const Pq = poseSmooth(q); for (const ch of ARM_CH) P[ch] = Pq[ch];
  return P;
}
