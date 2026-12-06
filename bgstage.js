// Backgrounds for stage 2 (tuyul village) and stage 3 (coconut forest + wrecked village). Stage 1 keeps the original forest.
function palm(g, x, base, h, lean, col, nuts) {
  const pts = []; for (let k = 0; k <= 8; k++) { const t = k / 8; pts.push([x + lean * t * t, base - h * t]); }
  strip(g, col, pts, 12, 5);
  const top = pts[8]; g.strokeStyle = col; g.lineCap = 'round';
  for (let i = 0; i < 8; i++) { const a = -Math.PI + (i / 7) * Math.PI, L = 52 + (i % 2) * 14; g.lineWidth = 4; g.beginPath(); g.moveTo(top[0], top[1]);
    g.quadraticCurveTo(top[0] + Math.cos(a) * L * 0.6, top[1] + Math.sin(a) * L * 0.5 - 18, top[0] + Math.cos(a) * L, top[1] + Math.sin(a) * L * 0.3 + 18); g.stroke(); }
  if (nuts) for (let i = 0; i < 3; i++) ell(g, '#2a2410', top[0] - 5 + i * 5, top[1] + 7 + (i % 2) * 3, 4.2, 4.2);
}
function stiltHouse(g, x, base, w, h, col, win, wreck) {
  const top = base - 60 - h;
  for (let i = 0; i <= 3; i++) g.fillRect(x + 4 + i * (w - 12) / 3, base - 60, 4, 60); // stilts
  g.fillStyle = col; g.fillRect(x, top, w, h);
  g.beginPath(); g.moveTo(x - 10, top + 2); g.lineTo(x + w / 2 + (wreck ? 14 : 0), top - 44 - (wreck ? -14 : 0)); g.lineTo(x + w + 10, top + 2); g.fill(); // pitched roof
  if (wreck) { g.clearRect(x + w * 0.55, top - 30, w * 0.4, 22); g.clearRect(x + w * 0.1, top + h * 0.5, w * 0.25, h * 0.4); g.fillStyle = col; g.fillRect(x + w * 0.6, top - 10, 5, 40); }
  else { g.fillStyle = win; g.fillRect(x + w * 0.2, top + h * 0.3, 14, 18); g.fillRect(x + w * 0.65, top + h * 0.3, 14, 18); g.fillStyle = 'rgba(255,190,90,.12)'; g.fillRect(x + w * 0.2 - 6, top + h * 0.3 - 6, 26, 30); g.fillStyle = col; }
  g.fillRect(x + w * 0.4, base - 60, 10, 8); g.fillRect(x - 4, base - 62, w + 8, 4); // porch
}
function stageTrees(seed, col, count, h0, h1, wreckCol, win, kind) {
  return mk(TILE, 540, g => {
    const r = rng(seed); g.fillStyle = col;
    for (let i = 0; i < count; i++) {
      const x = Math.floor((i + 0.2 + r() * 0.6) * TILE / count), h = h0 + r() * (h1 - h0);
      if (kind === 'house' && i % 2 === 0) stiltHouse(g, x - 40, GROUND_Y, 90 + r() * 40, 50 + r() * 30, col, win, kind === 'house' && false);
      else if (kind === 'wreck' && i % 3 === 0) stiltHouse(g, x - 40, GROUND_Y, 90 + r() * 30, 40 + r() * 30, col, win, true);
      else palm(g, x, GROUND_Y, h, (r() - 0.5) * 70, col, kind !== 'house');
    }
  });
}
const BG2 = {
  sky: mk(TILE, 540, g => { const gr = g.createLinearGradient(0, 0, 0, 540); gr.addColorStop(0, '#05100f'); gr.addColorStop(.6, '#12302c'); gr.addColorStop(1, '#2a3a2a'); g.fillStyle = gr; g.fillRect(0, 0, TILE, 540);
    const r = rng(17); g.fillStyle = '#c0e8d8'; for (let i = 0; i < 60; i++) g.fillRect(Math.floor(r() * TILE), Math.floor(r() * 250), 2, 2);
    g.fillStyle = '#f0e8c0'; g.beginPath(); g.arc(250, 110, 46, 0, 7); g.fill(); g.fillStyle = 'rgba(240,230,170,.1)'; g.beginPath(); g.arc(250, 110, 110, 0, 7); g.fill(); }),
  far: stageTrees(41, '#0a1a18', 7, 200, 300, '', '#ffb85a', 'house'), mid: stageTrees(53, '#07100f', 5, 260, 380, '', '#ffb85a', 'house'),
  ground: mk(TILE, 70, g => { g.fillStyle = '#17120c'; g.fillRect(0, 0, TILE, 70); g.fillStyle = '#3a2c18'; g.fillRect(0, 0, TILE, 6); const r = rng(9);
    for (let i = 0; i < 120; i++) { g.fillStyle = r() < .5 ? '#2a2012' : '#120e08'; g.fillRect(Math.floor(r() * TILE), Math.floor(r() * 66), 3 + Math.floor(r() * 5), 3); }
    g.fillStyle = '#3a4a22'; for (let i = 0; i < 60; i++) { const x = Math.floor(r() * TILE); g.fillRect(x, -3, 2, 5); } }),
  fog: mk(TILE, 120, g => { const gr = g.createLinearGradient(0, 0, 0, 120); gr.addColorStop(0, 'rgba(160,200,170,0)'); gr.addColorStop(1, 'rgba(160,200,170,.2)'); g.fillStyle = gr; g.fillRect(0, 0, TILE, 120); }),
};
const BG3 = {
  sky: mk(TILE, 540, g => { const gr = g.createLinearGradient(0, 0, 0, 540); gr.addColorStop(0, '#12040a'); gr.addColorStop(.55, '#2a0c1c'); gr.addColorStop(1, '#2a1a1e'); g.fillStyle = gr; g.fillRect(0, 0, TILE, 540);
    const r = rng(29); g.fillStyle = '#e8b8c0'; for (let i = 0; i < 50; i++) g.fillRect(Math.floor(r() * TILE), Math.floor(r() * 250), 2, 2);
    g.fillStyle = '#e8584a'; g.beginPath(); g.arc(700, 110, 54, 0, 7); g.fill(); g.fillStyle = 'rgba(230,70,60,.12)'; g.beginPath(); g.arc(700, 110, 130, 0, 7); g.fill(); }), // blood moon
  far: stageTrees(61, '#1a0a12', 8, 220, 330, '', '', 'wreck'), mid: stageTrees(73, '#0c050a', 6, 280, 400, '', '', 'palm'),
  ground: mk(TILE, 70, g => { g.fillStyle = '#120a0c'; g.fillRect(0, 0, TILE, 70); g.fillStyle = '#2a1a1c'; g.fillRect(0, 0, TILE, 6); const r = rng(13);
    for (let i = 0; i < 120; i++) { g.fillStyle = r() < .5 ? '#241416' : '#0c0608'; g.fillRect(Math.floor(r() * TILE), Math.floor(r() * 66), 3 + Math.floor(r() * 5), 3); }
    for (let i = 0; i < 6; i++) ell(g, '#2a1c10', Math.floor(r() * TILE), 12 + r() * 40, 7, 6); // fallen coconuts
    g.fillStyle = '#4a2a2a'; for (let i = 0; i < 50; i++) { const x = Math.floor(r() * TILE); g.fillRect(x, -3, 2, 5); } }),
  fog: mk(TILE, 120, g => { const gr = g.createLinearGradient(0, 0, 0, 120); gr.addColorStop(0, 'rgba(200,120,140,0)'); gr.addColorStop(1, 'rgba(200,120,140,.2)'); g.fillStyle = gr; g.fillRect(0, 0, TILE, 120); }),
};
const _drawBg = drawBackground, _drawFg = drawForeground;
drawBackground = function (c, camX) {
  const B = G.bg === 2 ? BG2 : G.bg === 3 ? BG3 : null; if (!B) return _drawBg(c, camX);
  c.drawImage(B.sky, 0, 0); tileDraw(c, B.far, camX, 0.2, 0); tileDraw(c, B.mid, camX, 0.45, 0); tileDraw(c, B.fog, camX, 0.6, GROUND_Y - 130); tileDraw(c, B.ground, camX, 1, GROUND_Y);
};
drawForeground = function (c, camX) { const B = G.bg === 2 ? BG2 : G.bg === 3 ? BG3 : null; if (!B) return _drawFg(c, camX); tileDraw(c, B.fog, camX, 1.1, GROUND_Y - 80); };
