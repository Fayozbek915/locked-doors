/** Menyu ekranlari. Har bir funksiya tayyor DOM element qaytaradi. */
import { api } from './api.js';
import { avatar, h, icon, num, toast } from './dom.js';
import { fullscreenButton } from './fullscreen.js';
import { lang, LANGS, raw, setLang, t } from './i18n.js';

const corner = () => h('div.corner', {},
  h('div.langs', { role: 'group', 'aria-label': 'Til' }, LANGS.map(([id, name]) => h('button', { type: 'button', 'aria-pressed': String(id === lang), 'aria-label': name, title: name, lang: id, onclick: () => id !== lang && setLang(id) }, id.toUpperCase()))),
  fullscreenButton());

export const logo = (small) => h(small ? 'p.logo.small' : 'h1.logo', { 'aria-label': 'Locked Doors' },
  h('span', {}, 'LOCKED'), h('span', {}, 'D', h('i', {}, icon('lock')), 'ORS'));

const head = (title, onBack) => h('header.screen-head', {},
  h('button.icon-btn', { type: 'button', 'aria-label': 'Orqaga', onclick: onBack }, icon('back')), h('h1', {}, title));

function colorPicker(colors, selected, onPick) {
  const group = h('div.colors', { role: 'radiogroup', 'aria-label': 'Skafandr rangi' });
  group.append(...colors.map((c) => h('button.swatch', {
    type: 'button', role: 'radio', 'aria-checked': c.id === selected, 'aria-label': c.name, title: c.name, style: { '--c': c.hex },
    onclick: (e) => {
      group.querySelectorAll('.swatch').forEach((s) => s.setAttribute('aria-checked', s === e.currentTarget));
      onPick(c);
    },
  })));
  return group;
}

// ---------- Kirish / ro'yxatdan o'tish ----------
export function authScreen({ meta, onDone, onColor, invite }) {
  let mode = 'register';
  let color = meta.colors[Math.floor(Math.random() * meta.colors.length)];
  const preview = avatar(color.hex, 84, { live: true });
  const error = h('p.error', { role: 'alert' });
  const name = h('input', { type: 'text', name: 'username', autocomplete: 'username', minlength: 3, maxlength: 16, required: true, autocapitalize: 'off', spellcheck: 'false' });
  const pass = h('input', { type: 'password', name: 'password', minlength: 6, maxlength: 100, required: true });
  const submit = h('button.btn.primary.big', { type: 'submit' });
  const colorField = h('div.color-field', {}, preview, h('div', {}, h('span.label', {}, 'Skafandr rangi'),
    colorPicker(meta.colors, color.id, (c) => { color = c; preview.hex = c.hex; onColor(c.hex); })));
  const tabs = { login: h('button', { type: 'button', role: 'tab', onclick: () => set('login') }, 'Kirish'), register: h('button', { type: 'button', role: 'tab', onclick: () => set('register') }, "Ro'yxatdan o'tish") };
  function set(m) {
    mode = m; error.textContent = '';
    for (const [k, t] of Object.entries(tabs)) t.setAttribute('aria-selected', k === m);
    colorField.hidden = m === 'login';
    pass.autocomplete = m === 'login' ? 'current-password' : 'new-password';
    submit.textContent = t(m === 'login' ? 'Kirish' : 'Akkaunt ochish');
  }
  const form = h('form.card.auth', {
    onsubmit: async (e) => {
      e.preventDefault(); error.textContent = ''; submit.disabled = true;
      try {
        const { user } = await api(mode, { username: name.value, password: pass.value, color: color.id });
        onDone(user);
      } catch (err) { error.textContent = t(err.message); submit.disabled = false; }
    },
  },
  h('div.tabs', { role: 'tablist' }, tabs.register, tabs.login),
  invite && h('p.invite', {}, `Do'stingiz sizni ${invite} serveriga chaqirdi. Avval akkauntga kiring.`),
  h('label', {}, h('span.label', {}, 'Foydalanuvchi nomi'), name),
  h('label', {}, h('span.label', {}, 'Parol (kamida 6 belgi)'), pass),
  colorField, error, submit);
  onColor(color.hex);
  set('register');
  return h('div.screen.auth-screen', {}, corner(), h('div.hero', {}, logo(), h('p.tagline', {}, '20 ta eshik. 25 soniya. Ortingda maxluq.')), form);
}

