/**
 * Interfeys tili. Manba til o'zbekcha: kodda matn o'zbekcha yoziladi, `t()` uni lang.js
 * jadvali bo'yicha tarjima qiladi. `h()` (dom.js) hamma matnni `t()` dan o'zi o'tkazadi,
 * o'yinchi yozgan matnlar (nom, chat) esa `raw()` bilan beriladi va tarjima qilinmaydi.
 */
import UI from './lang.js';
import { createTranslator } from './translator.js';

export const LANGS = [['uz', "O'zbekcha"], ['ru', 'Русский'], ['en', 'English']];
// Ilova serverga o'tganda tanlangan tilni havolada olib keladi.
const given = new URLSearchParams(location.search).get('til');
if (given && !localStorage.getItem('ld-lang')) localStorage.setItem('ld-lang', given);
const saved = localStorage.getItem('ld-lang');
export const lang = LANGS.some(([id]) => id === saved) ? saved : 'uz';
document.documentElement.lang = lang;

export const t = createTranslator(UI, lang);
export const raw = (text) => document.createTextNode(String(text));

/** Til almashganda sahifa yangidan ochiladi: savollar ham shu tilda kela boshlaydi. */
export function setLang(id) {
  localStorage.setItem('ld-lang', id);
  location.reload();
}
