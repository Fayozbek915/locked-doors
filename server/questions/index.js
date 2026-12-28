/**
 * Savollar manbai.
 *
 * Har bir fan uch darajaga ega, har daraja ikki xil manbadan ta'minlanadi:
 *   1. bank/<fan>.json   - qo'lda yozilgan savollar (serverni to'xtatmasdan to'ldirsa bo'ladi);
 *   2. subjects/<fan>.js - generatorlar, ular har darajada minglab yangi savol tuzadi.
 *
 * O'yinchi ko'rgan har bir savol `seen` jadvaliga yoziladi va qayta chiqmaydi.
 */
import { createHash } from 'node:crypto';
import { readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { bankDir } from '../paths.js';
import { shuffle } from './lib.js';
import biologiya from './subjects/biologiya.js';
import fizika from './subjects/fizika.js';
import geografiya from './subjects/geografiya.js';
import informatika from './subjects/informatika.js';
import ingliz from './subjects/ingliz.js';
import kimyo from './subjects/kimyo.js';
import mantiq from './subjects/mantiq.js';
import matematika from './subjects/matematika.js';
import onatili from './subjects/onatili.js';
import tarix from './subjects/tarix.js';

export const SUBJECTS = [
  { id: 'matematika', name: 'Matematika', gen: matematika },
  { id: 'fizika', name: 'Fizika', gen: fizika },
  { id: 'kimyo', name: 'Kimyo', gen: kimyo },
  { id: 'biologiya', name: 'Biologiya', gen: biologiya },
  { id: 'tarix', name: 'Tarix', gen: tarix },
  { id: 'geografiya', name: 'Geografiya', gen: geografiya },
  { id: 'informatika', name: 'Informatika', gen: informatika },
  { id: 'onatili', name: 'Ona tili va adabiyot', gen: onatili },
  { id: 'ingliz', name: 'Ingliz tili', gen: ingliz },
  { id: 'mantiq', name: 'Mantiqiy savollar', gen: mantiq },
];

// ---------- JSON bank ----------
const cache = new Map();

/** Fayl o'zgargan bo'lsa qayta o'qiydi, shuning uchun yangi savollar darrov ishga tushadi. */
export function loadBank(subject) {
  const url = path.join(bankDir, `${subject}.json`);
  const old = cache.get(subject);
  try {
    const { mtimeMs } = statSync(url);
    if (old?.mtimeMs === mtimeMs) return old.bank;
    const bank = JSON.parse(readFileSync(url, 'utf8'));
    cache.set(subject, { mtimeMs, bank });
    return bank;
  } catch (err) {
    if (err.code !== 'ENOENT') console.error(`Savollar fayli o'qilmadi (${subject}):`, err.message);
    return old?.bank ?? {};
  }
}

const fromBank = ([text, correct, ...wrong]) => ({ text, correct, wrong });

/** Savolning doimiy kaliti: shu orqali takror aniqlanadi. */
export function keyOf(subject, item) {
  const parts = item.combo ? [item.text, ...[item.correct, ...item.wrong].sort()] : [item.text];
  return createHash('sha1').update([subject, ...parts].join('|')).digest('base64url').slice(0, 16);
}

/** Variantlarni aralashtirib, to'g'ri javob o'rnini belgilaydi. */
function finish(item, key) {
  const options = shuffle([item.correct, ...item.wrong]);
  return { key, text: item.text, options, correct: options.indexOf(item.correct) };
}

/**
 * Bitta o'yin uchun manba. `next(userId, taken)` o'yinchi hali ko'rmagan va
 * sherigiga ayni eshikda berilmagan savolni qaytaradi.
 */
export function createSource(db, subject, difficulty) {
  const { gen } = SUBJECTS.find((s) => s.id === subject);
  const generators = gen[difficulty];
  const bank = (loadBank(subject)[difficulty] ?? []).map(fromBank);
  const seen = new Map(); // userId -> Set
  const queue = new Map(); // userId -> manbalar navbati

  // Bank bitta generatorga nisbatan ko'proq ulush oladi.
  const bankShare = bank.length ? Math.max(1, Math.round(generators.length / 2)) : 0;
  const cycle = () => shuffle([...generators.map((g) => () => g()), ...Array(bankShare).fill('bank')]);

  const nextSource = (userId) => {
    let list = queue.get(userId);
    if (!list?.length) queue.set(userId, (list = cycle()));
    return list.pop();
  };

  return {
    next(userId, taken = new Set()) {
      if (!seen.has(userId)) seen.set(userId, db.seenKeys(userId));
      const known = seen.get(userId);
      let found = null;

      for (let i = 0; i < 400 && !found; i++) {
        const source = nextSource(userId);
        const tries = source === 'bank' ? shuffle(bank) : Array.from({ length: 8 }, source);
        for (const item of tries) {
          const key = keyOf(subject, item);
          if (!known.has(key) && !taken.has(key)) { found = { item, key }; break; }
        }
      }
      // Yangi savol qolmagan juda kam holat: o'yin to'xtab qolmasin, eski savol berilaveradi.
      while (!found) {
        const item = generators[Math.floor(Math.random() * generators.length)]();
        const key = keyOf(subject, item);
        if (!taken.has(key)) found = { item, key };
      }

      known.add(found.key);
      db.markSeen(userId, found.key);
      return finish(found.item, found.key);
    },
  };
}
