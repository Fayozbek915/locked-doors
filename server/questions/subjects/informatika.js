import { num, pick, q, rnd, sample } from '../lib.js';

const bin = (n) => n.toString(2);
const hex = (n) => n.toString(16).toUpperCase();
/** To'g'ri songa yaqin qiymatlarni boshqa sanoq sistemasida variant qiladi. */
const base = (text, n, show) => q(text, show(n), sample([n - 3, n - 2, n - 1, n + 1, n + 2, n + 3, n + 4].filter((x) => x > 0), 3).map(show));

export default {
  oson: [
    () => { const n = rnd(3, 63); return num(`Ikkilik ${bin(n)} soni o'nlik sanoq sistemasida nechaga teng?`, n, { step: 1 }); },
    () => { const n = rnd(3, 63); return base(`O'nlik ${n} soni ikkilik sanoq sistemasida qanday yoziladi?`, n, bin); },
    () => { const n = rnd(2, 250); return num(`${n} bayt necha bit?`, n * 8, { near: [n * 1024, n * 10, n * 4] }); },
    () => { const n = rnd(2, 60); const [a, b] = pick([['Kilobayt', 'bayt'], ['Megabayt', 'kilobayt'], ['Gigabayt', 'megabayt'], ['Terabayt', 'gigabayt']]); return num(`${n} ${a.toLowerCase()} necha ${b}?`, n * 1024, { near: [n * 1000, n * 8, (n + 1) * 1024] }); },
    () => { const a = rnd(2, 20), b = rnd(2, 9), c = rnd(1, 9); return num(`Python: print(${a} + ${b} * ${c}) nima chiqaradi?`, a + b * c, { near: [(a + b) * c, a + b + c], step: 1 }); },
  ],
  ortacha: [
    () => { const n = rnd(33, 255); return num(`Ikkilik ${bin(n)} soni o'nlik sanoq sistemasida nechaga teng?`, n, { step: pick([1, 2, 4]) }); },
    () => { const n = rnd(17, 255); return base(`O'nlik ${n} soni o'n oltilik sanoq sistemasida qanday yoziladi?`, n, hex); },
    () => { const a = rnd(20, 99), b = rnd(3, 9), op = pick(['%', '//']); return num(`Python: print(${a} ${op} ${b}) nima chiqaradi?`, op === '%' ? a % b : Math.floor(a / b), { near: [op === '%' ? Math.floor(a / b) : a % b], step: 1 }); },
    () => { const n = rnd(4, 15); return num(`Python: print(sum(range(1, ${n}))) nima chiqaradi?`, (n * (n - 1)) / 2, { near: [(n * (n + 1)) / 2, n - 1, n] }); },
    () => { const v = Array.from({ length: 4 }, () => rnd(1, 30)); return num(`Excel: A1=${v[0]}, A2=${v[1]}, A3=${v[2]}, A4=${v[3]}. =SUM(A1:A3) natijasi qancha?`, v[0] + v[1] + v[2], { near: [v[0] + v[2], v[0] + v[1] + v[2] + v[3]] }); },
    () => { const i = rnd(3, 12); return num(`${i} bit yordamida nechta turli qiymatni kodlash mumkin?`, 2 ** i, { near: [2 * i, 2 ** (i - 1), 2 ** i - 1] }); },
  ],
  qiyin: [
    () => { const n = rnd(256, 4000); return base(`O'nlik ${n} soni o'n oltilik sanoq sistemasida qanday yoziladi?`, n, hex); },
    () => { const a = rnd(8, 63), b = rnd(8, 63); return base(`Ikkilik sanoq sistemasida ${bin(a)} + ${bin(b)} = ?`, a + b, bin); },
    () => { const a = rnd(4, 31), b = rnd(4, 31); const [s, f] = pick([['&', (x, y) => x & y], ['|', (x, y) => x | y], ['^', (x, y) => x ^ y]]); return num(`Python: print(${a} ${s} ${b}) nima chiqaradi?`, f(a, b), { near: [a & b, a | b, a ^ b, a + b], step: 1 }); },
    () => { const w = pick([640, 800, 1024, 320, 256]), h = pick([480, 512, 600, 256]), d = pick([8, 16, 24]); return num(`${w}×${h} piksel, rang chuqurligi ${d} bit bo'lgan siqilmagan rasm hajmi necha bayt?`, (w * h * d) / 8, { near: [w * h * d, w * h, (w * h * d) / 4] }); },
    () => { const n = rnd(3, 7), m = rnd(2, 6), k = rnd(1, 9); return num(`Python dasturi nima chiqaradi?\ns = ${k}\nfor i in range(${n}):\n    s += i * ${m}\nprint(s)`, k + (m * n * (n - 1)) / 2, { near: [k + (m * n * (n + 1)) / 2, (m * n * (n - 1)) / 2] }); },
    () => { const p = rnd(5, 12), n = 2 ** p - rnd(0, 2 ** (p - 2)); return num(`${n} ta tartiblangan elementda ikkilik qidiruv eng yomon holatda nechta taqqoslash qiladi?`, Math.floor(Math.log2(n)) + 1, { near: [n / 2], step: 1 }); },
    () => { const p = rnd(17, 30); return num(`/${p} niqobli IPv4 tarmoqda nechta manzilni qurilmalarga berish mumkin?`, 2 ** (32 - p) - 2, { near: [2 ** (32 - p), 2 ** (31 - p) - 2, 2 ** (33 - p) - 2].filter((x) => x > 0) }); },
  ],
};
