import { fromPairs, num, oneOf, pick, q, sample } from '../lib.js';

const ANT = [['katta', 'kichik'], ['issiq', 'sovuq'], ['oq', 'qora'], ['baland', 'past'], ['uzun', 'qisqa'], ['yaxshi', 'yomon'], ['erta', 'kech'], ['boy', "kambag'al"], ['kuchli', 'zaif'], ['achchiq', 'shirin'], ['qattiq', 'yumshoq'], ['keng', 'tor'], ["og'ir", 'yengil'], ['tez', 'sekin'], ["do'st", 'dushman'], ['kulmoq', "yig'lamoq"], ['bormoq', 'kelmoq'], ['ochiq', 'yopiq'], ["to'la", "bo'sh"], ['yosh', 'qari'], ['jasur', "qo'rqoq"], ['saxiy', 'xasis'], ['foyda', 'zarar'], ["bilimdon", 'johil'], ["to'g'ri", 'egri']];
const SYN = [['chiroyli', "go'zal"], ['yuz', 'chehra'], ['katta', 'ulkan'], ['botir', 'dovyurak'], ['mehnat', 'ish'], ["osmon", "ko'k"], ['yurak', 'qalb'], ['vatan', 'yurt'], ['baxt', 'saodat'], ['hid', "is"], ['shamol', 'yel'], ['maslahat', 'kengash'], ["g'am", 'qayg\'u'], ['tekin', 'bepul'], ['mashhur', 'dongdor'], ['shoshilmoq', 'oshiqmoq'], ['gapirmoq', "so'zlamoq"], ['boshlamoq', 'kirishmoq'], ['tabib', 'hakim']];

const NOUN = ['kitob', 'daftar', 'maktab', 'gul', 'shahar', 'bozor', 'dala', "qo'shiq", 'stol', 'non', 'daraxt', 'bola', 'uy', "yo'l", 'dengiz', 'shamol'];
const VERB = ['yozdi', "o'qidi", 'keldi', 'yugurdi', 'uxladi', 'kuldi', 'chizdi', 'pishirdi', "so'radi", "o'tirdi", 'sakradi', 'eshitdi'];
const ADJ = ['chiroyli', 'baland', 'shirin', 'qizil', 'keng', 'aqlli', 'yumshoq', 'sovuq', 'dangasa', 'kichik', 'qimmat', 'achchiq'];
const NUMW = ['besh', "o'n", 'yigirma', 'uchinchi', 'yettita', 'mingta', "to'qson", 'ikkinchi'];
const PRON = ['men', 'sen', 'biz', 'siz', 'kim', 'nima', "o'sha", 'ular'];
const POS = { ot: NOUN, "fe'l": VERB, sifat: ADJ, son: NUMW, olmosh: PRON };

const VOWELS = /o'|[aeiou]/g;
const WORDS = ['kitob', 'maktab', 'oila', 'muallim', 'kutubxona', 'daraxt', 'olma', 'bahor', 'paxta', 'mustaqillik', 'vatan', "o'quvchi", 'telefon', 'kompyuter', 'gulzor', 'daftar', 'tarbiya', 'dunyo', 'bayram', 'samolyot', 'dasturxon', 'tinchlik', 'universitet', 'qahramon', 'adabiyot', "bog'cha", 'televizor', 'muhabbat', 'non', 'suv', 'tarvuz', 'quyosh', 'yulduz', 'shaftoli', 'chumoli', 'qaldirg\'och', 'hamkorlik', 'mehribon', 'dehqon', 'sarguzasht'];
// Alifbo tartibi savoli uchun: faqat bitta harf bilan boshlanadigan, birinchi harfi har xil so'zlar.
const ALPHA = 'abdefghijklmnopqrstuvxyz';
const alphaWords = [...new Set([...WORDS, ...NOUN, 'zamon', 'xalq', 'ilm', 'fasl', 'yer', 'elak', 'lola', 'rasm', 'jasorat', 'hayot'])].filter((w) => !/^(sh|ch|o'|g')/.test(w));

