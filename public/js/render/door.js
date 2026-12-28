/** Metall eshik (devor bo'lagi bilan) va qulf. */
import { clamp, easeInOut, FLOOR_BACK, FLOOR_FRONT, INK, SKEW, tint } from './palette.js';

const H = FLOOR_BACK - 44;       // devor balandligi
const DEPTH = FLOOR_FRONT - FLOOR_BACK;
const W = Math.hypot(SKEW, DEPTH); // eshik tekisligining eni
const THICK = 26;
const OPEN = { x: 17, w: W - 34, h: 208 };

/** Eshikning o'rtasi (dunyo koordinatasida): qulf shu yerda turadi. */
export const lockPoint = (doorX, i, n) => {
  const u = n === 1 ? 0.5 : i === 0 ? 0.3 : 0.7;
  return { x: doorX - SKEW * (1 - u), y: FLOOR_BACK + DEPTH * u - 100 };
};

/** `open` 0 - yopiq, 1 - to'liq ochiq. Qanotlar tishli chok bo'ylab tepaga va pastga ketadi. */
export function drawDoor(ctx, x, { number, open, zone, unlocked, time }) {
  const o = easeInOut(clamp(open));
  ctx.save();
  ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 5;

  // Devor qalinligi: tepa va old qirra
  ctx.fillStyle = tint(zone.panel, 0.35);
  ctx.beginPath(); ctx.moveTo(x - SKEW, 44); ctx.lineTo(x - SKEW + THICK, 44); ctx.lineTo(x + THICK, 44 + DEPTH); ctx.lineTo(x, 44 + DEPTH); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = tint(zone.dark, -0.15);
  ctx.beginPath(); ctx.rect(x, 44 + DEPTH, THICK, H + 2); ctx.fill(); ctx.stroke();

  // Bundan keyingi hammasi eshik tekisligida, oddiy to'rtburchak kabi chiziladi
  ctx.transform(SKEW / W, DEPTH / W, 0, 1, x - SKEW, FLOOR_BACK);
  const hole = new Path2D();
  hole.roundRect(OPEN.x, -OPEN.h, OPEN.w, OPEN.h, [20, 20, 0, 0]);

  // Ochiq eshik ichidagi qorong'ilik (devor qalinligi hissi)
  ctx.save(); ctx.clip(hole);
  ctx.fillStyle = 'rgba(10,12,30,.4)'; ctx.fillRect(OPEN.x, -OPEN.h, 9, OPEN.h);

  const mid = -OPEN.h * 0.5, travel = OPEN.h * 0.56 * o;
  const seam = (p, dy) => { for (let i = 0; i <= 6; i++) p.lineTo(OPEN.x + (OPEN.w * i) / 6, mid + dy + (i % 2 ? -9 : 9)); };
  const panel = (upper) => {
    const dy = upper ? -travel : travel, edge = upper ? -OPEN.h - 90 : 90;
    const p = new Path2D();
    p.moveTo(OPEN.x, edge + dy); seam(p, dy); p.lineTo(OPEN.x + OPEN.w, edge + dy); p.closePath();
    ctx.fillStyle = upper ? zone.door : tint(zone.door, -0.1); ctx.fill(p); ctx.stroke(p);
    ctx.fillStyle = tint(zone.door, -0.22);
    ctx.beginPath(); ctx.roundRect(OPEN.x + 14, (upper ? -OPEN.h + 18 : -66) + dy, OPEN.w - 28, upper ? 40 : 48, 7); ctx.fill();
    ctx.lineWidth = 3; ctx.stroke(); ctx.lineWidth = 5;
    // Ogohlantiruvchi sariq-qora hoshiya
    ctx.save(); ctx.clip(p);
    const y = upper ? mid + dy - 30 : mid + dy + 18;
    ctx.beginPath(); ctx.rect(OPEN.x, y, OPEN.w, 12); ctx.clip();
    ctx.fillStyle = '#ffc928'; ctx.fillRect(OPEN.x, y, OPEN.w, 12);
    ctx.fillStyle = INK;
    for (let k = -1; k < 9; k++) { const sx = OPEN.x + k * 22; ctx.beginPath(); ctx.moveTo(sx, y + 12); ctx.lineTo(sx + 11, y + 12); ctx.lineTo(sx + 21, y); ctx.lineTo(sx + 10, y); ctx.fill(); }
    ctx.restore();
  };
  if (o < 1) { panel(false); panel(true); }
  ctx.restore();

  // Ramka
  const frame = new Path2D();
  frame.rect(0, -H, W, H);
  frame.addPath(hole);
  ctx.fillStyle = tint(zone.wall, -0.18); ctx.fill(frame, 'evenodd');
  ctx.beginPath(); ctx.rect(0, -H, W, H); ctx.stroke(); ctx.stroke(hole);
  // Holat chiroqlari
  const lamp = unlocked ? '#3ddc84' : Math.sin(time * 5) > -0.3 ? '#f0384a' : '#8d1f2c';
  for (const lx of [24, W - 24]) { ctx.fillStyle = lamp; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(lx, -H + 24, 8, 0, 7); ctx.fill(); ctx.stroke(); }
  ctx.restore();

  // Raqam qiyshaymasdan, o'yinchiga qarab turadi
  ctx.save();
  ctx.translate(x - SKEW / 2, FLOOR_BACK + DEPTH / 2 - H + 14);
  ctx.beginPath(); ctx.roundRect(-30, -21, 60, 42, 10);
  ctx.fillStyle = INK; ctx.fill(); ctx.strokeStyle = lamp; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.font = '27px "Russo One", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(number, 0, 2);
  ctx.restore();
}

