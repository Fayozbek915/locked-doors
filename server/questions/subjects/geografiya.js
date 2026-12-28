import { num, oneOf, pick, q, rnd, sample } from '../lib.js';

// [davlat, poytaxt, qit'a, daraja]
const C = [
  ["O'zbekiston", 'Toshkent', 'Osiyo', 1], ["Qozog'iston", 'Ostona', 'Osiyo', 1], ["Qirg'iziston", 'Bishkek', 'Osiyo', 1], ['Tojikiston', 'Dushanbe', 'Osiyo', 1],
  ['Turkmaniston', 'Ashxobod', 'Osiyo', 1], ["Afg'oniston", 'Kobul', 'Osiyo', 1], ['Turkiya', 'Anqara', 'Osiyo', 1], ['Xitoy', 'Pekin', 'Osiyo', 1],
  ['Yaponiya', 'Tokio', 'Osiyo', 1], ['Janubiy Koreya', 'Seul', 'Osiyo', 1], ['Hindiston', 'Nyu-Dehli', 'Osiyo', 1], ['Eron', 'Tehron', 'Osiyo', 1],
  ['Rossiya', 'Moskva', 'Yevropa', 1], ['Germaniya', 'Berlin', 'Yevropa', 1], ['Fransiya', 'Parij', 'Yevropa', 1], ['Italiya', 'Rim', 'Yevropa', 1],
  ['Ispaniya', 'Madrid', 'Yevropa', 1], ['Buyuk Britaniya', 'London', 'Yevropa', 1], ['Ukraina', 'Kiyev', 'Yevropa', 1], ['Polsha', 'Varshava', 'Yevropa', 1],
  ['Misr', 'Qohira', 'Afrika', 1], ['AQSH', 'Vashington', 'Shimoliy Amerika', 1], ['Saudiya Arabistoni', 'Ar-Riyod', 'Osiyo', 1], ['Gretsiya', 'Afina', 'Yevropa', 1],

  ['Pokiston', 'Islomobod', 'Osiyo', 2], ['Indoneziya', 'Jakarta', 'Osiyo', 2], ['Tailand', 'Bangkok', 'Osiyo', 2], ['Vyetnam', 'Hanoy', 'Osiyo', 2], ['Iroq', "Bag'dod", 'Osiyo', 2],
  ['Suriya', 'Damashq', 'Osiyo', 2], ["Mo'g'uliston", 'Ulan-Bator', 'Osiyo', 2], ['Malayziya', 'Kuala-Lumpur', 'Osiyo', 2], ['Filippin', 'Manila', 'Osiyo', 2],
  ['Ozarbayjon', 'Boku', 'Osiyo', 2], ['Gruziya', 'Tbilisi', 'Osiyo', 2], ['Armaniston', 'Yerevan', 'Osiyo', 2], ['Livan', 'Bayrut', 'Osiyo', 2], ['Qatar', 'Doha', 'Osiyo', 2],
  ['Portugaliya', 'Lissabon', 'Yevropa', 2], ['Niderlandiya', 'Amsterdam', 'Yevropa', 2], ['Belgiya', 'Bryussel', 'Yevropa', 2], ['Avstriya', 'Vena', 'Yevropa', 2],
  ['Shveytsariya', 'Bern', 'Yevropa', 2], ['Shvetsiya', 'Stokgolm', 'Yevropa', 2], ['Norvegiya', 'Oslo', 'Yevropa', 2], ['Finlandiya', 'Xelsinki', 'Yevropa', 2],
  ['Daniya', 'Kopengagen', 'Yevropa', 2], ['Chexiya', 'Praga', 'Yevropa', 2], ['Vengriya', 'Budapesht', 'Yevropa', 2], ['Ruminiya', 'Buxarest', 'Yevropa', 2],
  ['Bolgariya', 'Sofiya', 'Yevropa', 2], ['Serbiya', 'Belgrad', 'Yevropa', 2], ['Irlandiya', 'Dublin', 'Yevropa', 2], ['Belarus', 'Minsk', 'Yevropa', 2],
  ['Marokash', 'Rabot', 'Afrika', 2], ['Jazoir', 'Jazoir shahri', 'Afrika', 2], ['Tunis', 'Tunis shahri', 'Afrika', 2], ['Keniya', 'Nayrobi', 'Afrika', 2],
  ['Kanada', 'Ottava', 'Shimoliy Amerika', 2], ['Meksika', 'Mexiko', 'Shimoliy Amerika', 2], ['Kuba', 'Gavana', 'Shimoliy Amerika', 2],
  ['Braziliya', 'Brazilia', 'Janubiy Amerika', 2], ['Argentina', 'Buenos-Ayres', 'Janubiy Amerika', 2], ['Chili', 'Santyago', 'Janubiy Amerika', 2],

  ['Nepal', 'Katmandu', 'Osiyo', 3], ['Bangladesh', 'Dakka', 'Osiyo', 3], ['Myanma', 'Naypyido', 'Osiyo', 3], ['Laos', 'Vyentyan', 'Osiyo', 3], ['Kambodja', 'Pnompen', 'Osiyo', 3],
  ['Butan', 'Tximpxu', 'Osiyo', 3], ['Ummon', 'Maskat', 'Osiyo', 3], ['Iordaniya', 'Ammon', 'Osiyo', 3], ['Bahrayn', 'Manama', 'Osiyo', 3],
  ['Estoniya', 'Tallin', 'Yevropa', 3], ['Latviya', 'Riga', 'Yevropa', 3], ['Litva', 'Vilnyus', 'Yevropa', 3], ['Slovakiya', 'Bratislava', 'Yevropa', 3],
  ['Sloveniya', 'Lyublyana', 'Yevropa', 3], ['Xorvatiya', 'Zagreb', 'Yevropa', 3], ['Albaniya', 'Tirana', 'Yevropa', 3], ['Islandiya', 'Reykyavik', 'Yevropa', 3], ['Moldova', 'Kishinyov', 'Yevropa', 3],
  ['Nigeriya', 'Abuja', 'Afrika', 3], ['Efiopiya', 'Addis-Abeba', 'Afrika', 3], ['Gana', 'Akkra', 'Afrika', 3], ['Senegal', 'Dakar', 'Afrika', 3], ['Sudan', 'Xartum', 'Afrika', 3],
  ['Liviya', 'Tripoli', 'Afrika', 3], ['Angola', 'Luanda', 'Afrika', 3], ['Zambiya', 'Lusaka', 'Afrika', 3], ['Zimbabve', 'Xarare', 'Afrika', 3], ['Madagaskar', 'Antananarivu', 'Afrika', 3], ['Somali', 'Mogadisho', 'Afrika', 3],
  ['Peru', 'Lima', 'Janubiy Amerika', 3], ['Kolumbiya', 'Bogota', 'Janubiy Amerika', 3], ['Venesuela', 'Karakas', 'Janubiy Amerika', 3], ['Ekvador', 'Kito', 'Janubiy Amerika', 3],
  ['Urugvay', 'Montevideo', 'Janubiy Amerika', 3], ['Paragvay', 'Asunson', 'Janubiy Amerika', 3], ['Yamayka', 'Kingston', 'Shimoliy Amerika', 3], ['Panama', 'Panama shahri', 'Shimoliy Amerika', 3],
  ['Avstraliya', 'Kanberra', 'Okeaniya', 3], ['Yangi Zelandiya', 'Vellington', 'Okeaniya', 3], ['Fiji', 'Suva', 'Okeaniya', 3],
];
// Ikki qit'ada joylashgan davlatlar qit'a haqidagi savollarda ishtirok etmaydi.
const TWO = new Set(['Turkiya', 'Rossiya', "Qozog'iston", 'Misr', 'Ozarbayjon', 'Gruziya', 'Armaniston', 'Indoneziya', 'Panama']);

