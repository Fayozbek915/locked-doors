/**
 * O'yinning yangilanadigan qismi: server va o'yin oynasi. Uni desktop/loader.js ishga tushiradi.
 * Internetdagi server javob bersa, o'yin o'shanda ochiladi (hamma o'yinchi bir joyda).
 * Aks holda shu kompyuterda server yoqiladi: internetsiz va bir xil Wi-Fi dagi o'yin uchun.
 */
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { get } from 'node:https';
import path from 'node:path';

const home = process.env.LD_HOME;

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

// node:sqlite haqidagi texnik ogohlantirish o'yinchiga kerak emas.
const { emitWarning } = process;
process.emitWarning = (w, ...rest) => { if (!String(w).includes('SQLite')) emitWarning.call(process, w, ...rest); };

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

/** Internetdagi server hozir javob beradimi? */
const reachable = (url) => new Promise((resolve) => {
  get(new URL('/api/meta', url), { timeout: 4000 }, (res) => { res.resume(); resolve(res.statusCode === 200); })
    .on('timeout', function stop() { this.destroy(); }).on('error', () => resolve(false));
});

const online = process.env.LD_SERVER;
async function main() {
  if (online && await reachable(online)) {
    openWindow(new URL('/?ilova=1', online).href);
    process.emit('ld:ready-online');
    setTimeout(() => process.exit(0), 1500); // oyna ochildi, bu yerda server kerak emas
  } else await import('../server/index.js');
}
main(); // xatoni loader.js ushlaydi

