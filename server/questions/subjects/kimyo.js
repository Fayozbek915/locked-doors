import { fmt, fromPairs, num, oneOf, pick, q, rnd, sample } from '../lib.js';

// [nomi, belgisi, tartib raqami, nisbiy atom massasi (yaxlitlangan)]
const ELEMENTS = [
  ['Vodorod', 'H', 1, 1], ['Geliy', 'He', 2, 4], ['Litiy', 'Li', 3, 7], ['Berilliy', 'Be', 4, 9], ['Bor', 'B', 5, 11],
  ['Uglerod', 'C', 6, 12], ['Azot', 'N', 7, 14], ['Kislorod', 'O', 8, 16], ['Ftor', 'F', 9, 19], ['Neon', 'Ne', 10, 20],
  ['Natriy', 'Na', 11, 23], ['Magniy', 'Mg', 12, 24], ['Alyuminiy', 'Al', 13, 27], ['Kremniy', 'Si', 14, 28], ['Fosfor', 'P', 15, 31],
  ['Oltingugurt', 'S', 16, 32], ['Xlor', 'Cl', 17, 35.5], ['Argon', 'Ar', 18, 40], ['Kaliy', 'K', 19, 39], ['Kalsiy', 'Ca', 20, 40],
  ['Titan', 'Ti', 22, 48], ['Xrom', 'Cr', 24, 52], ['Marganes', 'Mn', 25, 55], ['Temir', 'Fe', 26, 56], ['Kobalt', 'Co', 27, 59],
  ['Nikel', 'Ni', 28, 59], ['Mis', 'Cu', 29, 64], ['Rux', 'Zn', 30, 65], ['Mishyak', 'As', 33, 75], ['Brom', 'Br', 35, 80],
  ['Kripton', 'Kr', 36, 84], ['Kumush', 'Ag', 47, 108], ['Qalay', 'Sn', 50, 119], ['Yod', 'I', 53, 127], ['Bariy', 'Ba', 56, 137],
  ['Volfram', 'W', 74, 184], ['Platina', 'Pt', 78, 195], ['Oltin', 'Au', 79, 197], ["Simob", 'Hg', 80, 201], ["Qo'rg'oshin", 'Pb', 82, 207], ['Uran', 'U', 92, 238],
];
const METALS = ['Litiy', 'Natriy', 'Kaliy', 'Kalsiy', 'Magniy', 'Alyuminiy', 'Temir', 'Mis', 'Rux', 'Kumush', 'Oltin', 'Simob', "Qo'rg'oshin", 'Qalay', 'Nikel', 'Xrom', 'Titan', 'Platina', 'Bariy', 'Kobalt', 'Volfram'];
const NONMETALS = ['Vodorod', 'Uglerod', 'Azot', 'Kislorod', 'Ftor', 'Fosfor', 'Oltingugurt', 'Xlor', 'Brom', 'Yod'];
const NOBLE = ['Geliy', 'Neon', 'Argon', 'Kripton', 'Ksenon'];

// [formula, nomi, molyar massa, atomlar soni]
const COMPOUNDS = [
  ['H₂O', 'Suv', 18, 3], ['CO₂', 'Karbonat angidrid', 44, 3], ['NaCl', 'Osh tuzi', 58.5, 2], ['H₂SO₄', 'Sulfat kislota', 98, 7],
  ['HCl', 'Xlorid kislota', 36.5, 2], ['HNO₃', 'Nitrat kislota', 63, 5], ['NaOH', "Natriy gidroksid", 40, 3], ['CaCO₃', 'Kalsiy karbonat', 100, 5],
  ['NH₃', 'Ammiak', 17, 4], ['CH₄', 'Metan', 16, 5], ['CaO', "So'ndirilmagan ohak", 56, 2], ['Ca(OH)₂', "So'ndirilgan ohak", 74, 5],
  ['H₃PO₄', 'Fosfat kislota', 98, 8], ['KOH', 'Kaliy gidroksid', 56, 3], ['SO₂', 'Sulfit angidrid', 64, 3], ['Al₂O₃', 'Alyuminiy oksid', 102, 5],
  ['Fe₂O₃', 'Temir (III) oksid', 160, 5], ['CO', 'Is gazi', 28, 2], ['C₂H₅OH', 'Etil spirti', 46, 9], ['C₆H₁₂O₆', 'Glyukoza', 180, 24],
  ['NaHCO₃', 'Ichimlik sodasi', 84, 6], ['KMnO₄', 'Kaliy permanganat', 158, 6], ['H₂S', 'Vodorod sulfid', 34, 3], ['MgO', 'Magniy oksid', 40, 2],
  ['CuSO₄', 'Mis (II) sulfat', 160, 6], ['H₂O₂', 'Vodorod peroksid', 34, 4],
];
const GASES = [['O₂', 'kislorod', 32], ['N₂', 'azot', 28], ['H₂', 'vodorod', 2], ['CO₂', 'karbonat angidrid', 44], ['CH₄', 'metan', 16], ['NH₃', 'ammiak', 17]];
const EASY = ELEMENTS.filter((e) => e[2] <= 20 || ['Fe', 'Cu', 'Zn', 'Ag', 'Au', 'Hg', 'Pb', 'I'].includes(e[1]));