/**
 * Qulf. `broken` - sinish boshlanganidan beri o'tgan vaqt (soniya) yoki null.
 * Avval halqa sakrab ochiladi, keyin tana ikki bo'lakka ajralib tushadi.
 */
export function drawLock(ctx, { x, y }, { color, broken, time }) {
  if (broken !== null && broken > 0.95) return;
  const t = broken ?? 0;
  const pop = clamp(t / 0.16), fall = Math.max(0, t - 0.18);
  ctx.save();
  ctx.translate(x, y);
  if (broken === null) ctx.rotate(Math.sin(time * 2.2) * 0.03);
  else if (t < 0.18) ctx.translate(Math.sin(t * 160) * 3, 0);
  ctx.lineJoin = 'round'; ctx.globalAlpha = clamp((0.95 - t) / 0.3);

  // Halqa
  ctx.save();
  ctx.translate(0, -12 * pop - fall * 120 + fall * fall * 420); ctx.rotate(pop * 0.5 + fall * 4);
  ctx.beginPath(); ctx.moveTo(-13, 4); ctx.lineTo(-13, -14); ctx.arc(0, -14, 13, Math.PI, 0); ctx.lineTo(13, 4);
  ctx.strokeStyle = INK; ctx.lineWidth = 15; ctx.stroke(); ctx.strokeStyle = '#dfe7f1'; ctx.lineWidth = 7; ctx.stroke();
  ctx.restore();

  // Tana (ikki yarim)
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(side * fall * 95, -fall * 60 + fall * fall * 520); ctx.rotate(side * fall * 5);
    ctx.beginPath(); ctx.rect(side < 0 ? -40 : 0, -40, 40, 90); ctx.clip();
    ctx.beginPath(); ctx.roundRect(-25, 0, 50, 40, 9);
    ctx.fillStyle = color; ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(-20, 5, 40, 6);
    ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke();
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(0, 19, 6, 0, 7); ctx.fill(); ctx.fillRect(-2.5, 20, 5, 12);
    if (t) { ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(3, 0); ctx.lineTo(-5, 13); ctx.lineTo(4, 24); ctx.lineTo(-2, 40); ctx.stroke(); }
    ctx.restore();
  }
  ctx.restore();
}
