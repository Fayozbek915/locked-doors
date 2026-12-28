/** Skafandrdagi personaj. Koordinata boshi: oyoq tagi, yuzi o'ngga qaragan. */
import { INK, tint } from './palette.js';

/** Qadam kengligining yarmi. Sahna yurish fazasini ham shunga qarab hisoblaydi. */
export const STRIDE = 27;

function boot(ctx, x, lift, color) {
  ctx.save();
  ctx.translate(x, -lift);
  ctx.rotate(lift * 0.014);
  ctx.beginPath();
  ctx.roundRect(-14, -36, 27, 36, [6, 6, 9, 7]);
  ctx.fillStyle = color; ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(0,0,0,.28)';
  ctx.fillRect(-11.5, -9, 22, 6.5);
  ctx.restore();
}

/**
 * @param {object} o
 *   hex    - skafandr rangi
 *   time   - soniya (nafas olish va miltillash uchun)
 *   walk   - 0 (turibdi) .. 1 (yugurmoqda)
 *   phase  - qadam fazasi, bosib o'tilgan yo'lga bog'liq
 *   scared - 0..1, maxluq yaqinlashganda qaltirash
 *   cheer  - g'alaba raqsi
 */
export function drawAstronaut(ctx, { hex, time = 0, walk = 0, phase = 0, scared = 0, cheer = false }) {
  const dark = tint(hex, -0.28), light = tint(hex, 0.35);
  ctx.save();
  ctx.lineWidth = 5; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = INK;

  // Yerdagi soya
  ctx.fillStyle = 'rgba(10,12,30,.28)';
  ctx.beginPath(); ctx.ellipse(-2, 0, 46, 9, 0, 0, 7); ctx.fill();

  if (scared) ctx.translate(Math.sin(time * 55) * 1.6 * scared, 0);
  if (cheer) ctx.translate(0, -Math.abs(Math.sin(time * 6)) * 26);

  // Oyoqlar qarama-qarshi fazada qadam tashlaydi: yerdagi oyoq orqaga suriladi,
  // ko'tarilgani esa oldinga o'tadi. Ishora teskari bo'lsa, personaj orqaga yurgandek ko'rinadi.
  const step = (p) => [Math.cos(p) * STRIDE * walk, Math.max(0, -Math.sin(p)) * 19 * walk];
  const [bx, bl] = step(phase + Math.PI), [fx, fl] = step(phase);
  boot(ctx, 17 + bx, bl, dark);

  // Tana: yurganda chayqaladi, turganda nafas oladi
  const breath = Math.sin(time * 2.6) * (1 - walk);
  ctx.save();
  ctx.translate(0, -26 - Math.abs(Math.sin(phase)) * 5 * walk);
  ctx.rotate(0.09 * walk);
  ctx.scale(1 - breath * 0.014, 1 + breath * 0.026);

  // Kislorod ballonlari
  ctx.fillStyle = dark;
  ctx.beginPath(); ctx.roundRect(-59, -66, 30, 56, 11); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#dfe7f1';
  ctx.beginPath(); ctx.roundRect(-55, -44, 17, 9, 3); ctx.fill();

  // Antenna
  ctx.beginPath(); ctx.moveTo(-10, -92); ctx.quadraticCurveTo(-16, -106, -20, -113); ctx.stroke();
  ctx.fillStyle = scared > 0.3 && Math.sin(time * 18) > 0 ? '#ff4757' : '#ffe14d';
  ctx.beginPath(); ctx.arc(-21, -115, 5.5, 0, 7); ctx.fill(); ctx.stroke();

  // Gavda
  const body = new Path2D();
  body.moveTo(-38, 8); body.lineTo(-38, -56);
  body.bezierCurveTo(-38, -108, 40, -108, 40, -56);
  body.lineTo(40, 8); body.quadraticCurveTo(40, 14, 32, 14);
  body.lineTo(-30, 14); body.quadraticCurveTo(-38, 14, -38, 8);
  ctx.fillStyle = hex; ctx.fill(body);
  ctx.save(); ctx.clip(body);
  ctx.fillStyle = dark; ctx.globalAlpha = 0.75;
  ctx.beginPath(); ctx.ellipse(-24, 6, 34, 78, 0.18, 0, 7); ctx.fill();
  ctx.globalAlpha = 1; ctx.fillStyle = hex;
  ctx.beginPath(); ctx.ellipse(8, -36, 41, 62, 0, 0, 7); ctx.fill();
  ctx.fillStyle = light; ctx.globalAlpha = 0.55;
  ctx.beginPath(); ctx.ellipse(8, -89, 20, 5, -0.05, 0, 7); ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#f4f7fb'; ctx.fillRect(-40, -9, 84, 7); // kamar
  ctx.restore();
  ctx.stroke(body);

  // Ko'krakdagi qulf nishoni
  ctx.lineWidth = 3;
  ctx.fillStyle = '#ffc928';
  ctx.beginPath(); ctx.arc(24, -24, 3.6, Math.PI, 0); ctx.stroke();
  ctx.beginPath(); ctx.roundRect(17.5, -24, 13, 10, 2.5); ctx.fill(); ctx.stroke();
  ctx.lineWidth = 5;

  // Oyna (vizor)
  const v = ctx.createLinearGradient(0, -78, 0, -42);
  v.addColorStop(0, '#d9fbff'); v.addColorStop(0.45, '#7fdcf0'); v.addColorStop(1, '#3587ac');
  ctx.fillStyle = v;
  ctx.beginPath(); ctx.roundRect(-3, -77, 53, 35, 16); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.9)';
  ctx.beginPath(); ctx.roundRect(14, -71, 22, 6, 3); ctx.fill();
  ctx.beginPath(); ctx.arc(41.5, -65, 2.6, 0, 7); ctx.fill();

  // Qo'l: yurganda tebranadi, qo'rqqanda yoki quvonganda ko'tariladi
  const arm = cheer ? -2.5 : scared > 0.3 ? -1.9 : Math.cos(phase) * 0.8 * walk + 0.1;
  ctx.save();
  ctx.translate(-8, -28); ctx.rotate(arm);
  ctx.fillStyle = tint(hex, -0.12);
  ctx.beginPath(); ctx.roundRect(-9, -7, 18, 36, 9); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#f4f7fb';
  ctx.beginPath(); ctx.arc(0, 26, 8.5, 0, 7); ctx.fill(); ctx.stroke();
  ctx.restore();

  ctx.restore();
  boot(ctx, -15 + fx, fl, hex);
  ctx.restore();
}
