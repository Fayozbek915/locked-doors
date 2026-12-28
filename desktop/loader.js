/**
 * LockedDoors.exe ning o'zgarmas qismi. O'yinning eng yangi nusxasini topib ishga tushiradi:
 * avval GitHub'dagi yangilanishni tekshiradi, internet bo'lmasa kompyuterdagi nusxa ochiladi.
 * Yangilanish faqat imzosi (ed25519) to'g'ri bo'lsa o'rnatiladi, demak begona kod ishga tushmaydi.
 */
import { spawn } from 'node:child_process';
import { createHash, verify } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { get as httpGet } from 'node:http';
import { get as httpsGet } from 'node:https';
import { createRequire } from 'node:module';
import { homedir } from 'node:os';
import path from 'node:path';
import { getAsset } from 'node:sea';
import { gunzipSync } from 'node:zlib';
import publicKey from '../yangilanish/ochiq-kalit.txt';

const SOURCE = process.env.LD_UPDATE_URL ?? 'https://raw.githubusercontent.com/Fayozbek915/locked-doors/main/yangilanish/';
const WAIT_MS = 5000; // yangilanish shundan uzoq cho'zilsa, eskisi ochiladi, yangisi keyingi safar

const home = path.join(process.env.LOCALAPPDATA ?? path.join(homedir(), '.local', 'share'), 'LockedDoors');
const versions = path.join(home, 'versiya');
const at = (version, ...p) => path.join(versions, version, ...p);
process.env.LD_HOME = home;
mkdirSync(versions, { recursive: true });

const built = getAsset('version', 'utf8'); // .exe bilan birga kelgan versiya
let running = null, started = false;
/** Qora oyna yo'q, shuning uchun xato matni Bloknotda ochiladi. */
function fail(err) {
  // Yangi versiya ochilmasa, keyingi safar undan oldingisi ishga tushadi.
  if (running && !started) writeFileSync(at(running, 'yaroqsiz'), '');
  const file = path.join(home, 'xato.txt');
  writeFileSync(file, `O'yin ishga tushmadi. Uni yana bir marta ochib ko'ring.\r\n\r\n${err.stack ?? err}`);
  spawn('notepad', [file], { stdio: 'ignore', detached: true }).on('error', () => {}).unref();
  setTimeout(() => process.exit(1), 500);
}
process.on('uncaughtException', fail);
process.on('unhandledRejection', fail);
for (const event of ['ld:ready', 'ld:ready-online', 'ld:already-running']) process.once(event, () => { started = true; cleanUp(); });
// Oynali dasturda terminal yo'q: unga yozishga urinish xato berishi mumkin.
if (process.platform === 'win32') console.log = console.warn = console.error = () => {};

const newer = (a, b) => {
  const [x, y] = [a, b].map((v) => v.split('.').map(Number));
  for (let i = 0; i < 3; i++) if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) > (y[i] ?? 0);
  return false;
};

/** To'plamni yonidagi papkaga ochib, keyin joyiga ko'chiradi: yarim ochilgan versiya qolmaydi. */
function install(version, packed) {
  const { files } = JSON.parse(gunzipSync(packed).toString());
  const tmp = at(`${version}.yangi`);
  rmSync(tmp, { recursive: true, force: true });
  for (const [name, data] of Object.entries(files)) {
    const file = path.join(tmp, name);
    mkdirSync(path.dirname(file), { recursive: true });
    writeFileSync(file, Buffer.from(data, 'base64'));
  }
  rmSync(at(version), { recursive: true, force: true });
  renameSync(tmp, at(version));
}

const download = (name) => new Promise((resolve, reject) => {
  const url = new URL(name, SOURCE);
  const req = (url.protocol === 'http:' ? httpGet : httpsGet)(url, { timeout: 8000 }, (res) => {
    if (res.statusCode !== 200) { res.resume(); return reject(new Error(`HTTP ${res.statusCode}`)); }
    const parts = [];
    res.on('data', (d) => parts.push(d)).on('end', () => resolve(Buffer.concat(parts))).on('error', reject);
  });
  req.on('timeout', () => req.destroy(new Error('kutish vaqti tugadi'))).on('error', reject);
});

/** Yangi versiya bo'lsa yuklab o'rnatadi. Internetdagi server manzilini ham shu yerdan oladi. */
async function update(current) {
  const { payload, sign } = JSON.parse(await download('holat.json'));
  if (!verify(null, Buffer.from(payload), publicKey, Buffer.from(sign, 'base64'))) throw new Error('imzo xato');
  const info = JSON.parse(payload);
  process.env.LD_SERVER = info.server ?? '';
  if (!newer(info.version, current) || existsSync(at(info.version))) return;
  const packed = await download('app.bin');
  if (createHash('sha256').update(packed).digest('hex') !== info.sha256) throw new Error('fayl to\'liq emas');
  install(info.version, packed);
}

function latest() {
  return readdirSync(versions).filter((v) => /^\d+(\.\d+)*$/.test(v) && existsSync(at(v, 'app.cjs')) && !existsSync(at(v, 'yaroqsiz')))
    .sort((a, b) => (newer(a, b) ? -1 : 1))[0];
}

/** Yangi versiya ochilgani aniq bo'lgach, undan eskilari o'chiriladi. */
function cleanUp() {
  for (const old of readdirSync(versions)) {
    if (/^[\d.]+$/.test(old) && old !== built && newer(running, old)) rmSync(at(old), { recursive: true, force: true });
  }
}

async function main() {
  if (!existsSync(at(built, 'app.cjs'))) install(built, Buffer.from(getAsset('app.bin')));
  await Promise.race([update(latest() ?? built).catch(() => {}), new Promise((r) => setTimeout(r, WAIT_MS))]);
  running = latest() ?? built;
  process.env.LD_ROOT = at(running);
  createRequire(at(running, 'app.cjs'))(at(running, 'app.cjs'));
}
main().catch(fail);
