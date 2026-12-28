import { num, oneOf, pick, q, rnd, sample } from '../lib.js';

const ANIMALS = {
  'sutemizuvchi': ['Delfin', "Ko'rshapalak", 'Fil', 'Kit', 'Bo\'ri', 'Ot', 'Quyon', 'Ayiq', 'Kenguru', 'Tipratikan', 'Jirafa', 'Maymun', 'Tuya', 'Sher'],
  'qush': ['Burgut', 'Pingvin', 'Tuyaqush', 'Laylak', 'Kaptar', 'Boyqush', "To'ti", 'Qaldirg\'och', "O'rdak", 'Tovus', 'Chumchuq', 'Qarg\'a'],
  'sudralib yuruvchi': ['Timsoh', 'Kobra', 'Kaltakesak', 'Toshbaqa', 'Echkemar', 'Bo\'g\'ma ilon', 'Xameleon', 'Iguana'],
  'baliq': ['Akula', 'Zog\'ora', 'Laqqa', 'Losos', 'Skat', 'Cho\'rtan', 'Treska', 'Gulmoy'],
  'hasharot': ['Asalari', 'Chumoli', 'Kapalak', 'Chigirtka', 'Pashsha', 'Ninachi', "Qo'ng'iz", 'Chivin', 'Suvarak'],
  'suvda ham quruqlikda yashovchi': ['Baqa', 'Triton', 'Salamandra', 'Qurbaqa', 'Daraxt baqasi'],
};
const CLASSES = Object.keys(ANIMALS);
const HERBIVORE = ['Sigir', 'Ot', 'Jirafa', 'Quyon', 'Fil', "Qo'y", 'Zebra', 'Kiyik', 'Echki', 'Tuya'];
const CARNIVORE = ["Bo'ri", 'Sher', "Yo'lbars", 'Akula', 'Burgut', 'Qoplon', 'Silovsin', 'Timsoh', 'Gepard'];
const FRUIT = ['Olma', 'Nok', "O'rik", 'Shaftoli', 'Behi', 'Gilos', 'Olxo\'ri', 'Anjir'];
const FIELD = ["Bug'doy", 'Arpa', 'Paxta', 'Kartoshka', 'Sabzi', 'Pomidor', 'Bodring', 'Piyoz', 'Kungaboqar'];

const DNA = { A: 'T', T: 'A', G: 'C', C: 'G' };
const RNA = { A: 'U', T: 'A', G: 'C', C: 'G' };
const strand = (n) => { let s; do s = Array.from({ length: n }, () => pick([...'ATGC'])).join(''); while (new Set(s).size < 3); return s; };
const map = (s, t) => [...s].map((c) => t[c]).join('');
/** Zanjirda bitta harfni o'zgartirib, o'xshash noto'g'ri variant tuzadi. */
function mutate(s, letters, n = 3) {
  const out = new Set();
  while (out.size < n) {
    const i = rnd(0, s.length - 1);
    out.add(s.slice(0, i) + pick(letters.filter((c) => c !== s[i])) + s.slice(i + 1));
  }
  return [...out];
}

