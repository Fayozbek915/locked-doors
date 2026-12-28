/** Uchqun, yulduzcha va konfettilar. */
import { INK } from './palette.js';

const r = (a, b) => a + Math.random() * (b - a);

export class Particles {
  constructor() { this.list = []; }

  burst(x, y, n, colors, { speed = 320, up = 120, gravity = 700, life = 0.9, size = 7, shape = 'star' } = {}) {
    for (let i = 0; i < n; i++) {
      const a = r(0, Math.PI * 2), v = r(0.25, 1) * speed;
      this.list.push({
        x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - up, g: gravity, life: r(0.6, 1) * life, age: 0,
        size: r(0.5, 1.2) * size, color: colors[i % colors.length], rot: r(0, 6), spin: r(-9, 9), shape,
      });
    }
  }

  update(dt) {
    for (const p of this.list) {
      p.age += dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.spin * dt;
    }
    this.list = this.list.filter((p) => p.age < p.life);
  }

  draw(ctx) {
    for (const p of this.list) {
      ctx.save();
      ctx.translate(p.x, p.y); ctx.rotate(p.rot);
      ctx.globalAlpha = Math.min(1, (1 - p.age / p.life) * 2.2);
      ctx.fillStyle = p.color;
      if (p.shape === 'star') {
        ctx.beginPath();
        for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, q = i % 2 ? p.size * 0.4 : p.size; ctx.lineTo(Math.cos(a) * q, Math.sin(a) * q); }
        ctx.closePath(); ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.fill(); ctx.stroke();
      } else ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.66);
      ctx.restore();
    }
  }
}
