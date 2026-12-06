// Parallax dark-forest background, pre-rendered into tiles.
const GROUND_Y = 470;
const TILE = 960;
function rng(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

function treeLayer(seed, color, trunkW, count, h0, h1, detail) {
  return mk(TILE, 540, g => {
    const r = rng(seed);
    for (let i = 0; i < count; i++) {
      const x = Math.floor((i + r() * 0.8) * TILE / count), w = trunkW + Math.floor(r() * 6), h = h0 + r() * (h1 - h0);
      g.fillStyle = color; g.fillRect(x, GROUND_Y - h, w, h);
      // branches
      for (let b = 0; b < 4; b++) {
        const by = GROUND_Y - h + 20 + r() * h * 0.6, dir = r() < 0.5 ? -1 : 1, len = 20 + r() * 50;
        for (let k = 0; k < len; k += 3) { g.fillRect(x + (dir > 0 ? w + k : -k), by - k * 0.5, 3, 4); }
      }
      if (detail) { g.fillStyle = 'rgba(80,120,140,.25)'; g.fillRect(x + w - 3, GROUND_Y - h, 3, h); }
    }
  });
}
const BG = {
  sky: mk(TILE, 540, g => {
    const gr = g.createLinearGradient(0, 0, 0, 540); gr.addColorStop(0, '#04050c'); gr.addColorStop(.6, '#0d1424'); gr.addColorStop(1, '#16222c');
    g.fillStyle = gr; g.fillRect(0, 0, TILE, 540);
    const r = rng(7); g.fillStyle = '#9fb4d0';
    for (let i = 0; i < 70; i++) g.fillRect(Math.floor(r() * TILE), Math.floor(r() * 260), 2, 2);
    // moon
    g.fillStyle = '#dfe9f5'; g.beginPath(); g.arc(740, 100, 42, 0, 7); g.fill();
    g.fillStyle = '#0d1424'; g.beginPath(); g.arc(724, 90, 38, 0, 7); g.fill();
    g.fillStyle = 'rgba(150,180,220,.08)'; g.beginPath(); g.arc(740, 100, 90, 0, 7); g.fill();
  }),
  far: treeLayer(11, '#0b1220', 10, 9, 220, 330, false),
  mid: treeLayer(23, '#080d17', 18, 6, 280, 400, true),
  near: treeLayer(31, '#04060b', 34, 3, 420, 540, false),
  ground: mk(TILE, 70, g => {
    g.fillStyle = '#0b0f14'; g.fillRect(0, 0, TILE, 70);
    g.fillStyle = '#18222a'; g.fillRect(0, 0, TILE, 6);
    const r = rng(5);
    for (let i = 0; i < 120; i++) { g.fillStyle = r() < .5 ? '#1f2d1f' : '#111a14'; g.fillRect(Math.floor(r() * TILE), Math.floor(r() * 66), 3 + Math.floor(r() * 5), 3); }
    // grass blades
    g.fillStyle = '#25402c';
    for (let i = 0; i < 90; i++) { const x = Math.floor(r() * TILE); g.fillRect(x, -3, 2, 5); g.fillRect(x + 2, -1, 2, 3); }
    // tombstones
  }),
  fog: mk(TILE, 120, g => {
    const gr = g.createLinearGradient(0, 0, 0, 120); gr.addColorStop(0, 'rgba(120,150,170,0)'); gr.addColorStop(1, 'rgba(120,150,170,.22)');
    g.fillStyle = gr; g.fillRect(0, 0, TILE, 120);
  }),
};
function tileDraw(ctx, img, camX, factor, y) {
  const off = -((camX * factor) % TILE + TILE) % TILE;
  for (let x = off; x < 960; x += TILE) ctx.drawImage(img, Math.round(x), y);
}
function drawBackground(ctx, camX) {
  ctx.drawImage(BG.sky, 0, 0);
  tileDraw(ctx, BG.far, camX, 0.2, 0);
  tileDraw(ctx, BG.mid, camX, 0.45, 0);
  tileDraw(ctx, BG.fog, camX, 0.6, GROUND_Y - 130);
  tileDraw(ctx, BG.ground, camX, 1, GROUND_Y);
}
function drawForeground(ctx, camX) {
  ctx.globalAlpha = 0.18; tileDraw(ctx, BG.near, camX, 1.4, 60); ctx.globalAlpha = 1;
  tileDraw(ctx, BG.fog, camX, 1.1, GROUND_Y - 80);
}