export default {
  oson: [
    () => fromPairs(EASY, (n) => `${n} elementining kimyoviy belgisi qaysi?`),
    () => fromPairs(EASY, (s) => `"${s}" belgisi qaysi elementga tegishli?`, 1, 0),
    () => oneOf('Quyidagilardan qaysi biri metall?', METALS, NONMETALS),
    () => oneOf('Quyidagilardan qaysi biri metallmas?', NONMETALS, METALS),
    () => oneOf("Quyidagilardan qaysi biri inert (nodir) gaz?", NOBLE, [...METALS, ...NONMETALS]),
    () => fromPairs(COMPOUNDS.slice(0, 13), (f) => `${f} formulasi qaysi moddaga tegishli?`),
    () => { const c = pick(COMPOUNDS); return num(`Bitta ${c[0]} molekulasi (formula birligi)da jami nechta atom bor?`, c[3], { step: 1 }); },
  ],
  ortacha: [
    () => { const e = pick(ELEMENTS); return num(`${e[0]} (${e[1]}) elementining davriy jadvaldagi tartib raqami nechchi?`, e[2], { step: 1 }); },
    () => fromPairs(COMPOUNDS, (n) => `"${n}" moddasining formulasi qaysi?`, 1, 0),
    () => { const c = pick(COMPOUNDS); return num(`${c[0]} ning molyar massasi qancha?`, c[2], { unit: 'g/mol', step: 4 }); },
    () => { const c = pick(COMPOUNDS), n = rnd(2, 12); return num(`${n} mol ${c[0]} ning massasi qancha?`, c[2] * n, { unit: 'g', near: [c[2] + n, c[2] * (n + 1), c[2] * (n - 1)] }); },
    () => { const e = pick(ELEMENTS.filter((x) => x[2] > 2 && Number.isInteger(x[3]))); const a = e[3] + rnd(0, 2); return num(`${e[1]}-${a} izotopi yadrosida nechta neytron bor? (Z = ${e[2]})`, a - e[2], { near: [e[2], a], step: 1 }); },
    () => { const [a, b, c, d] = sample(ELEMENTS, 4).sort((x, y) => y[2] - x[2]); return { ...q('Qaysi element atomida elektronlar soni eng ko\'p?', a[0], [b[0], c[0], d[0]]), combo: true }; },
  ],
  qiyin: [
    () => { const [f, name, M] = pick(GASES), n = rnd(1, 20) / 2; return num(`Normal sharoitda ${fmt(M * n)} g ${name} (${f}) qancha hajmni egallaydi?`, 22.4 * n, { unit: 'l', near: [22.4 / n, M * n, 11.2 * n] }); },
    () => { const s = rnd(1, 12) * 5, total = rnd(2, 10) * 50; return num(`${total} g ${s}% li eritmada necha gramm erigan modda bor?`, (total * s) / 100, { unit: 'g', near: [total - (total * s) / 100, total / s] }); },
    () => { const salt = rnd(1, 8) * 10, pct = pick([10, 20, 25, 40, 50]); const water = (salt * 100) / pct - salt; return num(`${salt} g tuz ${fmt(water)} g suvda eritildi. Eritmaning foiz konsentratsiyasi qancha?`, pct, { unit: '%', near: [(salt / water) * 100], step: 5 }); },
    () => { const c = pick(COMPOUNDS), n = rnd(2, 20) / 4; return num(`${fmt(c[2] * n)} g ${c[0]} necha mol bo'ladi?`, n, { unit: 'mol', near: [1 / n, n * 2, n / 2], step: 0.25 }); },
    () => { const n = rnd(1, 20) / 2, V = pick([0.5, 1, 2, 4, 5]); return num(`${fmt(V)} l eritmada ${fmt(n)} mol modda erigan. Molyar konsentratsiyasi qancha?`, n / V, { unit: 'mol/l', near: [n * V, n + V] }); },
    () => { const [f, el, p] = pick([['H₂O', 'kislorod', 88.9], ['CO₂', 'uglerod', 27.3], ['CaCO₃', 'kalsiy', 40], ['NaOH', 'natriy', 57.5], ['CH₄', 'uglerod', 75], ['SO₂', 'oltingugurt', 50], ['Fe₂O₃', 'temir', 70], ['NH₃', 'azot', 82.4], ['MgO', 'magniy', 60], ['CuSO₄', 'mis', 40], ['CaO', 'kalsiy', 71.4], ['Al₂O₃', 'alyuminiy', 52.9]]); return num(`${f} tarkibida ${el}ning massa ulushi qancha?`, p, { unit: '%', near: [100 - p], step: 8 }); },
    () => { const [f, el, o] = pick([['H₂SO₄', 'S', '+6'], ['KMnO₄', 'Mn', '+7'], ['HNO₃', 'N', '+5'], ['NH₃', 'N', '−3'], ['H₂S', 'S', '−2'], ['SO₂', 'S', '+4'], ['K₂Cr₂O₇', 'Cr', '+6'], ['H₃PO₄', 'P', '+5'], ['CO₂', 'C', '+4'], ['CO', 'C', '+2'], ['HClO₄', 'Cl', '+7'], ['Fe₂O₃', 'Fe', '+3'], ['CH₄', 'C', '−4'], ['MnO₂', 'Mn', '+4'], ['NO₂', 'N', '+4'], ['HClO', 'Cl', '+1']]); return q(`${f} birikmasida ${el} ning oksidlanish darajasi qancha?`, o, sample(['+1', '+2', '+3', '+4', '+5', '+6', '+7', '−1', '−2', '−3', '−4'].filter((x) => x !== o), 3)); },
    () => { const n = rnd(1, 30); return num(`Alkan molekulasida ${n} ta uglerod atomi bor. Vodorod atomlari soni nechta?`, 2 * n + 2, { near: [2 * n, 2 * n - 2, 2 * n + 1], step: 2 }); },
  ],
};
