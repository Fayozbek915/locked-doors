/** Sahnadagi umumiy o'lchamlar va ranglar. */
export const INK = '#15172b';

/** Ko'rinish balandligi (dunyo birligida). Hamma narsa shunga nisbatan masshtablanadi. */
export const VIEW_H = 440;
/** Orqa devor tepasi, polning orqa va old chetlari. */
export const WALL_TOP = 44, FLOOR_BACK = 300, FLOOR_FRONT = 412;
/** Koridor chuqurligi ekranda shuncha chapga siljiydi (qiya proyeksiya). */
export const SKEW = 130;
/** Eshiklar orasidagi masofa va personaj eshikdan qancha oldin to'xtashi. */
export const DOOR_GAP = 900, STOP_BEFORE = 96;

/** Har 5 ta eshikda stansiyaning yangi bo'limi boshlanadi. */
export const ZONES = [
  { wall: '#7f9cbd', panel: '#95b1cf', dark: '#4e6786', floor: '#53688a', floor2: '#485b7a', accent: '#ffc928', door: '#c9d5e3' },
  { wall: '#6fae9b', panel: '#87c4b1', dark: '#3f7264', floor: '#4a7a6d', floor2: '#406b5f', accent: '#ff8a5c', door: '#d3e6dc' },
  { wall: '#c98f62', panel: '#dda87c', dark: '#8a5a37', floor: '#80573b', floor2: '#704b32', accent: '#5fe0e6', door: '#ecdccb' },
  { wall: '#9080c4', panel: '#a798da', dark: '#594a8a', floor: '#5d4f91', floor2: '#514480', accent: '#ff6fb5', door: '#dcd6ee' },
];
export const zoneOf = (door) => ZONES[(((Math.floor((door - 1) / 5) % 4) + 4) % 4)];

/** Rangni qoraytirish (k < 0) yoki oqartirish (k > 0). */
export function tint(hex, k) {
  const n = parseInt(hex.slice(1), 16);
  const f = (c) => Math.round(k < 0 ? c * (1 + k) : c + (255 - c) * k);
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
}
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
export const easeOut = (t) => 1 - (1 - t) ** 3;