const CASES = [['ning', 'Qaratqich kelishigi'], ['ni', 'Tushum kelishigi'], ['ga', "Jo'nalish kelishigi"], ['da', "O'rin-payt kelishigi"], ['dan', 'Chiqish kelishigi']];
const CASE_NOUNS = ['kitob', 'daftar', 'maktab', 'gul', 'shahar', 'bozor', 'dala', 'stol', 'non', 'daraxt', 'bola', 'uy', "yo'l", 'dengiz', 'shamol', 'ona', 'ota', 'bahor', 'dars', 'yulduz', 'olma', 'daryo', 'samolyot', 'vatan'];

const STEMS = ['yoz', 'kel', 'ol', 'ber', 'bor', "ko'r", 'kul', 'yugur', 'pishir', 'keltir', 'bil', 'top', 'qol', 'qaytar'];
const PERSON = [['man', 'm', '1-shaxs birlik'], ['san', 'ng', '2-shaxs birlik'], ['miz', 'k', '1-shaxs ko\'plik'], ['siz', 'ngiz', '2-shaxs ko\'plik']];
const TENSE = [["o'tgan zamon", (s, p) => `${s}di${p[1]}`], ['hozirgi zamon', (s, p) => `${s}yap${p[0]}`], ['kelasi zamon', (s, p) => `${s}moqchi${p[0]}`]];

// [asar, muallif, daraja]
const WORKS = [
  ["O'tkan kunlar", 'Abdulla Qodiriy', 1], ['Mehrobdan chayon', 'Abdulla Qodiriy', 1], ['Obid ketmon', 'Abdulla Qodiriy', 2], ['Kecha va kunduz', "Cho'lpon", 1],
  ['Xamsa', 'Alisher Navoiy', 1], ['Boburnoma', 'Zahiriddin Muhammad Bobur', 1], ["Sariq devni minib", "Xudoyberdi To'xtaboyev", 1], ['Shum bola', "G'afur G'ulom", 1],
  ['Yulduzli tunlar', 'Pirimqul Qodirov', 1], ['Dunyoning ishlari', "O'tkir Hoshimov", 1], ['Ikki eshik orasi', "O'tkir Hoshimov", 2], ['Navoiy', 'Oybek', 2], ["Qutlug' qon", 'Oybek', 1],
  ['Sarob', 'Abdulla Qahhor', 2], ['Anor', 'Abdulla Qahhor', 2], ["O'g'ri", 'Abdulla Qahhor', 1], ['Lison ut-tayr', 'Alisher Navoiy', 2], ["Mahbub ul-qulub", 'Alisher Navoiy', 2], ['Qutadg\'u bilig', 'Yusuf Xos Hojib', 2],
  ["Devonu lug'otit turk", 'Mahmud Koshg\'ariy', 2], ['Hibat ul-haqoyiq', 'Ahmad Yugnakiy', 2], ['Padarkush', 'Mahmudxo\'ja Behbudiy', 2], ['Boy ila xizmatchi', 'Hamza Hakimzoda Niyoziy', 2],
  ['Ulug\'bek xazinasi', 'Odil Yoqubov', 2], ['Diyonat', 'Odil Yoqubov', 3], ['Shaytanat', 'Tohir Malik', 2], ['Turkiy Guliston yoxud axloq', 'Abdulla Avloniy', 2],
  ['Hamlet', 'Uilyam Shekspir', 2], ['Kichkina shahzoda', 'Antuan de Sent-Ekzyuperi', 2], ['Oq kema', "Chingiz Aytmatov", 2], ['Jamila', 'Chingiz Aytmatov', 2], ['Urush va tinchlik', 'Lev Tolstoy', 3], ['Jinoyat va jazo', 'Fyodor Dostoyevskiy', 3],
  ['Don Kixot', 'Migel de Servantes', 3], ['Faust', 'Iogann Volfgang Gyote', 3], ['Ilohiy komediya', 'Dante Aligyeri', 3], ['Shohnoma', 'Abulqosim Firdavsiy', 3], ['Guliston', "Sa'diy Sheroziy", 3],
  ['Chol va dengiz', 'Ernest Xeminguey', 3], ['Shajarayi turk', 'Abulg\'ozi Bahodirxon', 3], ['Shayboniynoma', 'Muhammad Solih', 3], ['Yevgeniy Onegin', 'Aleksandr Pushkin', 3],
];
const work = (max, min = 1) => {
  const rows = WORKS.filter((w) => w[2] <= max && w[2] >= min);
  const byWork = () => fromPairs(rows, (w) => `"${w}" asarining muallifi kim?`);
  const byAuthor = () => {
    const r = pick(rows);
    return { ...q(`Quyidagi asarlardan qaysi biri ${r[1]} qalamiga mansub?`, r[0], sample(rows.filter((x) => x[1] !== r[1]), 3).map((x) => x[0])), combo: true };
  };
  return [byWork, byAuthor];
};
const cap = (s) => s[0].toUpperCase() + s.slice(1);