// Maydoni, ming km² (yaxlitlangan, farqi aniq bo'lganlar)
const AREA = [
  ['Rossiya', 17098], ['Kanada', 9985], ['Braziliya', 8516], ['Avstraliya', 7741], ['Hindiston', 3287], ['Argentina', 2780], ["Qozog'iston", 2725], ['Jazoir', 2382],
  ['Saudiya Arabistoni', 2150], ['Meksika', 1964], ['Indoneziya', 1905], ['Eron', 1648], ["Mo'g'uliston", 1564], ['Misr', 1002], ['Nigeriya', 924], ['Pokiston', 796],
  ['Turkiya', 784], ['Ukraina', 604], ['Fransiya', 552], ['Ispaniya', 506], ["O'zbekiston", 449], ['Yaponiya', 378], ['Germaniya', 358], ['Polsha', 313], ['Italiya', 301],
  ["Qirg'iziston", 200], ['Tojikiston', 143], ['Gretsiya', 132], ['Portugaliya', 92], ['Niderlandiya', 42], ['Belgiya', 31], ['Qatar', 12],
];
// Poytaxti davlat nomini takrorlaydiganlar ("Tunis shahri") poytaxt savoliga yaramaydi.
const named = (rows) => rows.filter((c) => !c[1].includes('shahri'));
const upTo = (n) => C.filter((c) => c[3] <= n);
const only = (n) => C.filter((c) => c[3] === n);

