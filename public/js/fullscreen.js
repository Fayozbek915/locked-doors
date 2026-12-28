/** To'liq ekran: birinchi bosishda o'zi yoqiladi, tugma bilan o'chirib-yoqsa bo'ladi. */
import { h, icon } from './dom.js';

const doc = document, el = doc.documentElement;
const KEY = 'ld-windowed';
const supported = Boolean(doc.fullscreenEnabled || doc.webkitFullscreenEnabled);
const current = () => doc.fullscreenElement ?? doc.webkitFullscreenElement;
/** .exe va o'rnatilgan ilova allaqachon to'liq ekranda ochilgan bo'lishi mumkin. */
const already = () => current() || matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches || innerHeight >= screen.height;

const enter = () => Promise.resolve((el.requestFullscreen ?? el.webkitRequestFullscreen).call(el)).catch(() => {});
const leave = () => (doc.exitFullscreen ?? doc.webkitExitFullscreen).call(doc);

export function initFullscreen() {
  if (!supported) return;
  // Brauzer to'liq ekranga faqat foydalanuvchi bosgandan keyin ruxsat beradi.
  doc.addEventListener('click', (e) => {
    if (!e.target.closest('.fs-btn') && !already() && localStorage.getItem(KEY) !== '1') enter();
  }, { once: true, capture: true });
}

export function fullscreenButton() {
  if (!supported) return null;
  return h('button.icon-btn.fs-btn', {
    type: 'button', 'aria-label': "To'liq ekran", title: "To'liq ekran",
    onclick: () => {
      if (current()) { localStorage.setItem(KEY, '1'); leave(); } else { localStorage.removeItem(KEY); enter(); }
    },
  }, icon('full'));
}
