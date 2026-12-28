/**
 * Ilova ochilganda: yangi APK chiqqan bo'lsa aytadi, internetdagi server ishlayotgan bo'lsa o'yinni
 * o'sha yerda ochadi. Aks holda hech narsa qilmaydi va o'yin telefonning o'zida, internetsiz davom etadi.
 */
import { confirmBox } from '../../public/js/dom.js';
import { lang } from '../../public/js/i18n.js';

const REPO = 'Fayozbek915/locked-doors';
const INFO = `https://raw.githubusercontent.com/${REPO}/main/yangilanish/holat.json`;
const APK = `https://github.com/${REPO}/raw/main/yangilanish/LockedDoors.apk`;

const get = (url, ms, options) => fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(ms), ...options });
const newer = (a, b) => a.localeCompare(b, 'en', { numeric: true }) > 0;

function offerUpdate(version) {
  if (!version || !newer(version, APK_VERSION) || localStorage.getItem('ld-apk') === version) return null;
  return new Promise((done) => {
    confirmBox('Yangi versiya chiqdi', `Ilovaning ${version} versiyasini yuklab, eskisining ustiga o'rnating. Akkaunt va ballar saqlanadi.`,
      'Yuklab olish', () => { location.href = APK; }, 'Keyinroq', false).addEventListener('close', done);
    localStorage.setItem('ld-apk', version); // bir versiya haqida bir marta so'raladi
  });
}

export async function goOnline() {
  if (new URLSearchParams(location.search).has('xato')) return; // hozirgina ulanib bo'lmadi
  let server = localStorage.getItem('ld-internet') ?? '';
  try {
    const info = JSON.parse((await (await get(INFO, 2500)).json()).payload);
    server = info.server;
    localStorage.setItem('ld-internet', server);
    await offerUpdate(info.apk);
  } catch { /* internet yo'q yoki sekin: oxirgi ma'lum manzil sinab ko'riladi */ }
  if (!server.startsWith('https://')) return;
  try { await get(`${server}/api/meta`, 3500, { mode: 'no-cors' }); } catch { return; }
  location.replace(`${server}/?ilova=android&til=${lang}`);
  await new Promise(() => {}); // sahifa almashguncha kutamiz
}
