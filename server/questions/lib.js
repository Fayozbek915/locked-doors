/** Savol generatorlari uchun umumiy yordamchilar. */
export const rnd = (min, max) => min + Math.floor(Math.random() * (max - min + 1));
export const pick = (arr) => arr[rnd(0, arr.length - 1)];

export function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = rnd(0, i);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export const sample = (arr, n) => shuffle(arr).slice(0, n);

/** Sonni o'zbekcha yozuvda chiqaradi: 2.5 -> "2,5", 12000 -> "12 000". */
export function fmt(n) {
  const [int, frac] = String(Math.round(n * 1000) / 1000).split('.');
  const abs = int.replace('-', '');
  const grouped = abs.length > 4 ? abs.replace(/\B(?=(\d{3})+$)/g, ' ') : abs;
  return (n < 0 ? '−' : '') + grouped + (frac ? `,${frac}` : '');
}

const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
export const sup = (n) => String(n).split('').map((c) => SUP[c]).join('');

const SUBS = '₀₁₂₃₄₅₆₇₈₉';
export const sub = (n) => String(n).split('').map((c) => SUBS[c]).join('');

/** Matnli savol: to'g'ri javob + noto'g'ri variantlar. */
export const q = (text, correct, wrong) => ({ text, correct: String(correct), wrong: wrong.map(String) });

/**
 * Sonli savol. `near` - o'yinchi adashib topishi mumkin bo'lgan qiymatlar,
 * yetmaganlari to'g'ri javobga yaqin sonlar bilan to'ldiriladi.
 */
export function num(text, correct, { unit = '', near = [], step } = {}) {
  const show = (v) => fmt(v) + (unit && !'%°'.includes(unit) ? ' ' : '') + unit;
  const s = step ?? (Number.isInteger(correct) ? Math.max(1, Math.round(Math.abs(correct) * 0.1)) : Math.abs(correct) * 0.2);
  const ok = (v) => Number.isFinite(v) && (correct < 0 || v >= 0) && (correct === 0 || v !== 0);
  // Butun javob yonida 13,333 kabi son turib qolsa, u noto'g'riligi darrov bilinadi.
  const plausible = (v) => Number.isInteger(correct) ? Number.isInteger(v) : Math.abs(v * 100 - Math.round(v * 100)) < 1e-6;
  const wrong = [];
  const add = (v) => {
    if (ok(v) && show(v) !== show(correct) && !wrong.includes(show(v)) && wrong.length < 3) wrong.push(show(v));
  };
  shuffle(near.filter(plausible)).slice(0, 2).forEach(add);
  for (const k of shuffle([-3, -2, -1, 1, 2, 3])) add(correct + k * s);
  for (let k = 4; wrong.length < 3; k++) add(correct + k * s);
  return { text, correct: show(correct), wrong };
}

/**
 * "Qaysi biri ... ?" savoli: to'g'risi bitta guruhdan, qolganlari boshqalaridan.
 * Variantlar to'plami savolning bir qismi, shuning uchun `combo: true`.
 */
export const oneOf = (text, right, others) => ({ ...q(text, pick(right), sample(others, 3)), combo: true });

/** Jadvaldagi juftlikdan savol: [kalit, qiymat] -> "kalit" bo'yicha qiymatni topish. */
export function fromPairs(pairs, ask, from = 0, to = 1) {
  const row = pick(pairs);
  const pool = [...new Set(pairs.map((p) => p[to]))].filter((v) => v !== row[to]);
  // Bitta kalitga bir nechta to'g'ri qiymat mos kelsa, ular variantlarga tushmasin.
  const alsoRight = new Set(pairs.filter((p) => p[from] === row[from]).map((p) => p[to]));
  return q(ask(row[from]), row[to], sample(pool.filter((v) => !alsoRight.has(v)), 3));
}
