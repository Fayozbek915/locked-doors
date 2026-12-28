/**
 * Yangilanish chiqaradi: shu papkadagi app.bin, holat.json va (berilsa) LockedDoors.apk ni yozadi.
 * Fayllar `main` ga yuborilgach, o'yinchilarning dasturi keyingi ochilishda o'zi yangilanadi.
 *
 *   node yangilanish/chiqarish.mjs <maxfiy kalit.pem> [--server=https://...] [--apk=build/LockedDoors.apk]
 *
 * Avval package.json dagi `version` ni oshiring. Maxfiy kalit hech qachon GitHub'ga qo'yilmaydi.
 */
import { createHash, sign } from 'node:crypto';
import { copyFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { bundleApp } from '../desktop/bundle.mjs';

const [key, ...rest] = process.argv.slice(2);
if (!key) throw new Error('Maxfiy kalit fayli kerak');
const flags = Object.fromEntries(rest.map((a) => a.replace(/^--/, '').split(/=(.*)/s)));
const at = (name) => new URL(name, import.meta.url);

const old = existsSync(at('holat.json')) ? JSON.parse(JSON.parse(readFileSync(at('holat.json'))).payload) : {};
const { version, packed } = await bundleApp();
const info = { version, sha256: createHash('sha256').update(packed).digest('hex'), server: flags.server ?? old.server ?? '', apk: old.apk ?? '' };
if (flags.apk) {
  info.apk = readFileSync(new URL('../android/AndroidManifest.xml', import.meta.url), 'utf8').match(/versionName="([^"]+)"/)[1];
  copyFileSync(flags.apk, at('LockedDoors.apk'));
}
const payload = JSON.stringify(info);
writeFileSync(at('app.bin'), packed);
writeFileSync(at('holat.json'), `${JSON.stringify({ payload, sign: sign(null, Buffer.from(payload), readFileSync(key)).toString('base64') }, null, 2)}\n`);
console.log('Yangilanish tayyor:', info);
