import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { io as connect } from 'socket.io-client';
import { createApp } from '../server/app.js';
import { config } from '../server/config.js';
import { openDb } from '../server/db.js';

// Haqiqiy server, faqat kutish vaqtlari qisqartirilgan.
const settings = { ...config, answerMs: 400, walkMs: 5, introMs: 5, reconnectMs: 150 };
let server, base;
const sockets = [];

before(async () => {
  server = createApp(openDb(':memory:'), settings);
  await new Promise((r) => server.http.listen(0, r));
  base = `http://localhost:${server.http.address().port}`;
});
after(() => { sockets.forEach((s) => s.disconnect()); server.io.close(); });

const post = (path, body, cookie = '') =>
  fetch(base + path, { method: 'POST', headers: { 'content-type': 'application/json', cookie }, body: JSON.stringify(body) });

async function player(username) {
  const res = await post('/api/register', { username, password: 'maxfiy1', color: 'kok' });
  assert.equal(res.status, 200);
  const cookie = res.headers.get('set-cookie').split(';')[0];
  const { user } = await res.json();
  const socket = connect(base, { extraHeaders: { cookie }, forceNew: true });
  sockets.push(socket);
  const once = (event) => new Promise((r) => socket.once(event, r));
  await once('game:none');
  return { user, cookie, socket, once };
}
const right = (p) => server.io && correctOf.get(p.user.id);

// Test uchun to'g'ri javobni server ichidan olamiz: mijozga u yuborilmaydi.
import { Game } from '../server/game/Game.js';
const correctOf = new Map();
const begin = Game.prototype.beginDoor;
Game.prototype.beginDoor = function () { begin.call(this); for (const p of this.players) if (p.question) correctOf.set(p.id, p.question.correct); };

const choice = { subject: 'matematika', difficulty: 'oson' };

test("ro'yxatdan o'tish: band nom, qisqa parol va xato parol rad etiladi", async () => {
  await player('Anvar');
  assert.equal((await post('/api/register', { username: 'anvar', password: 'maxfiy1', color: 'kok' })).status, 409);
  assert.equal((await post('/api/register', { username: 'Yangi', password: '123', color: 'kok' })).status, 400);
  assert.equal((await post('/api/login', { username: 'Anvar', password: 'xato-parol' })).status, 401);
  assert.equal((await post('/api/login', { username: 'Anvar', password: 'maxfiy1' })).status, 200);
});

test("yakka o'yin: 20 ta eshik, g'alaba va reyting", async () => {
  const p = await player('Yakka');
  p.socket.on('game:door', (d) => {
    assert.equal(d.question.options.length, 4);
    assert.ok(!('correct' in d.question), "to'g'ri javob mijozga yuborilmasligi kerak");
    p.socket.emit('game:answer', { door: d.door, index: right(p) });
  });
  const over = p.once('game:over');
  p.socket.emit('solo:start', choice);
  const r = await over;
  assert.equal(r.reason, 'win');
  assert.equal(r.door, 20);
  assert.equal(r.players[0].score, 20 * 10 + 100);
  const board = await (await fetch(`${base}/api/leaderboard?subject=matematika`, { headers: { cookie: p.cookie } })).json();
  assert.equal(board.me.score, 300);
  assert.equal(board.me.wins, 1);
});

test("noto'g'ri javobda va vaqt tugaganda o'yin tugaydi", async () => {
  const p = await player('Xato');
  p.socket.emit('solo:start', choice);
  const d = await p.once('game:door');
  p.socket.emit('game:answer', { door: d.door, index: (right(p) + 1) % 4 });
  const wrong = await p.once('game:over');
  assert.equal(wrong.reason, 'wrong');
  assert.equal(wrong.reveal.correct, right(p));

  p.socket.emit('solo:start', choice);
  await p.once('game:door');
  const t = Date.now();
  assert.equal((await p.once('game:over')).reason, 'timeout');
  assert.ok(Date.now() - t >= settings.answerMs - 40);
});

test('xona: ikki xil savol, chat, yordam, eshik ikkalasi javob bergach ochiladi', async () => {
  const [a, b, c] = [await player('Birinchi'), await player('Ikkinchi'), await player('Uchinchi')];
  a.socket.emit('room:create', choice);
  const room = await a.once('room:state');
  assert.match(room.code, /^[A-Z2-9]{5}$/);
  b.socket.emit('room:join', { code: room.code.toLowerCase() });
  assert.equal((await b.once('room:state')).players.length, 2);
  c.socket.emit('room:join', { code: 'YOQ99' });
  assert.match((await c.once('app:error')).message, /topilmadi/);

  const doors = [a.once('game:door'), b.once('game:door')];
  a.socket.emit('room:start');
  const [da, db_] = await Promise.all(doors);
  assert.notEqual(da.question.text, db_.question.text);

  let msg = b.once('chat:message');
  a.socket.emit('chat:help');
  msg = await msg;
  assert.equal(msg.help.text, da.question.text);
  let reply = a.once('chat:message');
  b.socket.emit('chat:send', { text: 'Javob: B' });
  reply = await reply;
  assert.equal(reply.text, 'Javob: B');

  let opened = false;
  a.socket.once('game:open', () => { opened = true; });
  const ok = b.once('game:correct');
  a.socket.emit('game:answer', { door: 1, index: right(a) });
  await ok;
  await new Promise((r) => setTimeout(r, 40));
  assert.equal(opened, false, 'bitta javob bilan eshik ochilmaydi');
  const open = a.once('game:open');
  const next = [a.once('game:door'), b.once('game:door')];
  b.socket.emit('game:answer', { door: 1, index: right(b) });
  await open;
  assert.equal((await Promise.all(next))[0].door, 2);

  // Bittasi xato qilsa, ikkalasi ham tutiladi.
  const overs = [a.once('game:over'), b.once('game:over')];
  b.socket.emit('game:answer', { door: 2, index: (right(b) + 1) % 4 });
  const [oa, ob] = await Promise.all(overs);
  assert.equal(oa.culpritId, b.user.id);
  assert.equal(ob.reason, 'wrong');
});

