import { num, oneOf, pick, q, rnd, sample } from '../lib.js';

const DAYS = ['dushanba', 'seshanba', 'chorshanba', 'payshanba', 'juma', 'shanba', 'yakshanba'];
const NAMES = ['Ali', 'Vali', 'Nodira', 'Jasur', 'Laylo', 'Bekzod', 'Malika', 'Sardor', 'Zuhra', 'Temur', 'Dilnoza', 'Otabek'];
const GROUPS = {
  meva: ['olma', 'nok', 'uzum', 'anor', 'gilos', 'shaftoli', 'anjir'],
  hayvon: ["bo'ri", 'tulki', 'sher', 'ayiq', 'quyon', 'fil', 'ot'],
  transport: ['avtobus', 'poyezd', 'samolyot', 'kema', 'velosiped', 'tramvay'],
  'kiyim': ["ko'ylak", 'shim', 'palto', 'kurtka', 'yubka', 'kostyum'],
  'cholg\'u asbobi': ['dutor', 'rubob', 'doira', 'skripka', 'gitara', 'pianino'],
  'oshxona anjomi': ['qozon', 'tova', 'kosa', 'qoshiq', "cho'mich", 'choynak'],
};
const seq = (arr, next, opts) => num(`Qatorni davom ettiring: ${arr.join(', ')}, ?`, next, opts);
const LAT = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const shift = (w, k) => [...w].map((c) => LAT[(LAT.indexOf(c) + k + 26) % 26]).join('');
const FAKE = ['zumlar', 'tiklar', 'borlar', 'nuklar', 'mirtlar', 'pavlar', 'dallar', 'shoklar', 'velmalar', 'gurdlar'];