// ---------- Bosh menyu ----------
export function homeScreen({ me, stats, meta, go, onColor, onLogout, onQuit }) {
  const hexOf = (id) => meta.colors.find((c) => c.id === id).hex;
  const pic = avatar(hexOf(me.color), 76, { live: true });
  const stat = (label, value) => h('div', {}, h('dt', {}, label), h('dd', {}, value));
  const picker = h('div.color-row', { hidden: true }, colorPicker(meta.colors, me.color, async (c) => {
    try { await api('color', { color: c.id }); me.color = c.id; pic.hex = c.hex; onColor(c.hex); } catch (e) { toast(e.message, 'error'); }
  }));
  return h('div.screen.home', {},
    corner(),
    h('div.hero', {}, logo()),
    h('div.home-grid', {},
      h('nav.menu', { 'aria-label': 'Asosiy menyu' },
        h('button.btn.primary.big', { type: 'button', onclick: () => go('solo') }, "Yakka o'yin"),
        h('button.btn.big.friend', { type: 'button', onclick: () => go('friend') }, 'Serverlar'),
        h('button.btn.big', { type: 'button', onclick: () => go('leaderboard') }, icon('trophy'), 'Reyting'),
        onQuit && h('button.btn.big', { type: 'button', onclick: onQuit }, "O'yinni yopish")),
      h('section.card.profile', { 'aria-label': 'Profil' },
        h('div.profile-top', {}, pic, h('div', {}, h('h2', {}, raw(me.username)), h('p', {}, stats ? `Reytingda ${stats.place}-o'rin` : "Hali o'ynamagansiz"))),
        h('dl.stats', {}, stat('Ball', num(stats?.score ?? 0)), stat('Eshiklar', num(stats?.doors ?? 0)), stat("G'alabalar", num(stats?.wins ?? 0))),
        picker,
        h('div.row', {},
          h('button.btn.slim', { type: 'button', onclick: () => { picker.hidden = !picker.hidden; } }, "Rangni o'zgartirish"),
          h('button.btn.slim', { type: 'button', onclick: onLogout }, 'Chiqish')))));
}

// ---------- Fan va daraja tanlash ----------
const SIGNS = { matematika: '√x', fizika: 'E=mc²', kimyo: 'H₂O', biologiya: 'DNK', tarix: '1336', geografiya: '41°N', informatika: '</>', onatili: "O'z", ingliz: 'ABC', mantiq: '1,2,?' };
const HINTS = { oson: "10 balldan", ortacha: '20 balldan', qiyin: '30 balldan' };