export default {
  oson: [
    () => { const c = pick(CLASSES); return oneOf(`Quyidagilardan qaysi biri ${c}?`, ANIMALS[c], CLASSES.filter((x) => x !== c).flatMap((x) => ANIMALS[x])); },
    () => { const c = pick(CLASSES); const wrong = pick(CLASSES.filter((x) => x !== c)); return { ...q(`Quyidagilardan qaysi biri ${c} EMAS?`, pick(ANIMALS[wrong]), sample(ANIMALS[c], 3)), combo: true }; },
    () => oneOf("Quyidagilardan qaysi biri o'txo'r hayvon?", HERBIVORE, CARNIVORE),
    () => oneOf('Quyidagilardan qaysi biri yirtqich hayvon?', CARNIVORE, HERBIVORE),
    () => oneOf('Quyidagilardan qaysi biri mevali daraxt?', FRUIT, FIELD),
  ],
  ortacha: [
    () => { const s = strand(6); return q(`DNK ning bir zanjiri ${s}. Unga komplementar ikkinchi zanjir qaysi?`, map(s, DNA), mutate(map(s, DNA), [...'ATGC'])); },
    () => { const s = strand(6); return q(`DNK zanjiri ${s}. Undan ko'chirilgan iRNK qaysi?`, map(s, RNA), mutate(map(s, RNA), [...'AUGC'])); },
    () => { const start = rnd(1, 20), n = rnd(2, 6); return num(`${start} ta hujayra ketma-ket ${n} marta mitoz bo'lindi. Nechta hujayra hosil bo'ladi?`, start * 2 ** n, { near: [start * 2 * n, start * 2 ** (n - 1), start * 2 ** (n + 1)] }); },
    () => { const n = rnd(8, 400); return num(`Oqsil molekulasi ${n} ta aminokislotadan iborat. Uni kodlovchi iRNK qismida nechta nukleotid bor? (stop-kodon hisobga olinmasin)`, n * 3, { near: [n, n * 2, n * 6] }); },
    () => { const n = rnd(3, 40); return num(`Somatik hujayrada ${2 * n} ta xromosoma bor. Jinsiy hujayrada nechta bo'ladi?`, n, { near: [2 * n, 4 * n], step: 1 }); },
  ],
  qiyin: [
    () => { const a = rnd(11, 39); return num(`DNK da adenin (A) ulushi ${a}%. Guanin (G) ulushi qancha?`, 50 - a, { unit: '%', near: [a, 100 - 2 * a, 100 - a], step: 2 }); },
    () => { const n = rnd(2, 40) * 10; return num(`DNK bo'lagida ${n} juft nukleotid bor. Uning uzunligi qancha? (juftlar orasi 0,34 nm)`, n * 0.34, { unit: 'nm', near: [n * 0.68, n * 3.4, n * 0.17] }); },
    () => { const a = rnd(10, 90), g = rnd(10, 90); return num(`DNK bo'lagida ${a} ta adenin va ${g} ta guanin bor. Vodorod bog'lari soni nechta?`, 2 * a + 3 * g, { near: [3 * a + 2 * g, 2 * (a + g), 3 * (a + g)] }); },
    () => { const n = rnd(1, 6), genes = sample([...'ABDEKLMN'], n + rnd(0, 2)).sort(); const g = genes.map((c, i) => (i < n ? c + c.toLowerCase() : c + c)).join(''); return num(`${g} genotipli organizm necha xil gameta hosil qiladi? (genlar turli xromosomalarda)`, 2 ** n, { near: [2 * n, n, n * n, 2 ** (n + 1)], step: 1 }); },
    () => { const e = rnd(2, 90) * 1000; const k = rnd(1, 3); return num(`O'simliklarda ${e} kJ energiya to'plangan. 10% qoidasiga ko'ra ${k === 1 ? "o'txo'rlarga" : k === 2 ? 'birinchi tartib yirtqichlarga' : 'ikkinchi tartib yirtqichlarga'} qancha energiya yetib boradi?`, e / 10 ** k, { unit: 'kJ', near: [e / 10 ** (k - 1), e / 10 ** (k + 1)] }); },
    () => { const k = rnd(2, 60) * 4; const [t, f] = pick([["retsessiv belgili", 0.25], ['dominant belgili', 0.75], ['geterozigotali', 0.5]]); return num(`Aa × Aa chatishtirildi va ${k} ta avlod olindi. Nazariy jihatdan nechtasi ${t} bo'ladi?`, k * f, { near: [k * 0.25, k * 0.5, k * 0.75, k] }); },
    () => { const n = rnd(30, 400) * 3; return num(`Gen qismining bitta zanjirida ${n} ta nukleotid bor. U nechta aminokislotani kodlaydi?`, n / 3, { near: [n, n / 2, n / 6] }); },
  ],
};
