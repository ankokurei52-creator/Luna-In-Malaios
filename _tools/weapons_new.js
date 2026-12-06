function drawWeapon(g, rig, kind) { // scythe / spear, drawn along the same line as the sword blade (hand -> tip)
  const s = rig.sk, h = s.hF2, d = s.dd, L = s.bladeLen, n = [d[1], -d[0]], P = rig.P, ch = (P.aura || 0) > 0.5, tm = performance.now() / 1000;
  const at = (t, o) => [h[0] + d[0] * t + n[0] * (o || 0), h[1] + d[1] * t + n[1] * (o || 0)];
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  const line = (a, b, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); };
  const path = pts => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); };
  const drip = (p, len, w) => { g.fillStyle = '#9a0a1e'; g.fillRect(p[0] - w / 2, p[1], w, len); g.beginPath(); g.arc(p[0], p[1] + len, w * 0.9, 0, 7); g.fill(); g.fillStyle = 'rgba(255,120,130,.7)'; g.fillRect(p[0] - w / 2, p[1], 0.8, len); };
  // ---- shared: dark lacquered shaft with gold bands, red leather wrap and a spiked butt cap ----
  line(at(-30), at(L * 0.92), 7, '#0c0508'); line(at(-30), at(L * 0.92), 4.6, '#3a1a1c'); line(at(-30), at(L * 0.92), 1.5, '#7a3a34');
  for (const t of [-14, L * 0.3, L * 0.62]) line(at(t, -3.4), at(t, 3.4), 2.4, '#d4a017');
  for (let t = L * 0.14; t < L * 0.3; t += 5) line(at(t, -3.2), at(t + 3, 3.2), 1.8, '#9a0a22');          // crossed red grip wrap
  poly(g, '#d4a017', [at(-30, 0), at(-24, 4), at(-24, -4)]); poly(g, '#8a1020', [at(-36, 0), at(-30, 2.6), at(-30, -2.6)]); // butt spike
  if (kind === 'spear') {
    const b = L * 0.8, t = L * 1.26, w = 11, sw = Math.sin(tm * 5) * 3;
    for (let i = 0; i < 4; i++) { g.strokeStyle = i % 2 ? '#c0102a' : '#7a0618'; g.lineWidth = 2.2; g.beginPath(); const a0 = at(b - 2, 0); g.moveTo(a0[0], a0[1]); const e1 = at(b - 34 - i * 6, -10 + i * 7 + sw); g.quadraticCurveTo(...at(b - 14, -14 + i * 5), e1[0], e1[1]); g.stroke(); } // crimson tassel
    for (const sd of [-1, 1]) { g.fillStyle = '#2a1018'; g.strokeStyle = '#0a0408'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(...at(b - 2, sd * 3)); g.quadraticCurveTo(...at(b + 4, sd * 24), ...at(b + 30, sd * 26)); g.quadraticCurveTo(...at(b + 14, sd * 12), ...at(b + 14, sd * 3)); g.closePath(); g.fill(); g.stroke(); // curved side barbs
      g.strokeStyle = '#ff5a70'; g.lineWidth = 1; g.beginPath(); g.moveTo(...at(b + 4, sd * 14)); g.quadraticCurveTo(...at(b + 14, sd * 22), ...at(b + 29, sd * 25.5)); g.stroke(); }
    const gr = g.createLinearGradient(...at(b, 0), ...at(t, 0)); gr.addColorStop(0, '#6a0818'); gr.addColorStop(0.35, '#b01a30'); gr.addColorStop(0.55, '#dfe5f2'); gr.addColorStop(1, '#ffffff');
    g.fillStyle = gr; g.strokeStyle = '#120a10'; g.lineWidth = 1.6; path([at(b - 5, 0), at(b + 12, w), at(b + (t - b) * 0.55, w * 0.7), at(t, 0), at(b + (t - b) * 0.55, -w * 0.7), at(b + 12, -w)]); g.fill(); g.stroke(); // long diamond blade, blood at the base
    line(at(b, 0), at(t - 4, 0), 1.6, 'rgba(255,255,255,.95)'); line(at(b + 6, w * 0.45), at(b + (t - b) * 0.5, w * 0.35), 1, 'rgba(120,0,20,.8)'); line(at(b + 6, -w * 0.45), at(b + (t - b) * 0.5, -w * 0.35), 1, 'rgba(120,0,20,.8)');
    poly(g, '#d4a017', [at(b - 10, -5), at(b + 2, -7), at(b + 2, 7), at(b - 10, 5)]); line(at(b - 6, -5), at(b - 6, 5), 1.2, '#fff0a0'); // gold collar
    drip(at(b + 14, w * 0.8), 9 + Math.sin(tm * 3) * 3, 2.4); drip(at(b + 22, -w * 0.5), 6, 2);
    if (ch) { g.globalCompositeOperation = 'lighter'; const c0 = at(b + 22, 0), gl = g.createRadialGradient(c0[0], c0[1], 2, c0[0], c0[1], 46); gl.addColorStop(0, 'rgba(255,90,100,.7)'); gl.addColorStop(1, 'rgba(255,0,40,0)'); g.fillStyle = gl; g.beginPath(); g.arc(c0[0], c0[1], 46, 0, 7); g.fill(); }
  } else {
    const a0 = L * 0.8, curl = 74, sw = Math.sin(tm * 4) * 2;
    for (let i = 0; i < 3; i++) { g.fillStyle = i % 2 ? '#8a0c20' : '#c0142e'; const j = at(a0 - 8 - i * 4, 0); g.beginPath(); g.moveTo(j[0], j[1]); const m = at(a0 - 26 - i * 8, -12 - i * 5 + sw), e2 = at(a0 - 40 - i * 9, -4 - i * 4 + sw * 1.4); g.quadraticCurveTo(m[0], m[1], e2[0], e2[1]); g.quadraticCurveTo(m[0] + 4, m[1] + 6, j[0] + 3, j[1] + 3); g.fill(); } // tattered red cloth
    const sk = at(a0 - 4, 0); ell(g, '#e8e0cc', sk[0], sk[1], 5.4, 5.8); const e1 = at(a0 - 5.4, -2), e3 = at(a0 - 5.4, 2); ell(g, '#0c0508', e1[0], e1[1], 1.4, 1.8); ell(g, '#0c0508', e3[0], e3[1], 1.4, 1.8); poly(g, '#e8e0cc', [at(a0 - 8, -2.6), at(a0 - 12, 0), at(a0 - 8, 2.6)]); // skull at the socket
    const O = [at(a0, 0), at(L * 1.06, curl * 0.42), at(L * 1.16, curl * 0.9), at(L * 0.96, curl * 1.28), at(L * 0.66, curl * 1.46)];
    const gr = g.createLinearGradient(...at(a0, 0), ...at(L * 0.9, curl * 1.3)); gr.addColorStop(0, '#dfe5f2'); gr.addColorStop(0.5, '#9aa2bc'); gr.addColorStop(0.78, '#a01228'); gr.addColorStop(1, '#5a0414');
    g.fillStyle = gr; g.strokeStyle = '#120a10'; g.lineWidth = 1.7; g.beginPath(); g.moveTo(...O[0]); g.bezierCurveTo(...O[1], ...O[2], ...O[3]); g.lineTo(...O[4]);
    const sers = 7; for (let i = 0; i <= sers; i++) { const u = i / sers, bx = L * (0.66 + u * 0.3), by = curl * (1.46 - u * 0.88); g.lineTo(...at(bx + (i % 2 ? 6 : 0), by + (i % 2 ? -7 : 2))); } // serrated inner edge
    g.lineTo(...at(a0 + 10, 4)); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(...at(a0 + 3, 0)); g.bezierCurveTo(...at(L * 1.05, curl * 0.4), ...at(L * 1.14, curl * 0.88), ...at(L * 0.96, curl * 1.26)); g.stroke(); // bright cutting edge
    g.strokeStyle = 'rgba(70,0,16,.8)'; g.lineWidth = 1; g.beginPath(); g.moveTo(...at(a0 + 10, 5)); g.bezierCurveTo(...at(L * 0.98, curl * 0.5), ...at(L * 1.04, curl * 0.9), ...at(L * 0.9, curl * 1.2)); g.stroke(); // blood groove
    for (const [u, len] of [[0.35, 11], [0.62, 8], [0.85, 14]]) drip(at(L * (0.7 + u * 0.3), curl * (1.4 - u * 0.9)), len + Math.sin(tm * 3 + u * 9) * 3, 2.4);
    const tp = at(L * 1.14, curl * 0.9); g.fillStyle = '#ffd0d8'; g.beginPath(); g.arc(tp[0], tp[1], 1.8, 0, 7); g.fill();
    if (ch) { g.globalCompositeOperation = 'lighter'; const c0 = at(L * 1.0, curl * 0.7), gl = g.createRadialGradient(c0[0], c0[1], 2, c0[0], c0[1], 54); gl.addColorStop(0, 'rgba(255,40,70,.65)'); gl.addColorStop(1, 'rgba(255,0,40,0)'); g.fillStyle = gl; g.beginPath(); g.arc(c0[0], c0[1], 54, 0, 7); g.fill(); }
  }
  g.restore();
}
