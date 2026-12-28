/** Ovozlar WebAudio orqali yaratiladi, alohida fayl kerak emas. */
let ctx = null;
let muted = localStorage.getItem('ld-muted') === '1';

export const isMuted = () => muted;
export function toggleMute() { muted = !muted; localStorage.setItem('ld-muted', muted ? '1' : '0'); return muted; }

// Brauzer ovozni faqat foydalanuvchi bosgandan keyin yoqishga ruxsat beradi.
addEventListener('pointerdown', () => { ctx ??= new AudioContext(); ctx.resume(); }, { passive: true });

function tone(freq, to, ms, { type = 'square', vol = 0.06, delay = 0 } = {}) {
  if (!ctx || muted) return;
  const t = ctx.currentTime + delay / 1000, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(to, t + ms / 1000);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + ms / 1000);
  o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + ms / 1000);
}

export const sound = {
  click: () => tone(420, 620, 60, { vol: 0.03 }),
  step: () => tone(120, 70, 60, { type: 'triangle', vol: 0.05 }),
  correct: () => [523, 659, 784].forEach((f, i) => tone(f, f, 150, { delay: i * 80, type: 'triangle', vol: 0.12 })),
  door: () => tone(90, 220, 480, { type: 'sawtooth', vol: 0.045 }),
  wrong: () => tone(220, 60, 500, { type: 'sawtooth', vol: 0.1 }),
  roar: () => { tone(130, 38, 900, { type: 'sawtooth', vol: 0.14, delay: 250 }); tone(95, 30, 900, { vol: 0.08, delay: 250 }); },
  heart: () => { tone(70, 45, 110, { type: 'sine', vol: 0.28 }); tone(62, 40, 110, { type: 'sine', vol: 0.2, delay: 160 }); },
  message: () => tone(700, 980, 110, { type: 'sine', vol: 0.07 }),
  win: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, f, 220, { delay: i * 130, type: 'triangle', vol: 0.12 })),
};
