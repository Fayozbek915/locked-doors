/** Quvib keluvchi maxluq. Koordinata boshi: oyoq tagi, o'ngga qaragan. */
import { INK } from './palette.js';

const SKIN = '#4b2178', DARK = '#331457', GLOW = '#c04dff';

export const strideOf = (run) => 12 + 24 * run;

function leg(ctx, hipX, hipY, p, run, color) {
  const footX = hipX + 12 + Math.cos(p) * strideOf(run);
  const footY = -Math.max(0, -Math.sin(p)) * (8 + 20 * run); // oyoq oldinga o'tayotganda ko'tariladi
  const kneeX = (hipX + footX) / 2 + 16, kneeY = (hipY + footY) / 2 - 12;
  for (const [w, c] of [[25, INK], [16, color]]) {
    ctx.lineWidth = w; ctx.strokeStyle = c;
    ctx.beginPath(); ctx.moveTo(hipX, hipY); ctx.quadraticCurveTo(kneeX, kneeY, footX, footY - 9); ctx.stroke();
  }
  ctx.fillStyle = '#f7f0d8'; ctx.lineWidth = 3; ctx.strokeStyle = INK;
  for (const d of [-5, 4, 13]) {
    ctx.beginPath(); ctx.moveTo(footX + d - 4, footY - 9); ctx.lineTo(footX + d + 7, footY); ctx.lineTo(footX + d + 4, footY - 11); ctx.closePath();
    ctx.fill(); ctx.stroke();
  }
}

/** `mouth` 0..1 - og'iz ochilishi, `run` 0..1 - pisib yurishdan yugurishgacha. */
export function drawMonster(ctx, { time = 0, phase = 0, run = 0, mouth = 0.3 }) {
  ctx.save();
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.fillStyle = 'rgba(10,12,30,.35)';
  ctx.beginPath(); ctx.ellipse(0, 0, 100, 13, 0, 0, 7); ctx.fill();

  leg(ctx, -48, -50, phase + 2.4, run, DARK);
  leg(ctx, 26, -50, phase + 5.2, run, DARK);

  ctx.save();
  ctx.translate(0, Math.sin(phase * 2) * (2 + 5 * run));
  ctx.rotate(0.05 * run + Math.sin(phase) * 0.025);

  // Dum
  for (const [w, c] of [[25, INK], [16, SKIN]]) {
    ctx.lineWidth = w; ctx.strokeStyle = c;
    ctx.beginPath(); ctx.moveTo(-66, -70);
    ctx.bezierCurveTo(-110, -60, -112, -110 + Math.sin(time * 5) * 14, -146, -104 + Math.sin(time * 5 + 1) * 22); ctx.stroke();
  }

  // Orqadagi tikanlar
  ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.fillStyle = GLOW;
  for (const [x, y, r] of [[-74, -104, -0.8], [-46, -130, -0.45], [-12, -148, -0.15], [22, -157, 0.05]]) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(r);
    ctx.beginPath(); ctx.moveTo(-13, 14); ctx.lineTo(-7, -24 - Math.sin(time * 6 + x) * 3); ctx.lineTo(15, 12); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  // Gavda va bosh
  const body = new Path2D();
  body.moveTo(-84, -62);
  body.bezierCurveTo(-92, -122, -30, -150, 20, -156);
  body.bezierCurveTo(74, -162, 104, -130, 100, -98);
  body.lineTo(20, -76); body.lineTo(70, -46);
  body.bezierCurveTo(40, -22, -76, -22, -84, -62);
  ctx.fillStyle = SKIN; ctx.fill(body);
  ctx.save(); ctx.clip(body);
  ctx.fillStyle = DARK;
  ctx.beginPath(); ctx.ellipse(-22, -28, 92, 34, 0.05, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(192,77,255,.55)';
  for (const [x, y, r] of [[-56, -88, 9], [-34, -108, 6], [-22, -80, 7], [-62, -64, 5]]) { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
  ctx.restore();
  ctx.stroke(body);

  // Og'iz: pastki jag' ochilib-yopiladi
  const open = 0.1 + mouth * 0.42 + Math.sin(time * 9) * 0.04;
  ctx.save(); ctx.translate(14, -80);
  ctx.fillStyle = '#7d0f3c';
  ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(86, -18);
  ctx.lineTo(Math.cos(open) * 82, Math.sin(open) * 82); ctx.closePath(); ctx.fill(); ctx.stroke();
  const teeth = (n, len, dir) => {
    ctx.fillStyle = '#fff7e0'; ctx.lineWidth = 3;
    for (let i = 0; i < n; i++) {
      const x = 18 + i * (64 / n);
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 5.5, dir * (len - i * 0.6 + (i % 2) * 5)); ctx.lineTo(x + 11, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    ctx.lineWidth = 5;
  };
  ctx.save(); ctx.rotate(-0.2); teeth(5, 16, 1); ctx.restore();
  ctx.save(); ctx.rotate(open);
  ctx.fillStyle = SKIN; ctx.beginPath(); ctx.roundRect(-12, 0, 92, 24, [4, 10, 16, 20]); ctx.fill(); ctx.stroke();
  teeth(5, 14, -1);
  ctx.restore();
  ctx.restore();

  // Ko'zlar
  const eye = (x, y, r) => {
    ctx.fillStyle = '#fff04d'; ctx.shadowColor = '#fff04d'; ctx.shadowBlur = 14;
    ctx.beginPath(); ctx.ellipse(x, y, r, r * (Math.sin(time * 1.7) > 0.985 ? 0.1 : 1), 0, 0, 7); ctx.fill();
    ctx.shadowBlur = 0; ctx.stroke();
    ctx.fillStyle = '#c4122f'; ctx.beginPath(); ctx.ellipse(x + r * 0.32, y, r * 0.28, r * 0.68, 0, 0, 7); ctx.fill();
  };
  eye(56, -127, 16); eye(24, -128, 9.5); eye(84, -124, 8);
  ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(34, -152); ctx.lineTo(76, -140); ctx.stroke(); // qovoq
  ctx.restore();

  leg(ctx, -62, -46, phase, run, SKIN);
  leg(ctx, 8, -46, phase + 3.1, run, SKIN);
  ctx.restore();
}
