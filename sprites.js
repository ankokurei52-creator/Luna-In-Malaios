// ===== Shared pixel-art helpers =====
const PX = 3;
const D2R = Math.PI / 180;
function mk(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; if (fn) fn(c.getContext('2d'), c); return c; }
// angle convention: 0 = down, 90 = forward (+x), 180 = up, 270 = backward
const dirv = a => [Math.sin(a * D2R), Math.cos(a * D2R)];
const addv = (p, a, l) => { const d = dirv(a); return [p[0] + d[0] * l, p[1] + d[1] * l]; };
const V = (a, l) => { const d = dirv(a); return [d[0] * l, d[1] * l]; };
function limb(g, col, x0, y0, x1, y1, w) { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }
function poly(g, col, pts) { g.fillStyle = col; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fill(); }
function ell(g, col, x, y, rx, ry, rot) { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, rx, ry, rot || 0, 0, 7); g.fill(); }
// tapered strip along a polyline (hair strands, ribbons, tentacles)
function strip(g, col, pts, w0, w1) {
  const n = pts.length, L = [], Rr = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
    let dx = b[0] - a[0], dy = b[1] - a[1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
    const w = (w0 + (w1 - w0) * i / (n - 1)) / 2;
    L.push([pts[i][0] - dy * w, pts[i][1] + dx * w]); Rr.push([pts[i][0] + dy * w, pts[i][1] - dx * w]);
  }
  poly(g, col, L.concat(Rr.reverse()));
}
// Hard-edge the alpha, optionally add a 1px dark outline and posterize colours -> crisp pixel-art look
function crisp(c, o) {
  o = o || {}; const g = c.getContext('2d'), w = c.width, h = c.height, id = g.getImageData(0, 0, w, h), d = id.data;
  const q = o.quant ? 255 / (o.quant - 1) : 0;
  for (let i = 0; i < d.length; i += 4) {
    if (!o.soft) d[i + 3] = d[i + 3] > 110 ? 255 : 0;
    if (q && d[i + 3]) { d[i] = Math.round(d[i] / q) * q; d[i + 1] = Math.round(d[i + 1] / q) * q; d[i + 2] = Math.round(d[i + 2] / q) * q; }
  }
  if (o.outline !== false) {
    const oc = o.oc || [10, 7, 14], a = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) a[i] = d[i * 4 + 3];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x; if (a[i]) continue;
      if ((x > 0 && a[i - 1]) || (x < w - 1 && a[i + 1]) || (y > 0 && a[i - w]) || (y < h - 1 && a[i + w])) { d[i * 4] = oc[0]; d[i * 4 + 1] = oc[1]; d[i * 4 + 2] = oc[2]; d[i * 4 + 3] = 255; }
    }
  }
  g.putImageData(id, 0, 0); return c;
}
function flashOf(c) { return mk(c.width, c.height, g => { g.drawImage(c, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); }); }
const lerp = (a, b, t) => a + (b - a) * t;
const ease = { io: t => t * t * (3 - 2 * t), out: t => 1 - (1 - t) * (1 - t), in: t => t * t, lin: t => t, back: t => { const c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); } };
function srand(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
