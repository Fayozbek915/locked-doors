/** Kirish nuqtasi: ekranlar orasida o'tish va soket xabarlarini tarqatish. */
import { io } from '/vendor/socket.io.esm.min.js';
import { api } from './api.js';
import { sound } from './audio.js';
import { Chat } from './chat.js';
import { h, toast } from './dom.js';
import { initFullscreen } from './fullscreen.js';
import { GameUI } from './game-ui.js';
import { lang, t } from './i18n.js';
import { Stage } from './render/stage.js';
import * as screens from './screens.js';

const root = document.getElementById('screen');
const stage = new Stage(document.getElementById('stage'));
stage.onStep = sound.step;

let meta, me, socket, chat, room = null, game = null;
let screen = '';
const query = new URLSearchParams(location.search);
// O'yin alohida oynada (.exe) ochilgan: brauzer tugmalari yo'q, menyuda "O'yinni yopish" ko'rinadi.
if (query.has('ilova')) sessionStorage.setItem('ld-ilova', query.get('ilova'));
const ownWindow = sessionStorage.getItem('ld-ilova') === '1';
let invite = query.get('room')?.toUpperCase().slice(0, 5) || null;
const choice = { subject: 'matematika', difficulty: 'oson' };

const hexOfColor = (id) => meta.colors.find((c) => c.id === id)?.hex ?? '#e5383b';
const send = (event, data) => socket.emit(event, data);

function show(name, el) {
  const menuBefore = document.body.dataset.screen !== 'game';
  if (screen === 'servers' && name !== 'servers') send('servers:unwatch');
  screen = name;
  document.body.dataset.screen = name;
  root.replaceChildren(el);
  root.scrollTop = 0;
  if (name !== 'game' && (!menuBefore || stage.act.type === 'idle')) stage.attract(hexOfColor(me?.color));
}

function endGame() { game?.destroy(); game = null; }

// ---------- Ekranlar ----------
function showAuth() {
  show('auth', screens.authScreen({
    meta, invite, onColor: (hex) => stage.attract(hex),
    onDone: (user) => { me = user; connect(); },
  }));
}

async function showHome() {
  endGame();
  let stats = null;
  try { ({ stats } = await api('me')); } catch (e) { if (e.status === 401) return location.reload(); toast(e.message, 'error'); }
  show('home', screens.homeScreen({
    me, stats, meta,
    onQuit: meta.desktop || ownWindow ? async () => { if (meta.desktop) await api('quit', {}).catch(() => {}); window.close(); root.replaceChildren(h('div.screen', {}, h('div.card.confirm', {}, h('h2', {}, "O'yin yopildi"), h('p', {}, 'Bu oynani yopishingiz mumkin (Alt + F4).')))); } : null,
    onColor: (hex) => stage.attract(hex),
    onLogout: async () => { await api('logout', {}).catch(() => {}); socket.disconnect(); me = null; showAuth(); },
    go: (to) => ({ solo: showSolo, friend: showFriend, leaderboard: showLeaders })[to](),
  }));
}

const showSolo = () => show('pick', screens.pickScreen({
  meta, choice, title: "Yakka o'yin", action: 'Boshlash', onBack: showHome, onStart: (c) => send('solo:start', c),
}));
const showCreate = () => show('pick', screens.pickScreen({
  meta, choice, title: 'Yangi server', action: 'Server ochish', server: { name: t(`${me.username} serveri`).slice(0, 24) }, onBack: showFriend, onStart: (c) => { choice.subject = c.subject; choice.difficulty = c.difficulty; send('room:create', c); },
}));
function showFriend() {
  if (meta.offline) return show('friend', screens.serverScreen({ onBack: showHome, onOpen: openServer }));
  show('servers', screens.serversScreen({ meta, onBack: showHome, onCreate: showCreate, onCode: join, onJoin: (s) => joinRoom(s.code) }));
  send('servers:watch');
}

