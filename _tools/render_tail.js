
const NEWT = { tuyul: { s: 3, ax: 30, ay: 58, bh: 190 }, nenek: { s: 3, ax: 45, ay: EGY, bh: 78 * 3 }, polong: { s: 3, ax: 45, ay: EGY, bh: 78 * 3 }, raya: { s: 3.2, ax: 60, ay: 96, bh: 320 } };
function drawGalahWorld(cx) {
  const b = G.boss; if (!b || !b.galah) return; const fade = b.st === 'intro' ? Math.min(1, b.stT / 1.2) : b.dead ? Math.max(0, 1 - b.dead / 2.5) : 1; ctx.save(); ctx.globalAlpha = fade;
  for (const fx of [ARENA_L + 220, ARENA_R - 220]) { ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.beginPath(); ctx.ellipse(fx - cx, GROUND_Y + 8, 130, 14, 0, 0, 7); ctx.fill(); ctx.drawImage(HG.foot, fx - cx - 165, GROUND_Y + 12 - 540 * 2 + 40, 330, 1080); } // feet only: the rest of the giant is above the screen
  for (const h of G.hands) { const hx = h.hx - cx, fist = h.st === 'wind' || h.st === 'slam' || h.st === 'stuck', img = fist ? (h.hit > 0 ? HG.fistHit : HG.fist) : (h.hit > 0 ? HG.openHit : HG.open), ty = h.tipY;
    ctx.fillStyle = 'rgba(90,94,110,.9)'; ctx.fillRect(hx - 18, -10, 36, Math.max(0, ty - 100)); // arm descending from above
    ctx.save(); ctx.translate(hx, ty); ctx.rotate(Math.PI / 2); ctx.drawImage(img, -img.width * 0.7, -img.height * 0.7, img.width * 1.4, img.height * 1.4); ctx.restore();
    if (h.st === 'wind') { const k = Math.min(1, h.stT / 0.8); ctx.strokeStyle = 'rgba(255,40,50,' + (0.3 + 0.4 * k) + ')'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(hx, GROUND_Y + 6, 95 * (1.2 - k * 0.2), 16, 0, 0, 7); ctx.stroke(); txt('!', hx, 80, '#ff2040', 40, 'center'); }
    if (h.st === 'stuck') { txt('STUCK! HIT IT', hx, GROUND_Y - 190, '#ffd04a', 20, 'center'); bar(hx - 40, GROUND_Y - 170, 80, 6, 1 - h.stT / 4, '#ffd04a', '#300'); } }
  ctx.restore();
}
