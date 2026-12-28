import { fmt, num, pick, q, rnd, sub, sup } from '../lib.js';

const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const comb = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i; return r; };
const signed = (n) => (n < 0 ? `− ${-n}` : `+ ${n}`);

export default {
  oson: [
    () => { const a = rnd(12, 99), b = rnd(12, 99); return num(`${a} + ${b} = ?`, a + b, { near: [a + b + 10, a + b - 10], step: 1 }); },
    () => { const b = rnd(11, 60), a = b + rnd(8, 70); return num(`${a} − ${b} = ?`, a - b, { near: [a - b + 10, a - b - 10], step: 1 }); },
    () => { const a = rnd(3, 12), b = rnd(3, 15); return num(`${a} × ${b} = ?`, a * b, { near: [a * (b + 1), a * (b - 1), (a + 1) * b], step: 2 }); },
    () => { const b = rnd(3, 12), c = rnd(3, 15); return num(`${b * c} : ${b} = ?`, c, { step: 1 }); },
    () => { const a = rnd(5, 60), x = rnd(5, 60); return num(`x + ${a} = ${a + x} bo'lsa, x nechaga teng?`, x, { near: [a + a + x], step: 1 }); },
    () => { const a = rnd(3, 25); return num(`Tomoni ${a} sm bo'lgan kvadratning perimetri nechaga teng?`, 4 * a, { unit: 'sm', near: [a * a, 2 * a, 3 * a] }); },
    () => { const a = rnd(3, 15), b = rnd(3, 15); return num(`Tomonlari ${a} sm va ${b} sm bo'lgan to'g'ri to'rtburchakning yuzi nechaga teng?`, a * b, { unit: 'sm²', near: [2 * (a + b), a + b] }); },
    () => { const p = rnd(3, 20), n = rnd(3, 9); return num(`Bitta daftar ${p * 100} so'm turadi. ${n} ta daftar necha so'm turadi?`, p * 100 * n, { unit: "so'm", step: 100 }); },
  ],
  ortacha: [
    () => { const p = pick([5, 10, 15, 20, 25, 30, 40, 60, 75]), n = rnd(2, 30) * 20; return num(`${n} sonining ${p}% i nechaga teng?`, (n * p) / 100, { near: [n / p, (n * p) / 10] }); },
    () => { const a = rnd(2, 9), x = rnd(2, 15), b = rnd(1, 30); return num(`${a}x + ${b} = ${a * x + b} tenglamada x ni toping.`, x, { near: [a * x], step: 1 }); },
    () => { const a = rnd(2, 9), b = rnd(2, 9), c = rnd(2, 9); return num(`${a} + ${b} × ${c} = ?`, a + b * c, { near: [(a + b) * c], step: 2 }); },
    () => { const a = rnd(11, 30); return num(`${a}² nechaga teng?`, a * a, { near: [a * 2, (a - 1) ** 2, (a + 1) ** 2] }); },
    () => { const a = rnd(6, 40); return num(`√${a * a} nechaga teng?`, a, { step: 1 }); },
    () => { const g = rnd(2, 12), a = rnd(2, 9), b = rnd(2, 9); if (a === b) return num(`${g * a} va ${g * (a + 1)} sonlarining eng katta umumiy bo'luvchisi (EKUB) nechaga teng?`, g, { step: 1 }); return num(`${g * a} va ${g * b} sonlarining eng katta umumiy bo'luvchisi (EKUB) nechaga teng?`, gcd(g * a, g * b), { step: 1 }); },
    () => { const a = rnd(3, 15), b = rnd(3, 15); return num(`${a} va ${b} sonlarining eng kichik umumiy karralisi (EKUK) nechaga teng?`, (a * b) / gcd(a, b), { near: [a * b, a + b, gcd(a, b)] }); },
    () => { const m = rnd(8, 30), d = rnd(1, 6), e = rnd(1, 6); return num(`${m - d}, ${m + d + e} va ${m - e} sonlarining o'rta arifmetigi nechaga teng?`, m, { step: 1 }); },
    () => { const a = rnd(20, 80), b = rnd(20, 80); return num(`Uchburchakning ikki burchagi ${a}° va ${b}°. Uchinchi burchagi necha gradus?`, 180 - a - b, { near: [a + b, 360 - a - b], step: 5 }); },
    () => { const [n, d] = pick([[1, 2], [1, 4], [3, 4], [2, 5], [3, 5], [1, 5], [3, 8], [5, 8], [7, 8]]), k = rnd(2, 15) * d; return num(`${k} sonining ${n}/${d} qismi nechaga teng?`, (k * n) / d, { step: 1 }); },
  ],
  qiyin: [
    () => { const x1 = rnd(-9, 9) || 2, d = rnd(1, 9), x2 = x1 + d; const b = -(x1 + x2), c = x1 * x2; const mid = b === 0 ? '' : ` ${signed(b)}x`.replace(/([+−]) 1x/, '$1 x'); const end = c === 0 ? '' : ` ${signed(c)}`; return num(`x²${mid}${end} = 0 tenglamaning katta ildizini toping.`, x2, { near: [x1, -x2, -x1], step: 1 }); },
    () => { const a = pick([2, 3, 4, 5, 10]), k = rnd(2, a > 5 ? 5 : a > 3 ? 4 : 8), sh = rnd(1, 40); return num(`log${sub(a)} ${fmt(a ** k)} + ${sh} = ?`, k + sh, { near: [a + sh, a ** k + sh], step: 1 }); },
    () => { const a = rnd(1, 12), d = rnd(2, 9), n = rnd(8, 20); return num(`Arifmetik progressiyada a₁ = ${a}, d = ${d}. Uning ${n}-hadi nechaga teng?`, a + d * (n - 1), { near: [a + d * n, a + d * (n - 2)] }); },
    () => { const a = rnd(1, 9), d = rnd(1, 6), n = rnd(5, 12); return num(`Arifmetik progressiyada a₁ = ${a}, d = ${d}. Dastlabki ${n} ta hadi yig'indisini toping.`, (n * (2 * a + d * (n - 1))) / 2, { near: [a + d * (n - 1), n * (a + d)] }); },
    () => { const b = rnd(1, 5), r = rnd(2, 4), n = rnd(4, 6); return num(`Geometrik progressiyada b₁ = ${b}, q = ${r}. Uning ${n}-hadi nechaga teng?`, b * r ** (n - 1), { near: [b * r ** n, b * r ** (n - 2), b + r * (n - 1)] }); },
    () => { const a = rnd(2, 7), n = rnd(2, 4), b = rnd(2, 9), x = rnd(1, 3); return num(`f(x) = ${a}x${sup(n)} + ${b}x bo'lsa, f′(${x}) nechaga teng?`, a * n * x ** (n - 1) + b, { near: [a * x ** n + b * x, a * n * x ** (n - 1), a * x ** (n - 1) + b] }); },
    () => { const n = rnd(5, 12), k = rnd(2, 3); return num(`${n} kishidan ${k} kishini necha xil usulda tanlash mumkin?`, comb(n, k), { near: [n * k, k === 2 ? n * (n - 1) : n * (n - 1) * (n - 2), comb(n - 1, k)] }); },
    () => { const [a, b, c] = pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41]]), k = rnd(1, 6); return num(`To'g'ri burchakli uchburchakning katetlari ${a * k} va ${b * k}. Gipotenuzasi nechaga teng?`, c * k, { near: [(a + b) * k, (b - a) * k], step: 1 }); },
    () => { const x = rnd(2, 15), y = rnd(1, 12), k = rnd(2, 4); return num(`x + y = ${x + y} va ${k}x − y = ${k * x - y} bo'lsa, x nechaga teng?`, x, { near: [y], step: 1 }); },
    () => { const [f, v] = pick([['sin 30°', 0.5], ['cos 60°', 0.5], ['tg 45°', 1], ['sin 90°', 1], ['cos 0°', 1], ['cos 180°', -1], ['sin 270°', -1], ['cos 90°', 0]]), k = rnd(2, 20) * 2, m = rnd(3, 60); return num(`${k} · ${f} + ${m} = ?`, k * v + m, { near: [k + m, m, m - k].filter((n) => n > 0), step: 1 }); },
    () => { const a = rnd(2, 9), n = rnd(3, 9), m = rnd(1, n - 1); const p = n + m; return q(`${a}${sup(n)} · ${a}${sup(m)} ifodani daraja ko'rinishida yozing.`, `${a}${sup(p)}`, [`${a}${sup(n * m === p ? p + 1 : n * m)}`, `${a * a}${sup(p)}`, `${a}${sup(n - m)}`]); },
  ],
};
