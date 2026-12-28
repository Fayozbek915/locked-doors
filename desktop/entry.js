/**
 * LockedDoors.exe ning kirish nuqtasi. Fayl ichiga joylangan sayt va savollarni
 * foydalanuvchi papkasiga ochadi, serverni yoqadi va o'yin oynasini ochadi.
 */
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import path from 'node:path';
import { getAsset } from 'node:sea';

const home = path.join(process.env.LOCALAPPDATA ?? path.join(homedir(), '.local', 'share'), 'LockedDoors');
const root = path.join(home, 'app');

/** Edge har bir Windows 10/11 da bor. `--app` rejimida u manzil satri va yorliqlarsiz oddiy dastur oynasini ochadi. */
function windowApps() {
  const { LOCALAPPDATA: local, ProgramFiles: pf, 'ProgramFiles(x86)': pf86 } = process.env;
  return ['Microsoft\\Edge\\Application\\msedge.exe', 'Google\\Chrome\\Application\\chrome.exe']
    .flatMap((exe) => [pf86, pf, local].filter(Boolean).map((dir) => path.join(dir, exe)))
    .filter(existsSync);
}

function openWindow(url) {
  const start = (cmd, args) => spawn(cmd, args, { stdio: 'ignore', detached: true }).on('error', () => {}).unref();
  const [app] = windowApps();
  // Alohida profil: o'yin oynasi foydalanuvchining o'z brauzeriga aralashmaydi.
  if (app) start(app, [`--app=${url}`, `--user-data-dir=${path.join(home, 'oyna')}`, '--start-fullscreen', '--no-first-run', '--no-default-browser-check', '--disable-background-mode']);
  else if (process.platform === 'win32') start('cmd', ['/c', 'start', '', url]);
}

/** Qora oyna yo'q, shuning uchun xato matni Bloknotda ochiladi. */
function fail(err) {
  const file = path.join(home, 'xato.txt');
  mkdirSync(home, { recursive: true });
  writeFileSync(file, `O'yin ishga tushmadi.\r\n\r\n${err.stack ?? err}`);
  spawn('notepad', [file], { stdio: 'ignore', detached: true }).on('error', () => {}).unref();
  setTimeout(() => process.exit(1), 500);
}
process.on('uncaughtException', fail);
// Oynali dasturda terminal yo'q: unga yozishga urinish xato berishi mumkin.
if (process.platform === 'win32') console.log = console.warn = console.error = () => {};

// node:sqlite haqidagi texnik ogohlantirish o'yinchiga kerak emas.
const { emitWarning } = process;
process.emitWarning = (w, ...rest) => { if (!String(w).includes('SQLite')) emitWarning.call(process, w, ...rest); };

for (const name of JSON.parse(getAsset('files.json', 'utf8'))) {
  const file = path.join(root, name);
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, Buffer.from(getAsset(name)));
}
process.env.LD_ROOT = root;
process.env.DATA_DIR ??= path.join(home, 'data'); // akkauntlar va reyting yangilanishda ham saqlanadi

process.once('ld:ready', (port) => openWindow(`http://localhost:${port}`));
// Ikkinchi marta ochilsa, yangi server emas, ishlab turganining oynasi ochiladi.
process.once('ld:already-running', (port) => { openWindow(`http://localhost:${port}`); setTimeout(() => process.exit(0), 1000); });

// To'liq ekranda oynaning yopish tugmasi ko'rinmaydi, shuning uchun menyuda "O'yinni yopish" bor.
process.env.LD_DESKTOP = '1';
process.on('ld:quit', () => setTimeout(() => process.exit(0), 300));

// Oyna yopilsa, o'yin ham to'xtaydi. Sahifa yangilanishi uchun 8 soniya zaxira bor.
let windows = 0, closing;
process.on('ld:window', (n) => {
  windows += n;
  clearTimeout(closing);
  if (!windows) closing = setTimeout(() => process.exit(0), 8000);
});

import('../server/index.js').catch(fail);