test("do'st uzilib qolsa, qolgan o'yinchi davom etadi", async () => {
  const [a, b] = [await player('Qoldi'), await player('Ketdi')];
  a.socket.emit('room:create', choice);
  const { code } = await a.once('room:state');
  b.socket.emit('room:join', { code });
  await b.once('room:state');
  const d = a.once('game:door');
  a.socket.emit('room:start');
  await d;
  a.socket.emit('game:answer', { door: 1, index: right(a) });
  const left = a.once('game:player-left');
  const next = a.once('game:door');
  b.socket.disconnect();
  assert.equal((await left).userId, b.user.id);
  assert.equal((await next).door, 2);
});

test("aloqa qisqa uzilsa, o'yin holati tiklanadi", async () => {
  const p = await player('Qaytdi');
  p.socket.emit('solo:start', choice);
  await p.once('game:door');
  p.socket.disconnect();
  const resume = p.once('game:resume');
  p.socket.connect();
  const s = await resume;
  assert.equal(s.door, 1);
  assert.equal(s.phase, 'question');
  assert.equal(s.question.options.length, 4);
});

async function crowd(prefix, n) {
  const all = await Promise.all(Array.from({ length: n }, (_, i) => player(`${prefix}${i}`)));
  all[0].socket.emit('room:create', choice);
  const { code } = await all[0].once('room:state');
  for (const p of all.slice(1)) { const joined = p.once('room:state'); p.socket.emit('room:join', { code }); await joined; }
  const doors = all.map((p) => p.once('game:door'));
  all[0].socket.emit('room:start');
  return { all, doors: await Promise.all(doors), code };
}

test("ko'p o'yinchi: 12 kishi bitta xonada, savollar har xil, faqat xato qilgan tutiladi", async () => {
  const { all, doors } = await crowd('jamoa', 12);
  assert.equal(new Set(doors.map((d) => d.question.text + d.question.options.toSorted())).size, 12);
  const next = all.map((p) => p.once('game:door'));
  all.forEach((p) => p.socket.emit('game:answer', { door: 1, index: right(p) }));
  assert.ok((await Promise.all(next)).every((d) => d.door === 2));
  const over = all[5].once('game:over'), left = all[0].once('game:player-left');
  all[5].socket.emit('game:answer', { door: 2, index: (right(all[5]) + 1) % 4 });
  assert.equal((await over).reason, 'wrong');
  assert.deepEqual(await left, { userId: all[5].user.id, caught: true });
  // 0-9 (5 dan tashqari) javob beradi, 10 va 11 ulgurmaydi: faqat ular chiqadi
  const slow = [all[10].once('game:over'), all[11].once('game:over')], third = all[0].once('game:door');
  all.slice(0, 10).forEach((p, i) => { if (i !== 5) p.socket.emit('game:answer', { door: 2, index: right(p) }); });
  assert.deepEqual((await Promise.all(slow)).map((o) => o.reason), ['timeout', 'timeout']);
  assert.equal((await third).door, 3);
});

test("o'yin ketayotganda ham xonaga kirsa bo'ladi: yangi kelgan keyingisini kutadi", async () => {
  const { all, code } = await crowd('kutish', 3);
  const late = await player('kechikkan');
  late.socket.emit('room:join', { code });
  assert.equal((await late.once('room:state')).playing, true);
  const room = late.once('room:state');
  all.forEach((p) => p.socket.emit('game:answer', { door: 1, index: (right(p) + 1) % 4 }));
  assert.equal((await room).playing, false);
});

test("serverlar ro'yxati: ochiq serverga har kim kiradi, yopig'iga faqat parol bilan", async () => {
  const [a, b, c] = [await player('OchiqEga'), await player('YopiqEga'), await player('Mehmon')];
  a.socket.emit('room:create', { ...choice, name: 'Ochiq joy' });
  await a.once('room:state');
  b.socket.emit('room:create', { ...choice, name: 'Yopiq joy', closed: true, password: 'sir77' });
  const own = await b.once('room:state');
  assert.equal(own.password, 'sir77');
  const list = c.once('servers:list');
  c.socket.emit('servers:watch');
  const servers = await list;
  assert.equal(servers.find((s) => s.name === 'Ochiq joy').closed, false);
  assert.equal(servers.find((s) => s.name === 'Yopiq joy').closed, true);
  assert.ok(!JSON.stringify(servers).includes('sir77'));

  c.socket.emit('room:join', { code: own.code });
  assert.equal((await c.once('room:locked')).wrong, undefined);
  c.socket.emit('room:join', { code: own.code, password: 'xato' });
  assert.equal((await c.once('room:locked')).wrong, true);
  c.socket.emit('room:join', { code: own.code, password: 'sir77' });
  const joined = await c.once('room:state');
  assert.equal(joined.players.length, 2);
  assert.equal(joined.password, null, 'parolni faqat egasi ko\'radi');

  b.socket.emit('room:create', { ...choice, closed: true, password: '12' });
  assert.match((await b.once('app:error')).message, /4-20/);
});