export default {
  oson: [
    () => { const a = rnd(1, 30), d = rnd(2, 12); return seq([0, 1, 2, 3].map((i) => a + i * d), a + 4 * d, { step: 1, near: [a + 5 * d] }); },
    () => { const d = rnd(2, 9), a = 5 * d + rnd(1, 40); return seq([0, 1, 2, 3].map((i) => a - i * d), a - 4 * d, { step: 1 }); },
    () => { const [g, h] = sample(Object.keys(GROUPS), 2); return { ...oneOf('Qaysi so\'z ortiqcha?', GROUPS[h], []), wrong: sample(GROUPS[g], 3), combo: true }; },
    () => { const i = rnd(0, 6), k = rnd(2, 20); return q(`Bugun ${DAYS[i]}. ${k} kundan keyin qaysi kun bo'ladi?`, DAYS[(i + k) % 7], sample(DAYS.filter((_, j) => j !== (i + k) % 7), 3)); },
    () => { const [a, b, c] = sample(NAMES, 3); const tall = Math.random() < 0.5; return q(`${a} ${b}dan baland, ${b} ${c}dan baland. Eng ${tall ? 'baland' : 'past'} kim?`, tall ? a : c, [tall ? c : a, b, 'Aniqlab bo\'lmaydi']); },
    () => { const n = rnd(3, 12), l = pick([['tovuq', 2], ['mushuk', 4], ["o'rgimchak", 8], ['chumoli', 6]]), m = rnd(2, 9); return num(`${n} ta ${l[0]} va ${m} ta kaptarning jami nechta oyog'i bor?`, n * l[1] + m * 2, { step: 2, near: [n + m] }); },
  ],
  ortacha: [
    () => { const a = rnd(1, 6), r = rnd(2, 4); return seq([0, 1, 2, 3].map((i) => a * r ** i), a * r ** 4, { near: [a * r ** 3 * 2, a * r ** 3 + a * r ** 2] }); },
    () => { const a = rnd(1, 9), b = rnd(1, 9); const s = [a, b]; while (s.length < 7) s.push(s.at(-1) + s.at(-2)); return seq(s.slice(0, 6), s[6], { step: 1, near: [s[5] * 2 - s[4]] }); },
    () => { const a = rnd(1, 20), d = rnd(1, 5); const s = [a]; for (let i = 1; i < 6; i++) s.push(s.at(-1) + d * i); return seq(s.slice(0, 5), s[5], { step: 1, near: [s[4] + 4 * d] }); },
    () => { const [x, y] = sample(NAMES, 2), age = rnd(6, 15), k = rnd(2, 4), t = rnd(2, 10); return num(`${x} ${age} yoshda, ${y} undan ${k} marta katta. ${t} yildan keyin ${y} necha yoshda bo'ladi?`, age * k + t, { near: [(age + t) * k, age * k], step: 1 }); },
    () => { const w = Array.from({ length: 3 }, () => LAT[rnd(0, 20)]).join(''), v = Array.from({ length: 3 }, () => LAT[rnd(0, 20)]).join(''), k = rnd(1, 4); return q(`Lotin alifbosida ${w} → ${shift(w, k)} bo'lsa, ${v} → ?`, shift(v, k), [shift(v, k + 1), shift(v, k - 1), shift(v, k + 2)]); },
    () => { const n = rnd(3, 9), t = rnd(2, 9); return num(`${n} ta mushuk ${n} ta sichqonni ${t} daqiqada tutadi. ${n * 10} ta mushuk ${n * 10} ta sichqonni necha daqiqada tutadi?`, t, { near: [t * 10, n * 10], step: 1 }); },
    () => { const p = rnd(4, 14); return num(`${p} kishi uchrashib, har biri boshqalar bilan bir martadan qo'l berib ko'rishdi. Jami nechta qo'l berish bo'ldi?`, (p * (p - 1)) / 2, { near: [p * (p - 1), p * p, p] }); },
  ],
  qiyin: [
    () => { const h = rnd(1, 11), m = pick([0, 10, 20, 30, 40, 50]); let a = Math.abs(30 * h - 5.5 * m); if (a > 180) a = 360 - a; return num(`Soat ${h}:${String(m).padStart(2, '0')} da soat va minut millari orasidagi kichik burchak necha gradus?`, a, { unit: '°', step: 5, near: [180 - a, Math.abs(30 * h - 6 * m)].filter((x) => x > 0 && x <= 180) }); },
    () => { const [a, b, x, d] = [rnd(1, 20), rnd(30, 60), rnd(2, 6), rnd(2, 6)]; return seq([a, b, a + x, b - d, a + 2 * x, b - 2 * d], a + 3 * x, { step: 1, near: [b - 3 * d] }); },
    () => { const k = rnd(1, 4), s = rnd(1, 6), add = rnd(0, 9); return seq([0, 1, 2, 3, 4].map((i) => k * (s + i) ** 2 + add), k * (s + 5) ** 2 + add, { near: [k * (s + 6) ** 2 + add, k * (s + 5) ** 2 + add + k] }); },
    () => { const [a, b, r] = pick([[3, 6, 2], [4, 12, 3], [6, 12, 4], [10, 15, 6], [12, 24, 8], [20, 30, 12], [5, 20, 4], [12, 36, 9]]), [x, y] = sample(NAMES, 2); return num(`${x} ishni ${a} soatda, ${y} esa ${b} soatda bajaradi. Birga necha soatda bajarishadi?`, r, { unit: 'soat', near: [a + b, (a + b) / 2, b - a], step: 1 }); },
    () => { const [a, b, c] = sample(FAKE, 3); const v = pick([
      [`Barcha ${a} ${b}dir. Barcha ${b} ${c}dir.`, `Barcha ${a} ${c}dir`, [`Barcha ${c} ${a}dir`, `Hech bir ${a.replace(/lar$/, '')} ${c} qatoriga kirmaydi`, `Barcha ${b} ${a}dir`]],
      [`Barcha ${a} ${b}dir. Hech bir ${b.replace(/lar$/, '')} ${c} qatoriga kirmaydi.`, `Hech bir ${a.replace(/lar$/, '')} ${c} qatoriga kirmaydi`, [`Barcha ${a} ${c}dir`, `Ba'zi ${a} ${c}dir`, `Barcha ${b} ${a}dir`]],
    ]); return q(`${v[0]} Qaysi xulosa aniq to'g'ri?`, v[1], v[2]); },
    () => { const son = rnd(8, 15), k = rnd(3, 4), t = son * (k - 2); return num(`Ota o'g'lidan ${k} marta katta. ${t} yildan keyin u o'g'lidan 2 marta katta bo'ladi. O'g'il hozir necha yoshda?`, son, { near: [t, son * 2], step: 1 }); },
    () => { const n = rnd(3, 8); const c = rnd(2, 5); return num(`Qutida ${c} xil rangda, har biridan ${n + 3} tadan shar bor. Kamida ${n > 4 ? 3 : 2} tasi bir xil rangda bo'lishi uchun, qaramasdan eng kami nechta shar olish kerak?`, c * ((n > 4 ? 3 : 2) - 1) + 1, { step: 1, near: [c * 2, n + 3] }); },
    () => { const L = rnd(10, 40), u = rnd(3, 6), d = rnd(1, u - 1); const H = d + (u - d) * L; return num(`Shilliqqurt ${H} m ustunga chiqmoqda: kunduzi ${u} m ko'tariladi, kechasi ${d} m sirg'alib tushadi. Nechanchi kuni tepaga yetadi?`, L, { near: [Math.ceil(H / (u - d)), Math.ceil(H / u)], step: 1 }); },
  ],
};
