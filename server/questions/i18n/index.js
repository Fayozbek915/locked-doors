/** Savol tarjimalari. Yangi generator matni qo'shilsa, shu papkadagi fan fayliga qator qo'shiladi. */
import { createLookup } from '../../../public/js/translator.js';
import biologiya from './biologiya.js';
import units from './birliklar.js';
import fizika from './fizika.js';
import geografiya from './geografiya.js';
import informatika from './informatika.js';
import ingliz from './ingliz.js';
import kimyo from './kimyo.js';
import mantiq from './mantiq.js';
import matematika from './matematika.js';
import tarix from './tarix.js';

// Ona tili fani o'zbek tili haqida, shuning uchun uning savollari doim o'zbekcha.
const TABLES = { matematika, fizika, kimyo, biologiya, tarix, geografiya, informatika, ingliz, mantiq };
export const LANGS = ['uz', 'ru', 'en'];

const cache = new Map();
export function lookup(subject, lang) {
  const key = `${subject}/${lang}`;
  if (!cache.has(key)) cache.set(key, createLookup([...units, ...TABLES[subject]], lang));
  return cache.get(key);
}

/** Inglizcha yozuvda kasr nuqta bilan ajratiladi: 2,5 -> 2.5. */
const point = (text) => text.replace(/(\d),(?=\d)/g, '$1.');

/** Savolni (matn va variantlar) boshqa tilga o'giradi. Variantlar tartibi o'zgarmaydi. */
export function localize(question, lang) {
  const { subject, tr } = question;
  if (!TABLES[subject] || lang === 'uz' || !LANGS.includes(lang)) return question;
  if (tr) return { ...question, ...tr[lang] };
  const find = lookup(subject, lang), fix = lang === 'en' ? point : (s) => s;
  const text = find(question.text) ?? question.text;
  return { ...question, text: fix(text), options: question.options.map((o) => fix(find(o) ?? o)) };
}
