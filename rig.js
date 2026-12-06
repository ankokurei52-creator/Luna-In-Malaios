// ===== Luna skeletal rig: bone hierarchy + 2-bone IK + verlet physics for hair / ribbons / skirt =====
// Rig space: origin on the ground under Luna, +x = forward (she always faces right; the renderer mirrors), +y = down.
const BONE = { thigh: 33, shin: 33, uarm: 23, farm: 22, spine: 40, neck: 9, head: 17, hip: 64 };

const POSE0 = { hx: 0, hy: 0, lean: 3, head: 0, hfx: 18, hfy: 24, hbx: -12, hby: 26, ffx: 7, ffl: 0, fbx: -9, fbl: 0, ffa: 0, fba: 0,
  sw: 58, swl: 1, two: 0, glow: 0.3, eyes: 0, mouth: 0, hurt: 0, skirt: 0 };

function ik2(r, t, a, b, s) { // returns [mid, end]
  let dx = t[0] - r[0], dy = t[1] - r[1], d = Math.hypot(dx, dy) || 0.001;
  const m = Math.min(d, a + b - 0.05), base = Math.atan2(dy, dx);
  const A = Math.acos(Math.max(-1, Math.min(1, (a * a + m * m - b * b) / (2 * a * m))));
  const mid = [r[0] + Math.cos(base + s * A) * a, r[1] + Math.sin(base + s * A) * a];
  const e = [r[0] + Math.cos(base) * m, r[1] + Math.sin(base) * m];
  return [mid, e];
}

class Chain {
  constructor(n, seg) { this.n = n; this.seg = seg; this.p = []; this.o = []; this.init = false; for (let i = 0; i < n; i++) { this.p.push([0, 0]); this.o.push([0, 0]); } }
  step(anchor, dt, f, restA, stiff, damp) {
    const n = this.n, p = this.p, o = this.o;
    if (!this.init) { for (let i = 0; i < n; i++) { p[i] = addv(anchor, restA, this.seg * i); o[i] = p[i].slice(); } this.init = true; }
    p[0] = anchor.slice(); o[0] = anchor.slice();
    for (let i = 1; i < n; i++) {
      const vx = (p[i][0] - o[i][0]) * damp, vy = (p[i][1] - o[i][1]) * damp;
      o[i] = p[i].slice(); p[i][0] += vx + f[0] * dt * dt; p[i][1] += vy + f[1] * dt * dt;
      const rest = addv(p[i - 1], restA, this.seg); p[i][0] += (rest[0] - p[i][0]) * stiff; p[i][1] += (rest[1] - p[i][1]) * stiff;
    }
    for (let it = 0; it < 3; it++) for (let i = 1; i < n; i++) {
      let dx = p[i][0] - p[i - 1][0], dy = p[i][1] - p[i - 1][1]; const l = Math.hypot(dx, dy) || 0.001, k = this.seg / l;
      p[i][0] = p[i - 1][0] + dx * k; p[i][1] = p[i - 1][1] + dy * k;
    }
  }
}


// ---- Sprite-puppet mapping (illustration body sprite + separate sword) ----
const PUP = { sc: 0.386, ax: 134.9, ay: 337, hx: 127.3, hy: 208.2, piv: [0, -30], blade: 82 };
function pupX(P) { const sy = 1 + (P.rot ? 0 : P.hy) / 120; return { sx: 1 / Math.sqrt(sy), sy, th: (P.lean || 0) * D2R, sh: P.sh || 0, by: P.by || 0 }; }
function pupXf(P, x, y) { // feet-relative sprite coords -> posed rig coords (squash/stretch, lean about the waist, then shift/bob)
  const X = pupX(P), c = Math.cos(X.th), s = Math.sin(X.th), dx = x * X.sx - PUP.piv[0], dy = y * X.sy - PUP.piv[1];
  return [PUP.piv[0] + dx * c - dy * s + X.sh, PUP.piv[1] + dx * s + dy * c - X.by];
}

