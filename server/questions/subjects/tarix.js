import { num, q, pick, sample } from '../lib.js';

// [voqea, yil, daraja: 1 - mashhur, 2 - o'rtacha, 3 - chuqurroq]
const EVENTS = [
  ["O'zbekiston mustaqilligining e'lon qilinishi", 1991, 1], ["O'zbekiston Konstitutsiyasining qabul qilinishi", 1992, 1],
  ["Amir Temurning tug'ilishi", 1336, 1], ['Amir Temurning vafoti', 1405, 1], ["Alisher Navoiyning tug'ilishi", 1441, 1],
  ["Zahiriddin Muhammad Boburning tug'ilishi", 1483, 1], ["Mirzo Ulug'bekning tug'ilishi", 1394, 1],
  ["Ikkinchi jahon urushining boshlanishi", 1939, 1], ["Ikkinchi jahon urushining tugashi", 1945, 1],
  ["Birinchi jahon urushining boshlanishi", 1914, 1], ["Birinchi jahon urushining tugashi", 1918, 1],
  ["Insonning koinotga birinchi parvozi (Yuriy Gagarin)", 1961, 1], ["Insonning Oyga ilk qadam qo'yishi", 1969, 1],
  ['Kolumbning Amerikaga yetib borishi', 1492, 1], ["O'zbekistonning BMTga a'zo bo'lishi", 1992, 1],
  ["O'zbekiston so'mining (milliy valyuta) muomalaga kiritilishi", 1994, 1], ['Toshkentdagi kuchli zilzila', 1966, 1],
  ['BMTning tashkil topishi', 1945, 1], ['SSSRning tarqalishi', 1991, 1], ['Toshkent metrosining ochilishi', 1977, 1],

  ['Ankara jangi', 1402, 2], ['Panipatdagi birinchi jang (Bobur va Ibrohim Lodi)', 1526, 2], ["Mirzo Ulug'bekning vafoti", 1449, 2],
  ['Alisher Navoiyning vafoti', 1501, 2], ['Boburning vafoti', 1530, 2], ["Amir Temurning Movarounnahr hokimiyatini egallashi", 1370, 2],
  ['Konstantinopolning usmonlilar tomonidan olinishi', 1453, 2], ['Buyuk fransuz inqilobining boshlanishi', 1789, 2],
  ['AQSH Mustaqillik deklaratsiyasining qabul qilinishi', 1776, 2], ['Vaterloo jangi', 1815, 2], ["Rossiyada Oktabr to'ntarishi", 1917, 2],
  ['Berlin devorining qulashi', 1989, 2], ['Berlin devorining qurilishi', 1961, 2], ['Toshkentning Rossiya imperiyasi tomonidan bosib olinishi', 1865, 2],
  ["Buxoro Xalq Sovet Respublikasining tuzilishi", 1920, 2], ["O'zbekiston SSRning tashkil topishi", 1924, 2],
  ['Chingizxonning Buxoroni egallashi', 1220, 2], ['Birinchi sun\'iy Yer yo\'ldoshining uchirilishi', 1957, 2], ['Titanik kemasining cho\'kishi', 1912, 2],
  ['Magna Karta (Buyuk erkinlik xartiyasi)ning imzolanishi', 1215, 2], ["NATOning tashkil topishi", 1949, 2], ['Chernobil halokati', 1986, 2],

  ["Qo'qon xonligining tugatilishi", 1876, 3], ['Xiva xonligining Rossiya protektoratiga aylanishi (Gandimiyon shartnomasi)', 1873, 3],
  ["Turkiston muxtoriyatining e'lon qilinishi", 1917, 3], ['Jizzax qo\'zg\'oloni', 1916, 3], ['Kalka daryosi jangi', 1223, 3],
  ['Vestfaliya sulhining tuzilishi', 1648, 3], ['Kulikovo jangi', 1380, 3],
  ['Puatye jangi (Karl Martell g\'alabasi)', 732, 3], ['Talas jangi', 751, 3], ['Grunvald jangi', 1410, 3], ['Xeystings jangi', 1066, 3],
  ["Hindistonning mustaqillikka erishishi", 1947, 3], ['Meydzi islohotlarining boshlanishi (Yaponiya)', 1868, 3], ['AQSHda fuqarolar urushining boshlanishi', 1861, 3],
  ['Usmonli sultonligining tugatilishi', 1922, 3], ['Xitoy Xalq Respublikasining tashkil topishi', 1949, 3], ["Kuba (Karib) inqirozi", 1962, 3],
  ["Xalqaro Shanxay hamkorlik tashkilotining (SHHT) tuzilishi", 2001, 3], ['Versal sulh shartnomasining imzolanishi', 1919, 3], ['Chaldiron jangi', 1514, 3],
];
const level = (n) => EVENTS.filter((e) => e[2] <= n);
const only = (n) => EVENTS.filter((e) => e[2] === n);
const century = (y) => Math.ceil(y / 100);
const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI'];

const year = (pool) => () => {
  const e = pick(pool);
  const text = `${e[0]} qaysi yilda bo'lgan?`;
  const out = num(text, e[1], { step: pick([1, 2, 3, 5]) });
  // Yil "12 000" ko'rinishida guruhlanmaydi, kelajakdagi yillar esa variantga tushmaydi.
  const max = 2020;
  if (e[1] + 15 > max) return q(text, e[1], sample([1, 2, 3, 4, 5, 7], 3).map((d) => e[1] - d));
  return out;
};
const century_ = (pool) => () => {
  const e = pick(pool), c = century(e[1]);
  const near = [c - 3, c - 2, c - 1, c + 1, c + 2].filter((x) => x > 0 && x <= 21);
  return q(`${e[0]} qaysi asrga to'g'ri keladi?`, `${ROMAN[c]} asr`, sample(near, 3).map((x) => `${ROMAN[x]} asr`));
};
/** Yillari har xil 4 ta voqeadan eng oldingisini yoki eng keyingisini topish. */
const order = (pool) => () => {
  let set;
  do set = sample(pool, 4); while (new Set(set.map((e) => e[1])).size < 4);
  const first = Math.random() < 0.5;
  set.sort((a, b) => (first ? a[1] - b[1] : b[1] - a[1]));
  return { ...q(`Quyidagi voqealardan qaysi biri eng ${first ? 'avval' : "so'nggi"} yuz bergan?`, set[0][0], set.slice(1).map((e) => e[0])), combo: true };
};
const gap = (pool) => () => {
  let a, b;
  do [a, b] = sample(pool, 2); while (a[1] === b[1]);
  if (a[1] > b[1]) [a, b] = [b, a];
  return num(`"${a[0]}" bilan "${b[0]}" orasida necha yil bor?`, b[1] - a[1], { step: pick([1, 2, 5]), near: [b[1] - a[1] + 10, b[1] - a[1] - 10] });
};

export default {
  oson: [year(level(1)), century_(level(1)), order(level(1))],
  ortacha: [year(only(2)), century_(only(2)), order(level(2)), gap(level(1))],
  qiyin: [year(only(3)), order(level(3)), gap(level(2))],
};
