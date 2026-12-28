/** DOM yordamchilari. Matnlar doim textContent orqali qo'yiladi, shuning uchun XSS bo'lmaydi. */
import { t } from './i18n.js';
import { drawAstronaut } from './render/astronaut.js';

const TEXT_ATTRS = new Set(['aria-label', 'title', 'placeholder']);

export function h(tag, props = {}, ...children) {
  const [name, ...classes] = tag.split('.');
  const el = document.createElement(name || 'div');
  if (classes.length) el.className = classes.join(' ');
  for (const [k, v] of Object.entries(props ?? {})) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'style') Object.entries(v).forEach(([p, x]) => el.style.setProperty(p, x));
    else el.setAttribute(k, v === true ? '' : TEXT_ATTRS.has(k) ? t(v) : v);
  }
  el.append(...children.flat().filter((c) => c !== null && c !== undefined && c !== false).map((c) => (typeof c === 'string' ? t(c) : c)));
  return el;
}

const ICONS = {
  lock: '<path d="M7 11V8a5 5 0 0 1 10 0v3"/><rect x="4" y="11" width="16" height="10" rx="2.5"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  sound: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>',
  mute: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 9.5l5 5m0-5l-5 5"/>',
  chat: '<path d="M4 5h16v11H10l-5 4v-4H4z"/>',
  exit: '<path d="M10 4H5v16h5M14 8l4 4-4 4M18 12H9"/>',
  send: '<path d="M4 12l16-8-5 16-4-6z"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  trophy: '<path d="M7 4h10v6a5 5 0 0 1-10 0zM7 6H3v1a4 4 0 0 0 4 4M17 6h4v1a4 4 0 0 1-4 4M12 15v3M8 21h8M9 18h6"/>',
  full: '<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>',
  open: '<path d="M7 11V8a5 5 0 0 1 9.6-2"/><rect x="4" y="11" width="16" height="10" rx="2.5"/>',
  check: '<path d="M5 13l5 5L20 7"/>',
};
export function icon(name) {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'icon'); s.setAttribute('aria-hidden', 'true');
  s.innerHTML = ICONS[name]; // faqat yuqoridagi o'zgarmas shakllar
  return s;
}

/** Personajning kichik rasmi. `live: true` bo'lsa nafas olib turadi. */
export function avatar(hex, size = 48, { live = false } = {}) {
  const c = h('canvas.avatar', { style: { width: `${size}px`, height: `${size * 1.25}px` } });
  const k = Math.min(2, devicePixelRatio || 1), ctx = c.getContext('2d');
  c.width = size * k; c.height = size * 1.25 * k;
  c.hex = hex;
  const paint = (time) => {
    const z = (size * k) / 128;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, c.width, c.height);
    ctx.setTransform(z, 0, 0, z, 68 * z, 150 * z);
    drawAstronaut(ctx, { hex: c.hex, time });
  };
  paint(0);
  c.repaint = () => paint(0);
  if (live) {
    const tick = (t) => { if (c.isConnected) paint(t / 1000); else if (c.wasShown) return; c.wasShown ||= c.isConnected; requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }
  return c;
}

export function toast(text, kind = '') {
  const el = h('div.toast', { 'data-kind': kind }, text);
  document.getElementById('toasts').append(el);
  setTimeout(() => el.remove(), 3600);
}

/** Sahifa ichidagi tasdiqlash oynasi. */
export function confirmBox(title, text, yes, onYes, no = 'Davom etish', danger = true) {
  const d = h('dialog.card.confirm', {},
    h('h2', {}, title), h('p', {}, text),
    h('div.row', {},
      h('button.btn', { onclick: () => d.close() }, no),
      h(danger ? 'button.btn.danger' : 'button.btn.primary', { onclick: () => { d.close(); onYes(); } }, yes)));
  d.addEventListener('close', () => d.remove());
  document.body.append(d);
  d.showModal();
  return d;
}

export const num = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ' ');