const capital = (rows) => () => { const c = pick(rows); return q(`${c[0]} davlatining poytaxti qaysi shahar?`, c[1], sample(rows.filter((x) => x !== c), 3).map((x) => x[1])); };
const country = (rows) => () => { const c = pick(rows); return q(`${c[1]} qaysi davlatning poytaxti?`, c[0], sample(rows.filter((x) => x !== c), 3).map((x) => x[0])); };
const continent = (rows) => () => {
  const ok = rows.filter((c) => !TWO.has(c[0]));
  const k = pick([...new Set(ok.map((c) => c[2]))]);
  return oneOf(`Quyidagi davlatlardan qaysi biri ${k} qit'asida joylashgan?`.replace("Okeaniya qit'asida", 'Okeaniyada'), ok.filter((c) => c[2] === k).map((c) => c[0]), ok.filter((c) => c[2] !== k).map((c) => c[0]));
};
const area = (big) => () => {
  let s;
  do s = sample(AREA, 4).sort((a, b) => (big ? b[1] - a[1] : a[1] - b[1])); while (Math.max(s[0][1], s[1][1]) / Math.min(s[0][1], s[1][1]) < 1.15);
  return { ...q(`Quyidagi davlatlardan qaysi birining maydoni eng ${big ? 'katta' : 'kichik'}?`, s[0][0], s.slice(1).map((x) => x[0])), combo: true };
};

export default {
  oson: [capital(named(only(1))), country(named(only(1))), continent(only(1).concat(only(2)))],
  ortacha: [capital(named(only(2))), country(named(only(2))), continent(upTo(3)), area(true)],
  qiyin: [
    capital(named(only(3))), country(named(only(3))), area(false),
    () => { const t = rnd(12, 34), h = rnd(1, 6); return num(`Tog' etagida harorat ${t} °C. ${h * 1000} m balandlikda harorat qancha bo'ladi? (har 1000 m da 6 °C pasayadi)`, t - 6 * h, { unit: '°C', near: [t - 6 * h + 6, t - 6 * h - 6], step: 2 }); },
    () => { const s = pick([25, 50, 100, 200, 500]), d = rnd(2, 20); return num(`Masshtabi 1 : ${s} 000 xaritada masofa ${d} sm. Haqiqiy masofa qancha?`, (s * d) / 100, { unit: 'km', near: [(s * d) / 10, s * d, (s * d) / 1000] }); },
    () => { const d = rnd(10, 400), S = rnd(2, 90) * 10; return num(`Hududning maydoni ${S} ming km², aholisi ${(d * S / 1000).toFixed(2).replace('.', ',')} mln kishi. Aholi zichligi taxminan qancha?`, d, { unit: 'kishi/km²', near: [d * 10] }); },
    () => { const h = rnd(1, 11); return num(`Ikki joyning uzunligi (meridiani) bir-biridan ${h * 15}° ga farq qiladi. Ularning mahalliy vaqti necha soatga farq qiladi?`, h, { unit: 'soat', step: 1 }); },
  ],
};
