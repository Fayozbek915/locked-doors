/**
 * Real vaqt qatlami (Socket.io): yakka o'yin, xonalar, chat.
 * Bu fayl faqat xabarlarni yo'naltiradi, o'yin qoidalari game/Game.js da.
 */
import { randomInt } from 'node:crypto';
import { userFromCookie } from './auth.js';
import { DIFFICULTIES } from './config.js';
import { Game } from './game/Game.js';
import { LANGS, localize } from './questions/i18n/index.js';
import { createSource, SUBJECTS } from './questions/index.js';

// Adashtiradigan belgilarsiz (0/O, 1/I/L yo'q)
const CODE_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const LETTERS = 'ABCD';

export function mountSockets(io, db, settings, { lanAddresses }) {
  const online = new Map(); // userId -> socket
  const rooms = new Map();  // kod -> xona
  const langOf = new Map(); // userId -> til: har kim savolni o'z tilida ko'radi
  const roomOf = new Map(); // userId -> xona
  const gameOf = new Map(); // userId -> Game
  const dropTimers = new Map(); // userId -> uzilishdan keyingi kutish taymeri

  const send = (userId, event, data) => online.get(userId)?.emit(event, data);
  const validChoice = (c) =>
    SUBJECTS.some((s) => s.id === c?.subject) && DIFFICULTIES.some((d) => d.id === c?.difficulty);

  // Server parolini tanlab topishga qarshi: har akkauntga daqiqasiga 5 ta xato urinish
  const misses = new Map(); // userId -> xato urinishlar vaqti
  const guessesOf = (userId) => {
    const recent = () => (misses.get(userId) ?? []).filter((t) => t > Date.now() - 60_000);
    return { allowed: () => recent().length < 5, miss: () => misses.set(userId, [...recent(), Date.now()]) };
  };

  // ---------- Xonalar (o'yinchi uchun: serverlar) ----------
  const roomView = (room, forId) => ({
    code: room.code, name: room.name, closed: Boolean(room.password),
    password: forId === room.hostId ? room.password : null, // parolni faqat egasi ko'radi
    hostId: room.hostId, subject: room.subject, difficulty: room.difficulty,
    playing: Boolean(room.game), addresses: lanAddresses(),
    players: room.players.map((id) => {
      const u = db.findUser(id);
      return { id, username: u.username, color: u.color };
    }),
  });
  const toRoom = (room, event, data) => room.players.forEach((id) => send(id, event, data));
  const syncRoom = (room) => {
    room.players.forEach((id) => send(id, 'room:state', roomView(room, id)));
    syncList();
  };

  /** Serverlar ro'yxati. Parol emas, faqat uning borligi ko'rinadi. */
  const listView = () => [...rooms.values()].map((r) => ({
    code: r.code, name: r.name, closed: Boolean(r.password), playing: Boolean(r.game),
    subject: r.subject, difficulty: r.difficulty, players: r.players.length, host: db.findUser(r.hostId).username,
  }));
  let listTimer = null; // ko'p o'zgarish ketma-ket kelsa, bitta xabarga yig'iladi
  function syncList() {
    listTimer ??= setTimeout(() => { listTimer = null; io.to('servers').emit('servers:list', listView()); }, 150);
  }

  function newCode() {
    let code;
    do code = Array.from({ length: 5 }, () => CODE_CHARS[randomInt(CODE_CHARS.length)]).join('');
    while (rooms.has(code));
    return code;
  }

  function leaveAll(userId) {
    clearTimeout(dropTimers.get(userId));
    dropTimers.delete(userId);
    gameOf.get(userId)?.leave(userId);
    gameOf.delete(userId);
    const room = roomOf.get(userId);
    if (!room) return;
    roomOf.delete(userId);
    room.players = room.players.filter((id) => id !== userId);
    if (!room.players.length) { rooms.delete(room.code); return syncList(); }
    if (room.hostId === userId) room.hostId = room.players[0];
    syncRoom(room);
  }

  // ---------- O'yin ----------
  function startGame(users, { subject, difficulty }, room = null) {
    const game = new Game({
      players: users, subject, difficulty, settings, send,
      source: createSource(db, subject, difficulty),
      localize: (question, userId) => localize(question, langOf.get(userId)),
      onPlayerEnd(p, won) {
        // Birorta ham eshik ochmagan o'yin reytingga yozilmaydi.
        if (p.doors > 0) {
          db.saveResult({ userId: p.id, mode: game.mode, subject, difficulty, doors: p.doors, score: p.score, won });
        }
        if (gameOf.get(p.id) === game) gameOf.delete(p.id);
      },
      onEnd() { if (room) { room.game = null; syncRoom(room); } },
    });
    if (room) { room.game = game; syncRoom(room); }
    for (const u of users) gameOf.set(u.id, game);
    game.start();
  }

  // ---------- Ulanish ----------
  io.use((socket, next) => {
    const user = userFromCookie(db, socket.handshake.headers.cookie);
    if (!user) return next(new Error('auth'));
    socket.data.userId = user.id;
    next();
  });

  io.on('connection', (socket) => {
    const userId = socket.data.userId;
    const guess = guessesOf(userId);
    const me = () => db.findUser(userId);
    const fail = (message) => socket.emit('app:error', { message });

    // Bitta akkaunt bir vaqtda bitta oynada o'ynaydi.
    const old = online.get(userId);
    online.set(userId, socket);
    const { lang } = socket.handshake.auth;
    langOf.set(userId, LANGS.includes(lang) ? lang : 'uz');
    if (old) { old.emit('session:replaced'); old.disconnect(true); }

    // Qayta ulanish: kutish taymerini bekor qilib, holatni tiklaymiz.
    clearTimeout(dropTimers.get(userId));
    dropTimers.delete(userId);
    const room = roomOf.get(userId);
    if (room) socket.emit('room:state', roomView(room, userId));
    const game = gameOf.get(userId);
    if (game) socket.emit('game:resume', game.snapshot(game.player(userId)));
    else socket.emit('game:none');

    socket.on('solo:start', (choice) => {
      if (!validChoice(choice)) return fail('Fan va qiyinlik darajasini tanlang.');
      leaveAll(userId);
      startGame([me()], choice);
    });

    socket.on('servers:watch', () => { socket.join('servers'); socket.emit('servers:list', listView()); });
    socket.on('servers:unwatch', () => socket.leave('servers'));

    socket.on('room:create', (choice) => {
      if (!validChoice(choice)) return fail('Fan va qiyinlik darajasini tanlang.');
      const name = String(choice.name ?? '').trim().slice(0, 24) || `${me().username} serveri`;
      const password = choice.closed ? String(choice.password ?? '').trim() : null;
      if (choice.closed && (password.length < 4 || password.length > 20)) return fail("Server paroli 4-20 belgidan iborat bo'lsin.");
      leaveAll(userId);
      const r = {
        name, password,
        code: newCode(), hostId: userId, players: [userId], game: null,
        subject: choice.subject, difficulty: choice.difficulty,
      };
      rooms.set(r.code, r);
      roomOf.set(userId, r);
      syncRoom(r);
    });

    socket.on('room:join', (raw) => {
      const code = String(raw?.code ?? '').trim().toUpperCase();
      const r = rooms.get(code);
      if (!r) return fail('Bunday server topilmadi. Kodni tekshiring.');
      if (r.players.includes(userId)) return syncRoom(r);
      if (r.password && raw?.password === undefined) return socket.emit('room:locked', { code, name: r.name });
      if (r.password) {
        if (!guess.allowed()) return fail("Juda ko'p xato parol. Bir daqiqadan so'ng urining.");
        if (String(raw.password).trim() !== r.password) { guess.miss(); return socket.emit('room:locked', { code, name: r.name, wrong: true }); }
      }
      // O'yinchilar soni cheklanmagan. O'yin ketayotgan bo'lsa, yangi kelgan keyingisini xonada kutadi.
      leaveAll(userId);
      r.players.push(userId);
      roomOf.set(userId, r);
      syncRoom(r);
      toRoom(r, 'chat:message', { system: true, text: `${me().username} serverga qo'shildi` });
    });

    socket.on('room:settings', (choice) => {
      const r = roomOf.get(userId);
      if (!r || r.hostId !== userId || r.game || !validChoice(choice)) return;
      r.subject = choice.subject;
      r.difficulty = choice.difficulty;
      syncRoom(r);
    });

    socket.on('room:start', () => {
      const r = roomOf.get(userId);
      if (!r || r.game) return;
      if (r.hostId !== userId) return fail("O'yinni server egasi boshlaydi.");
      const ready = r.players.filter((id) => online.has(id));
      if (ready.length < 2) return fail("Kamida ikki o'yinchi kerak. Do'stingizga kodni yuboring.");
      startGame(ready.map((id) => db.findUser(id)), r, r);
    });

    socket.on('leave', () => leaveAll(userId));

    socket.on('game:answer', (a) => gameOf.get(userId)?.answer(userId, a?.door, a?.index));

    // ---------- Chat ----------
    let tokens = 6; // spamga qarshi: soniyasiga 1 ta, birdaniga 6 tagacha xabar
    let last = Date.now();
    const allowed = () => {
      tokens = Math.min(6, tokens + (Date.now() - last) / 1000);
      last = Date.now();
      if (tokens < 1) return false;
      tokens--;
      return true;
    };

    socket.on('chat:send', (m) => {
      const r = roomOf.get(userId);
      const text = String(m?.text ?? '').trim().slice(0, settings.maxChatLength);
      if (!r || !text) return;
      if (!allowed()) return fail('Xabarlar juda tez yuborilyapti.');
      toRoom(r, 'chat:message', { userId, username: me().username, text });
    });

    /** "Yordam so'rash": o'yinchining savoli variantlari bilan do'stiga boradi. */
    socket.on('chat:help', () => {
      const r = roomOf.get(userId);
      const p = r?.game?.player(userId);
      if (!p || p.left || r.game.phase !== 'question' || p.answered) return;
      if (!allowed()) return fail('Xabarlar juda tez yuborilyapti.');
      r.players.forEach((id) => {
        const { text, options } = localize(p.question, langOf.get(id));
        send(id, 'chat:message', {
          userId, username: me().username, door: r.game.door,
          help: { text, options: options.map((o, i) => `${LETTERS[i]}) ${o}`) },
        });
      });
    });

    socket.on('disconnect', () => {
      if (online.get(userId) !== socket) return; // yangi oyna allaqachon ulangan
      online.delete(userId);
      // Yakka o'yinda taymer yuraveradi. Xonada esa sherigi cheksiz kutib qolmasin.
      if (roomOf.has(userId)) {
        dropTimers.set(userId, setTimeout(() => leaveAll(userId), settings.reconnectMs));
      }
    });
  });
}