class LunaRig {
  constructor() {
    this.hairBack = [new Chain(9, 10.5), new Chain(8, 10), new Chain(8, 10.5), new Chain(7, 10)];
    this.sideF = new Chain(6, 7); this.sideB = new Chain(6, 7.5); this.ahoge = new Chain(4, 5);
    this.hrib = [new Chain(5, 7), new Chain(5, 8)]; this.wbow = [new Chain(5, 8), new Chain(5, 9)]; this.nrib = [new Chain(3, 6), new Chain(3, 7)];
    this.hem = []; for (let i = 0; i < 9; i++) this.hem.push({ p: [0, 0], v: [0, 0], init: false });
    this.sk = {}; this.P = Object.assign({}, POSE0); this.ext = { vx: 0, vy: 0 };
    this.tipHist = []; this.blinkT = 2; this.time = 0;
    this.ribX = 0; this.ribV = 0; this.armSway = 0; this.armV = 0; this.hairX = 0; this.hairV = 0; this.skirtX = 0; this.skirtV = 0; this.flare = 0; this.prevSh = 0; this.hairOut = 0; this.skirtOut = 0;
  }
  solve(P) { // skeleton: sword-arm / sword kinematics are solved from the parts rig (lunadraw.js)
    this.sk.hip = [0, 0]; this.sk.dd = [Math.sin(1), Math.cos(1)];
    if (typeof lunaKin === 'function') lunaKin(this, P);
  }
  step(dt, P, ext) {
    this.P = P; this.ext = ext; this.time += dt; this.solve(P);
    // ---- the two sway rigs (spring-dampers): ONE for the hair, ONE for the skirt ----
    { const sh = P.sh || 0, dsh = Math.max(-1200, Math.min(1200, (sh - this.prevSh) / Math.max(dt, 1e-3))); this.prevSh = sh;
      const vx = Math.max(-500, Math.min(500, ext.vx)), vy = Math.max(-900, Math.min(900, ext.vy || 0));
      const hT = -vx * 0.07 - dsh * 0.012 + Math.sin(this.time * 1.7) * 2.2 + vy * 0.004;
      const sT = -vx * 0.04 - dsh * 0.008 + (P.skirt || 0) * 2.2 + Math.sin(this.time * 2.1 + 1) * 1.4;
      const fT = vy > 0 ? Math.min(0.24, vy * 0.00028) : -Math.min(0.06, -vy * 0.0001);
      const n = 2, h = dt / n;
      for (let i = 0; i < n; i++) {
        this.hairV += (-70 * (this.hairX - hT) - 5.5 * this.hairV) * h; this.hairX += this.hairV * h;
        this.skirtV += (-110 * (this.skirtX - sT) - 9 * this.skirtV) * h; this.skirtX += this.skirtV * h;
      }
      const rT = -vx * 0.09 - dsh * 0.014 + Math.sin(this.time * 2.3 + 2) * 2.5, aT = -vx * 0.03 - dsh * 0.006;
      for (let i = 0; i < n; i++) { this.ribV += (-60 * (this.ribX - rT) - 4.5 * this.ribV) * h; this.ribX += this.ribV * h; this.armV += (-90 * (this.armSway - aT) - 8 * this.armV) * h; this.armSway += this.armV * h; }
      this.ribX = Math.max(-35, Math.min(35, this.ribX)); this.armSway = Math.max(-20, Math.min(20, this.armSway));
      this.flare += (fT - this.flare) * Math.min(1, dt * 12);
      this.hairX = Math.max(-30, Math.min(30, this.hairX)); this.skirtX = Math.max(-18, Math.min(18, this.skirtX));
      this.hairOut = this.hairX * SWAY.hair; this.skirtOut = this.skirtX * SWAY.skirt; }
    const s = this.sk; this.blinkT -= dt; if (this.blinkT < -0.12) this.blinkT = 2 + Math.random() * 3;
    // blade samples (for trails), rig space
    this.tipHist.push({ b: s.base.slice(), t: s.tip.slice() }); if (this.tipHist.length > 3) this.tipHist.shift();
  }
}