export function pickScreen({ meta, choice, title, action, onBack, onStart, server }) {
  const name = h('input', { type: 'text', maxlength: 24, value: server?.name });
  const password = h('input', { type: 'text', minlength: 4, maxlength: 20, autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false' });
  const passField = h('label', { hidden: true }, h('span.label', {}, 'Server paroli (4-20 belgi)'), password);
  let closed = false;
  const kind = (value, title2, hint) => h('button.level', { type: 'button', role: 'radio', 'aria-checked': closed === value, onclick: (e) => {
    closed = value; passField.hidden = !value; password.required = value;
    e.currentTarget.parentNode.querySelectorAll('[role=radio]').forEach((b) => b.setAttribute('aria-checked', b === e.currentTarget));
    if (value) password.focus();
  } }, h('b', {}, title2), h('small', {}, hint));
  const start = h('button.btn.primary.big', { type: 'submit' }, action);
  const radio = (key, item, cls, ...content) => h(`button.${cls}`, {
    type: 'button', role: 'radio', 'aria-checked': choice[key] === item.id,
    onclick: (e) => { choice[key] = item.id; e.currentTarget.parentNode.querySelectorAll('[role=radio]').forEach((b) => b.setAttribute('aria-checked', b === e.currentTarget)); },
  }, ...content);
  return h('div.screen.pick', {}, head(title, onBack),
    h('form.card', { onsubmit: (e) => { e.preventDefault(); onStart(server ? { ...choice, name: name.value, closed, password: password.value } : { ...choice }); } },
      server && [h('label', {}, h('span.label', {}, 'Server nomi'), name),
        h('div.levels.kinds', { role: 'radiogroup', 'aria-label': 'Server turi' }, kind(false, 'Ochiq server', 'Istagan odam kiradi'), kind(true, 'Yopiq server', 'Faqat parol bilan')), passField],
      h('h2', {}, 'Fan'),
      h('div.subjects', { role: 'radiogroup', 'aria-label': 'Fan' }, meta.subjects.map((s) => radio('subject', s, 'subject', h('i', { 'aria-hidden': 'true' }, SIGNS[s.id] ?? '?'), h('span', {}, s.name)))),
      h('h2', {}, 'Qiyinlik darajasi'),
      h('div.levels', { role: 'radiogroup', 'aria-label': 'Qiyinlik darajasi' }, meta.difficulties.map((d) => radio('difficulty', d, 'level', h('b', {}, d.name), h('small', {}, HINTS[d.id])))),
      start));
}

// ---------- Serverlar ----------
/** `setList` orqali ro'yxat jonli yangilanadi. */
export function serversScreen({ meta, onBack, onCreate, onJoin, onCode }) {
  const nameOf = (list, id) => list.find((i) => i.id === id)?.name ?? '';
  const list = h('ul.servers', { 'aria-live': 'polite' });
  const input = h('input', { type: 'text', placeholder: 'Kod yoki manzil', 'aria-label': 'Server kodi yoki manzil', autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false', required: true });
  const el = h('div.screen.servers-screen', {}, head('Serverlar', onBack),
    h('button.btn.primary.big', { type: 'button', onclick: onCreate }, 'Server ochish'),
    h('section.card', {}, h('h2', {}, 'Ochilgan serverlar'), list,
      h('form.code-form', { onsubmit: (e) => { e.preventDefault(); onCode(input.value); } }, input, h('button.btn.friend', { type: 'submit' }, "Qo'shilish"))));
  el.setList = (servers) => list.replaceChildren(...(servers.length ? servers.map((s) => h('li', {},
    h('button.server', { type: 'button', onclick: () => onJoin(s) },
      h('i', { class: s.closed ? 'closed' : 'free', 'aria-hidden': 'true' }, icon(s.closed ? 'lock' : 'open')),
      h('span.server-main', {}, h('b', {}, raw(s.name)), h('small', {}, raw(`${t(nameOf(meta.subjects, s.subject))}, ${t(nameOf(meta.difficulties, s.difficulty)).toLowerCase()}${s.playing ? `. ${t("O'yin ketmoqda")}` : ''}`))),
      h('span.server-side', {}, h('b', {}, `${s.players} kishi`), h('small', {}, s.closed ? 'Yopiq' : 'Ochiq')))))
    : [h('li.empty', {}, "Hozir ochiq turgan server yo'q. Birinchisini siz oching!")]));
  el.setList([]);
  return el;
}

/** Yopiq serverga kirish oynasi. */
export function passwordBox({ name, wrong, onSubmit }) {
  const input = h('input', { type: 'text', 'aria-label': 'Server paroli', maxlength: 20, required: true, autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false' });
  const d = h('dialog.card.confirm', {}, h('h2', {}, raw(name)), h('p', {}, "Bu yopiq server. Kirish uchun parolni yozing."),
    h('form.password-form', { onsubmit: (e) => { e.preventDefault(); d.close(); onSubmit(input.value); } }, input,
      wrong && h('p.error', { role: 'alert' }, "Parol noto'g'ri. Qayta urining."),
      h('div.row', {}, h('button.btn', { type: 'button', onclick: () => d.close() }, 'Bekor qilish'), h('button.btn.primary', { type: 'submit' }, 'Kirish'))));
  d.addEventListener('close', () => d.remove());
  document.body.append(d); d.showModal(); input.focus();
}

/** Faqat Android ilovada: do'st bilan o'ynash uchun kompyuterdagi o'yin manzili. */
export function serverScreen({ onBack, onOpen }) {
  const input = h('input.code-input', { type: 'text', inputmode: 'url', placeholder: '192.168.1.5:3000', 'aria-label': "O'yin manzili", autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', required: true, value: localStorage.getItem('ld-server') });
  return h('div.screen.friend-screen', {}, head('Serverlar', onBack),
    h('form.card.server-form', { onsubmit: (e) => { e.preventDefault(); onOpen(input.value); } },
      h('h2', {}, "O'yin manzilini kiriting"),
      h('p', {}, "Kompyuterda LockedDoors.exe ni yoqing, server oching va u yerdagi manzilni shu yerga yozing. Telefon va kompyuter bitta Wi-Fi da bo'lsin."),
      input, h('button.btn.big.friend', { type: 'submit' }, 'Ulanish'),
      h('p.small', {}, "U yerda alohida akkaunt ochasiz: ball va reyting kompyuterda saqlanadi.")));
}

export function roomScreen({ room, me, meta, chat, onLeave, onStart, onSettings }) {
  const host = room.hostId === me.id, full = room.players.length > 1 && !room.playing;
  const port = location.port ? `:${location.port}` : '';
  const local = ['localhost', '127.0.0.1'].includes(location.hostname);
  const address = local && room.addresses[0] ? room.addresses[0] + port : location.host;
  const link = `${location.protocol}//${address}/?room=${room.code}`;
  const copy = async (text, what) => {
    try { await navigator.clipboard.writeText(text); } catch {
      // http orqali ochilganda clipboard API ishlamaydi
      const t = h('textarea', {}, text); document.body.append(t); t.select(); document.execCommand('copy'); t.remove();
    }
    toast(`${what} nusxalandi`);
  };
  const select = (key, items) => h('select', { 'aria-label': { subject: 'Fan', difficulty: 'Qiyinlik' }[key], onchange: (e) => onSettings({ subject: room.subject, difficulty: room.difficulty, [key]: e.target.value }) },
    items.map((i) => h('option', { value: i.id, selected: i.id === room[key] }, i.name)));
  const nameOf = (list, id) => list.find((i) => i.id === id).name;
  const n = room.players.length, size = n > 4 ? 44 : 72;
  const seat = (p) => h('div.seat', {}, avatar(meta.colors.find((c) => c.id === p.color).hex, size, { live: n <= 4 }), h('b', {}, raw(p.username)), h('small', {}, p.id === room.hostId ? 'Server egasi' : p.id === me.id ? 'Siz' : "Do'st"));
  const free = h('div.seat.empty', {}, h('span.dots', {}, h('i'), h('i'), h('i')), h('b', {}, "Yana qo'shilish mumkin"), h('small', {}, 'Kodni yuboring'));
  const waiting = room.playing ? "O'yin ketmoqda. Tugashi bilan yangisini boshlash mumkin." : "O'yinni server egasi boshlaydi.";

  return h('div.screen.room', {}, head(raw(room.name), onLeave),
    h('div.room-grid', {},
      h('section.card', {},
        h('span.label', {}, room.closed ? 'Yopiq server kodi' : 'Ochiq server kodi'),
        h('div.code-row', {}, h('output.code', {}, raw(room.code)), h('button.btn.slim', { type: 'button', onclick: () => copy(room.code, 'Kod') }, 'Nusxalash')),
        h('div.address', {}, h('span', {}, 'Manzil: ', h('b', {}, raw(address))), h('button.btn.slim', { type: 'button', onclick: () => copy(link, 'Havola') }, 'Taklif havolasi')),
        room.password && h('div.address', {}, h('span', {}, 'Parol: ', h('b', {}, raw(room.password))), h('button.btn.slim', { type: 'button', onclick: () => copy(room.password, 'Parol') }, 'Nusxalash')),
        h('div.seats', { class: `seats${n > 4 ? ' many' : ''}` }, room.players.map(seat), free),
        host ? h('div.room-set', {}, select('subject', meta.subjects), select('difficulty', meta.difficulties))
          : h('p.room-info', {}, raw(`${t(nameOf(meta.subjects, room.subject))}, ${t(nameOf(meta.difficulties, room.difficulty)).toLowerCase()}`)),
        h('p.small', {}, n > 2 ? "Kim xato qilsa, maxluq faqat o'shani tutadi. Qolganlar davom etadi." : "Ikki kishi o'ynasa, bittasining xatosi ikkalasini ham tuttiradi."),
        host ? h('button.btn.primary.big', { type: 'button', disabled: !full, onclick: onStart }, full ? `O'yinni boshlash (${n} o'yinchi)` : room.playing ? "O'yin ketmoqda" : "Do'stingiz kutilmoqda")
          : h('p.wait', {}, waiting)),
      chat.el));
}

// ---------- Reyting ----------
export function leaderboardScreen({ me, meta, onBack }) {
  const body = h('div.board', { 'aria-live': 'polite' });
  const row = (r) => h('li', { class: r.id === me.id ? 'me' : null },
    h('span.place', { 'data-place': r.place }, r.place), avatar(meta.colors.find((c) => c.id === r.color).hex, 30),
    h('b', {}, raw(r.username)), h('span.sub', {}, `${num(r.doors)} eshik, ${r.wins} g'alaba`), h('strong', {}, num(r.score)));
  const load = async (subject) => {
    body.replaceChildren(h('p.small', {}, 'Yuklanmoqda…'));
    try {
      const { top, me: mine } = await api(`leaderboard?subject=${subject}`);
      if (!top.length) return body.replaceChildren(h('p.empty', {}, "Bu yerda hali natija yo'q. Birinchi bo'lib o'ynang!"));
      body.replaceChildren(h('ol', {}, top.map(row), mine && !top.some((r) => r.id === mine.id) && row(mine)));
    } catch (e) { body.replaceChildren(h('p.error', {}, e.message)); }
  };
  load('');
  return h('div.screen.leaders', {}, head('Reyting', onBack),
    h('div.card', {}, h('select', { 'aria-label': 'Fan', onchange: (e) => load(e.target.value) },
      h('option', { value: '' }, 'Barcha fanlar'), meta.subjects.map((s) => h('option', { value: s.id }, s.name))), body));
}
