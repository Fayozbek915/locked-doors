/**
 * Stansiya koridori. Har bir bo'lak (plitka) bir marta alohida tuvalga
 * chiziladi va keyin tayyor rasm sifatida ishlatiladi: telefonda ham silliq.
 */
import { FLOOR_BACK, FLOOR_FRONT, INK, SKEW, tint, VIEW_H, WALL_TOP } from './palette.js';

export const TILE = 300;
const KINDS = ['window', 'pipes', 'screens', 'window', 'lockers', 'vent'];

const layer = (w, h, scale) => {
  const c = document.createElement('canvas');
  c.width = Math.ceil(w * scale); c.height = Math.ceil(h * scale);
  const ctx = c.getContext('2d');
  ctx.scale(scale, scale);
  return [c, ctx];
};

function drawTile(ctx, zone, kind) {
  ctx.lineJoin = 'round';
  // Shift va devor
  ctx.fillStyle = tint(zone.dark, -0.55); ctx.fillRect(0, 0, TILE + 2, WALL_TOP);
  ctx.fillStyle = zone.wall; ctx.fillRect(0, WALL_TOP, TILE + 2, FLOOR_BACK - WALL_TOP);
  ctx.fillStyle = tint(zone.dark, -0.2); ctx.fillRect(0, WALL_TOP - 12, TILE + 2, 12);
  ctx.fillStyle = INK; ctx.fillRect(0, WALL_TOP - 2, TILE + 2, 4);
  // Shift chirog'i
  ctx.fillStyle = '#fffbe0'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.roundRect(100, WALL_TOP - 1, 100, 11, [0, 0, 7, 7]); ctx.fill(); ctx.stroke();
  const glow = ctx.createLinearGradient(0, WALL_TOP + 10, 0, 230);
  glow.addColorStop(0, 'rgba(255,250,215,.38)'); glow.addColorStop(1, 'rgba(255,250,215,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.moveTo(104, WALL_TOP + 10); ctx.lineTo(196, WALL_TOP + 10); ctx.lineTo(276, 230); ctx.lineTo(24, 230); ctx.fill();

  // Devor panellari
  ctx.lineWidth = 3; ctx.strokeStyle = zone.dark;
  ctx.fillStyle = zone.panel;
  ctx.beginPath(); ctx.roundRect(12, 66, TILE - 24, 178, 14); ctx.fill(); ctx.stroke();
  ctx.fillStyle = zone.dark;
  for (const [x, y] of [[26, 80], [274, 80], [26, 230], [274, 230]]) { ctx.beginPath(); ctx.arc(x, y, 3.5, 0, 7); ctx.fill(); }
  // Pastki urg'u chizig'i
  ctx.fillStyle = zone.accent; ctx.fillRect(0, 258, TILE + 2, 9);
  ctx.fillStyle = zone.dark; ctx.fillRect(0, 280, TILE + 2, 20);

  ctx.strokeStyle = INK; ctx.lineWidth = 5;
  if (kind === 'window') {
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath(); ctx.roundRect(56, 92, 188, 116, 46); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = INK; ctx.lineWidth = 20; ctx.beginPath(); ctx.roundRect(56, 92, 188, 116, 46); ctx.stroke();
    ctx.strokeStyle = '#dbe5f0'; ctx.lineWidth = 11; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.13)';
    ctx.beginPath(); ctx.moveTo(100, 98); ctx.lineTo(140, 98); ctx.lineTo(96, 202); ctx.lineTo(70, 190); ctx.fill();
  } else if (kind === 'pipes') {
    for (const [y, c] of [[104, '#d8e0ea'], [140, zone.accent], [176, '#d8e0ea']]) {
      ctx.lineWidth = 24; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(-4, y); ctx.lineTo(TILE + 4, y); ctx.stroke();
      ctx.lineWidth = 15; ctx.strokeStyle = c; ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.fillRect(0, y - 5, TILE + 2, 3);
      ctx.fillStyle = '#96a4b8'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
      for (const x of [-4, 60, 226, 288]) { ctx.beginPath(); ctx.roundRect(x, y - 15, 16, 30, 4); ctx.fill(); ctx.stroke(); }
    }
    ctx.fillStyle = '#f0384a'; ctx.beginPath(); ctx.arc(150, 176, 20, 0, 7); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(150, 158); ctx.lineTo(150, 194); ctx.moveTo(132, 176); ctx.lineTo(168, 176); ctx.stroke();
  } else if (kind === 'screens') {
    ctx.fillStyle = '#1d2140'; ctx.beginPath(); ctx.roundRect(50, 88, 124, 86, 10); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#55f0b0'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(62, 136);
    for (const [x, y] of [[84, 136], [94, 108], [108, 160], [120, 124], [130, 136], [162, 136]]) ctx.lineTo(x, y); ctx.stroke();
    ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.fillStyle = '#1d2140'; ctx.beginPath(); ctx.roundRect(188, 88, 64, 50, 8); ctx.fill(); ctx.stroke();
    [18, 30, 12, 24].forEach((h, i) => { ctx.fillStyle = zone.accent; ctx.fillRect(198 + i * 12, 130 - h, 8, h); });
    ['#f0384a', '#ffc928', '#3ddc84'].forEach((c, i) => { ctx.fillStyle = c; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(200 + i * 20, 160, 7, 0, 7); ctx.fill(); ctx.stroke(); });
    ctx.fillStyle = '#dbe5f0'; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(42, 188, 216, 26, 6); ctx.fill(); ctx.stroke();
    for (let i = 0; i < 9; i++) { ctx.fillStyle = i % 4 === 1 ? zone.accent : '#8fa0b6'; ctx.fillRect(52 + i * 22, 196, 14, 9); }
  } else if (kind === 'lockers') {
    for (let i = 0; i < 3; i++) {
      const x = 46 + i * 70;
      ctx.fillStyle = i === 1 ? zone.accent : '#dbe5f0';
      ctx.beginPath(); ctx.roundRect(x, 90, 62, 162, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = INK; for (let k = 0; k < 3; k++) ctx.fillRect(x + 14, 106 + k * 9, 34, 4);
      ctx.beginPath(); ctx.roundRect(x + 44, 168, 7, 22, 3); ctx.fill();
    }
  } else {
    ctx.fillStyle = '#2a2f4d'; ctx.beginPath(); ctx.roundRect(76, 96, 148, 104, 12); ctx.fill(); ctx.stroke();
    ctx.lineWidth = 9; ctx.strokeStyle = '#aebccd';
    for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.moveTo(90, 112 + k * 18); ctx.lineTo(210, 112 + k * 18); ctx.stroke(); }
  }

  // Pol: chuqurlik bo'ylab qiya chiziqli plitalar
  ctx.fillStyle = zone.floor; ctx.fillRect(0, FLOOR_BACK, TILE + 2, FLOOR_FRONT - FLOOR_BACK);
  ctx.save(); ctx.beginPath(); ctx.rect(0, FLOOR_BACK, TILE + 2, FLOOR_FRONT - FLOOR_BACK); ctx.clip();
  ctx.fillStyle = zone.floor2;
  for (let x = -300; x < TILE; x += 150) {
    ctx.beginPath(); ctx.moveTo(x, FLOOR_BACK); ctx.lineTo(x + 75, FLOOR_BACK); ctx.lineTo(x + 75 + SKEW, FLOOR_FRONT); ctx.lineTo(x + SKEW, FLOOR_FRONT); ctx.fill();
  }
  ctx.fillStyle = 'rgba(10,12,30,.22)'; ctx.fillRect(0, FLOOR_BACK, TILE + 2, 9);
  ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(0, 353, TILE + 2, 3);
  ctx.restore();
  ctx.fillStyle = INK; ctx.fillRect(0, FLOOR_BACK - 3, TILE + 2, 5); ctx.fillRect(0, FLOOR_FRONT, TILE + 2, 5);
  ctx.fillStyle = tint(zone.dark, -0.45); ctx.fillRect(0, FLOOR_FRONT + 5, TILE + 2, VIEW_H - FLOOR_FRONT - 5);
}

