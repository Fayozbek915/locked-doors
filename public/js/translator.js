/**
 * Tarjimon: o'zbekcha matnni jadval bo'yicha boshqa tilga o'giradi.
 * Qator: [o'zbekcha, ruscha, inglizcha]. Matn ichida o'zgaruvchan joylar bo'lishi mumkin:
 *   {0}   istalgan matn (o'zi ham jadvaldan tarjima qilinadi)
 *   {0w}  bitta so'z
 *   {0#}  son
 * Tarjimada {0:год|года|лет} yozilsa, son yoniga mos shakl qo'yiladi (inglizchada {0:year|years}).
 */
const COLUMN = { uz: 0, ru: 1, en: 2 };
const KINDS = { '': '(.+?)', w: '(\\S+?)', '#': '([−-]?\\d[\\d ]*(?:[.,]\\d+)?)' };
const HOLE = /\{(\d)([w#]?)\}/g;

function compile(source) {
  const order = [];
  const body = source.split(/(\{\d[w#]?\})/).map((part) => {
    const m = /^\{(\d)([w#]?)\}$/.exec(part);
    if (!m) return part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (order.includes(m[1])) return `\\${order.indexOf(m[1]) + 1}`;
    order.push(m[1]);
    return KINDS[m[2]];
  }).join('');
  return { regex: new RegExp(`^${body}$`, 's'), order, weight: source.replace(HOLE, '').length };
}

const plural = {
  ru: (n) => (n % 10 === 1 && n % 100 !== 11 ? 0 : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? 1 : 2),
  en: (n) => (n === 1 ? 0 : 1),
};

/** Tarjima topilmasa `undefined` qaytaradigan funksiya. */
export function createLookup(rows, lang) {
  const col = COLUMN[lang], exact = new Map(), patterns = [];
  for (const row of rows) {
    if (row[0].search(HOLE) < 0) exact.set(row[0], row[col]);
    else patterns.push({ ...compile(row[0]), to: row[col] });
  }
  patterns.sort((a, b) => b.weight - a.weight); // aniqroq namuna birinchi tekshiriladi

  return function find(text) {
    if (exact.has(text)) return exact.get(text);
    for (const { regex, order, to } of patterns) {
      const m = regex.exec(text);
      if (!m) continue;
      const value = (i) => m[order.indexOf(i) + 1];
      return to.replace(/\{(\d)(?::([^}]*))?\}/g, (_, i, forms) => {
        const v = value(i);
        return forms ? `${v} ${forms.split('|')[plural[lang](Number(v.replace(/ /g, '')))]}` : find(v) ?? v;
      });
    }
    return undefined;
  };
}

export function createTranslator(rows, lang) {
  if (lang === 'uz') return (text) => text;
  const find = createLookup(rows, lang);
  return (text) => find(text) ?? text;
}