/** Android ilova: do'st bilan o'yin kompyuterdagi serverda boradi, shu manzilga o'tamiz. */
function openServer(raw) {
  try {
    const url = new URL(/^https?:\/\//i.test(raw.trim()) ? raw.trim() : `http://${raw.trim()}`);
    if (!url.hostname.includes('.')) throw new Error();
    if (!url.port && url.protocol === 'http:' && /^[\d.]+$/.test(url.hostname)) url.port = 3000;
    localStorage.setItem('ld-server', url.host);
    location.href = url.href;
  } catch { toast('Manzil 192.168.1.5:3000 kabi bo\'ladi. Tekshirib qayta kiriting.', 'error'); }
}
const showLeaders = () => show('leaders', screens.leaderboardScreen({ me, meta, onBack: showHome }));

function showRoom() {
  const typing = document.activeElement === chat.input;
  show('room', screens.roomScreen({
    room, me, meta, chat, onStart: () => send('room:start'), onSettings: (c) => send('room:settings', c),
    onLeave: () => { send('leave'); room = null; showFriend(); },
  }));
  if (typing) chat.input.focus(); // kimdir qo'shilganda yozayotgan xabar uzilmasin
}

function joinRoom(code, password) { send('room:join', { code, password }); }

/** Kod ("ABCDE"), taklif havolasi yoki IP-manzil ("192.168.1.5:3000") qabul qilinadi. */
function join(raw) {
  const text = raw.trim();
  if (/^[a-z0-9]{5}$/i.test(text)) return joinRoom(text);
  try {
    const url = new URL(/^https?:\/\//i.test(text) ? text : `http://${text}`);
    if (!/[.:]/.test(url.host) && url.hostname !== 'localhost') throw new Error();
    const code = url.searchParams.get('room') ?? url.pathname.slice(1);
    if (url.host === location.host && code) return joinRoom(code);
    location.href = `${url.origin}/${code ? `?room=${encodeURIComponent(code)}` : ''}`;
  } catch { toast('Kod 5 ta belgidan iborat. Tekshirib qayta kiriting.', 'error'); }
}

// ---------- O'yin ----------
function openGame(info) {
  endGame();
  document.querySelectorAll('dialog[open]').forEach((d) => d.close());
  stage.act = { type: 'busy' };
  const colors = new Map(info.players.map((p) => [p.id, hexOfColor(p.color)]));
  // Ikkalasi bir xil rang tanlagan bo'lsa, sherik boshqa rangda ko'rinadi.
  if (colors.size === 2 && new Set(colors.values()).size === 1) {
    const other = info.players.find((p) => p.id !== me.id);
    colors.set(other.id, meta.colors.find((c) => c.hex !== colors.get(me.id)).hex);
  }
  const hexOf = (id) => colors.get(id);
  const people = info.players.map((p) => ({ id: p.id, me: p.id === me.id, username: info.players.length > 1 ? p.username : '', hex: hexOf(p.id) }));
  if (people.length > 2) people.sort((a, b) => b.me - a.me);
  stage.setPlayers(people);
  stage.lastDoor = info.totalDoors;
  chat?.toggle(false);
  game = new GameUI({
    stage, send, me, meta, hexOf, chat,
    exit: () => { send('leave'); room = null; showHome(); },
    again: () => { if (room) { endGame(); showRoom(); } else if (info.mode === 'multi') showHome(); else { endGame(); send('solo:start', { subject: info.subject, difficulty: info.difficulty }); } },
  }, info);
  show('game', game.el);
  info.players.filter((p) => p.left).forEach((p) => game.onPlayerLeft({ userId: p.id }));
}

function connect() {
  chat = null;
  socket = io({ transports: ['websocket', 'polling'], auth: { lang } });

  socket.on('connect', () => {
    if (screen === 'servers') send('servers:watch');
    document.body.classList.remove('offline');
    chat ??= new Chat({
      send, myId: me.id,
      colorOf: (id) => hexOfColor(room?.players.find((p) => p.id === id)?.color),
    });
  });
  socket.on('disconnect', (why) => { if (why !== 'io client disconnect') document.body.classList.add('offline'); });
  socket.on('connect_error', (e) => { if (e.message === 'auth') location.reload(); });
  socket.on('session:replaced', () => {
    endGame(); socket.disconnect();
    show('blocked', h('div.screen', {}, h('div.card.confirm', {}, h('h2', {}, "O'yin boshqa oynada ochildi"), h('p', {}, "Bitta akkaunt bilan bir vaqtda faqat bitta oynada o'ynash mumkin."),
      h('button.btn.primary', { type: 'button', onclick: () => location.reload() }, 'Shu yerda davom etish'))));
  });
  socket.on('servers:list', (list) => { if (screen === 'servers') root.firstElementChild.setList(list); });
  socket.on('room:locked', ({ code, name, wrong }) => screens.passwordBox({ name, wrong, onSubmit: (p) => joinRoom(code, p) }));
  socket.on('app:error', ({ message }) => toast(message, 'error'));

  // Ulangandan keyin server yo davom etayotgan o'yinni yuboradi, yo "o'yin yo'q" deydi.
  socket.on('game:none', () => {
    if (game && !game.over) { toast("Aloqa uzilgan paytda o'yin tugadi.", 'error'); endGame(); room = null; return showHome(); }
    if (invite) { const code = invite; invite = null; history.replaceState(null, '', '/'); return showHome().then(() => joinRoom(code)); }
    if (!game && (!screen || screen === 'auth')) { if (room) showRoom(); else showHome(); }
  });

  socket.on('room:state', (r) => {
    const joined = !room;
    room = r;
    if (joined) { chat.list.replaceChildren(); }
    if (!game && (joined || screen === 'room')) showRoom();
  });
  socket.on('chat:message', (m) => chat.add(m));

  socket.on('game:start', (info) => { openGame(info); stage.intro(info.remainingMs); });
  socket.on('game:resume', (info) => {
    openGame(info);
    stage.resume(info.door, new Set(info.players.filter((p) => p.answered).map((p) => p.id)));
    if (info.phase === 'question') game.onDoor({ ...info, remainingMs: info.remainingMs }, info.players.find((p) => p.id === me.id).answered);
  });
  socket.on('game:door', (d) => game?.onDoor(d));
  socket.on('game:correct', (d) => game?.onCorrect(d));
  socket.on('game:open', (d) => game?.onOpen(d));
  socket.on('game:player-left', (d) => game?.onPlayerLeft(d));
  socket.on('game:over', (r) => game?.onOver(r));
}

// ---------- Ishga tushirish ----------
document.body.dataset.offline = t('Aloqa uzildi, qayta ulanmoqda…');
initFullscreen();
document.addEventListener('click', (e) => { if (e.target.closest('.btn, .icon-btn, [role=radio]')) sound.click(); });
try {
  meta = await api('meta');
  if (meta.desktop) new EventSource('/api/window'); // .exe oyna yopilganini shu orqali biladi
  if (query.has('xato')) {
    history.replaceState(null, '', location.pathname);
    toast(query.get('xato') === 'internet' ? "Internetdagi serverga ulanib bo'lmadi. Hozircha yakka o'ynashingiz mumkin."
      : "Bu manzil ochilmadi. Kompyuterda o'yin yoqilganini va Wi-Fi bir xil ekanini tekshiring.", 'error');
  }
  try { ({ user: me } = await api('me')); connect(); } catch (e) { if (e.status !== 401) throw e; showAuth(); }
} catch (e) {
  root.replaceChildren(h('div.screen', {}, h('div.card.confirm', {}, h('h2', {}, "O'yin yuklanmadi"), h('p', {}, e.message),
    h('button.btn.primary', { type: 'button', onclick: () => location.reload() }, 'Qayta urinish'))));
}