export class Background {
  constructor() { this.tiles = new Map(); this.scale = 0; }

  setScale(scale) {
    if (Math.abs(scale - this.scale) < 0.01) return;
    this.scale = scale; this.tiles.clear();
    const [c, ctx] = layer(900, 260, scale);
    const g = ctx.createLinearGradient(0, 0, 900, 260);
    g.addColorStop(0, '#120f33'); g.addColorStop(0.5, '#2b1a5c'); g.addColorStop(1, '#120f33');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 900, 260);
    for (let i = 0; i < 190; i++) {
      ctx.fillStyle = ['#fff', '#ffe9b0', '#a9d8ff'][i % 3]; ctx.globalAlpha = 0.35 + ((i * 7) % 10) / 15;
      ctx.beginPath(); ctx.arc((i * 137.5) % 900, (i * 71.3) % 260, 0.8 + (i % 4) * 0.45, 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1;
    for (const [x, y, r, a, b] of [[210, 150, 42, '#ff9d5c', '#c2513f'], [640, 120, 26, '#7de0d0', '#2f8f98']]) {
      ctx.fillStyle = a; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
      ctx.save(); ctx.clip(); ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x + r * 0.45, y + r * 0.35, r, 0, 7); ctx.fill(); ctx.restore();
    }
    this.stars = c;
  }

  tile(zone, kind) {
    const key = zone.wall + kind;
    if (!this.tiles.has(key)) {
      const [c, ctx] = layer(TILE + 2, VIEW_H, this.scale);
      drawTile(ctx, zone, kind);
      this.tiles.set(key, c);
    }
    return this.tiles.get(key);
  }

  /** `zoneAt(x)` dunyo nuqtasidagi bo'lim ranglarini beradi. */
  draw(ctx, camX, viewW, zoneAt) {
    const off = -(((camX * 0.12) % 900) + 900) % 900;
    for (let x = off; x < viewW; x += 900) ctx.drawImage(this.stars, camX + x, 60, 901, 190);
    for (let i = Math.floor(camX / TILE); i * TILE < camX + viewW; i++) {
      const kind = KINDS[((i % KINDS.length) + KINDS.length) % KINDS.length];
      ctx.drawImage(this.tile(zoneAt(i * TILE + TILE / 2), kind), i * TILE, 0, TILE + 2, VIEW_H);
    }
  }
}
