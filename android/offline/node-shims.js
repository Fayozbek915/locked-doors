/** Savollar moduli ishlatadigan Node.js funksiyalarining brauzer uchun o'rnini bosuvchilari. */
import banks from 'virtual:banks';

// node:crypto: takrorni aniqlash uchun oddiy 53 bitli xesh yetarli
export function createHash() {
  let text = '';
  const h = {
    update(t) { text += t; return h; },
    digest() {
      let a = 0xdeadbeef, b = 0x41c6ce57;
      for (let i = 0; i < text.length; i++) { const c = text.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
      a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
      b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
      return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
    },
  };
  return h;
}
// node:fs va node:path: savollar banki to'plam ichida
export const statSync = () => ({ mtimeMs: 1 });
export const readFileSync = (name) => banks[name];
export default { join: (...p) => p.at(-1) };
// server/paths.js
export const bankDir = '', dataDir = '', publicDir = '', vendorDir = '';