const partOfSpeech = () => { const k = pick(Object.keys(POS)); return oneOf(`Quyidagi so'zlardan qaysi biri ${k} turkumiga kiradi?`, POS[k], Object.keys(POS).filter((x) => x !== k).flatMap((x) => POS[x])); };

export default {
  oson: [
    () => { const [a, b] = Math.random() < 0.5 ? pick(ANT) : [...pick(ANT)].reverse(); return q(`"${a}" so'zining antonimi (qarama-qarshi ma'nolisi) qaysi?`, b, sample(ANT.filter((p) => !p.includes(a) && !p.includes(b)), 3).map((p) => pick(p))); },
    partOfSpeech,
    () => { const w = pick(WORDS); return num(`"${w}" so'zida nechta bo'g'in bor?`, w.match(VOWELS).length, { step: 1 }); },
    () => { let s; do s = sample(alphaWords, 4); while (new Set(s.map((w) => w[0])).size < 4); s.sort((a, b) => ALPHA.indexOf(a[0]) - ALPHA.indexOf(b[0])); return { ...q("Alifbo tartibida qaysi so'z birinchi turadi?", s[0], s.slice(1)), combo: true }; },
    ...work(1),
  ],
  ortacha: [
    () => { const [a, b] = Math.random() < 0.5 ? pick(SYN) : [...pick(SYN)].reverse(); return q(`"${a}" so'zining sinonimi (ma'nodoshi) qaysi?`, b, sample(SYN.filter((p) => !p.includes(a) && !p.includes(b)), 3).map((p) => pick(p))); },
    () => { const [suf, name] = pick(CASES), n = pick(CASE_NOUNS); return q(`"${cap(n)}${suf}" so'zi qaysi kelishikda?`, name, sample(CASES.filter((c) => c[1] !== name), 3).map((c) => c[1])); },
    () => { const s = pick(STEMS), p = pick(PERSON), t = pick(TENSE); return q(`"${cap(t[1](s, p))}" fe'li qaysi shaxs-sonda?`, p[2], PERSON.filter((x) => x !== p).map((x) => x[2])); },
    ...work(2),
  ],
  qiyin: [
    ...work(3, 2),
    () => {
      const s = pick(STEMS), p = pick(PERSON);
      const forms = { "o'tgan zamon": TENSE[0][1](s, p), 'hozirgi zamon': TENSE[1][1](s, p), 'kelasi zamon maqsad': TENSE[2][1](s, p), 'shart mayli': `${s}sa${p[1]}` };
      const k = pick(Object.keys(forms));
      return q(`"${s}" fe'lining ${k}, ${p[2]} shakli qaysi?`, forms[k], Object.values(forms).filter((f) => f !== forms[k]));
    },
  ],
};
