/**
 * Akkauntlar: ro'yxatdan o'tish, kirish, chiqish.
 * Parollar scrypt bilan xeshlanadi, sessiya kaliti HttpOnly cookie'da turadi,
 * bazada esa kalitning faqat xeshi saqlanadi.
 */
import { createHash, randomBytes, scrypt as scryptCb, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { COLORS, config } from './config.js';

const scrypt = promisify(scryptCb);
const COOKIE = 'ld_session';
const sha = (s) => createHash('sha256').update(s).digest('hex');

async function hashPassword(password) {
  const salt = randomBytes(16);
  const key = await scrypt(password, salt, 32);
  return `${salt.toString('hex')}:${key.toString('hex')}`;
}

async function checkPassword(password, stored) {
  const [salt, key] = stored.split(':').map((h) => Buffer.from(h, 'hex'));
  return timingSafeEqual(await scrypt(password, salt, 32), key);
}

export function tokenFromCookie(header = '') {
  return header.split(/;\s*/).find((c) => c.startsWith(`${COOKIE}=`))?.slice(COOKIE.length + 1);
}

export function userFromCookie(db, header) {
  const token = tokenFromCookie(header);
  return token ? db.userBySession(sha(token)) : undefined;
}

/** `windowMs` ichida bitta kalit uchun `max` tagacha urinish. */
function createLimiter(max, windowMs) {
  const fails = new Map();
  return {
    blocked: (k) => (fails.get(k)?.until > Date.now() ? fails.get(k).n >= max : false),
    fail(k) {
      if (fails.size > 5000) for (const [old, v] of fails) if (v.until < Date.now()) fails.delete(old);
      const cur = fails.get(k);
      if (cur && cur.until > Date.now()) cur.n++;
      else fails.set(k, { n: 1, until: Date.now() + windowMs });
    },
    clear: (k) => fails.delete(k),
  };
}

export const isColor = (id) => COLORS.some((c) => c.id === id);
const publicUser = (u) => ({ id: u.id, username: u.username, color: u.color });

export function mountAuth(app, db) {
  // Parolni tanlab topishga qarshi: bitta IP + nom uchun 5 daqiqada 10 ta xato urinish.
  const limiter = createLimiter(10, 5 * 60_000);
  // Soxta akkauntlarga qarshi: bitta manzildan soatiga 40 ta (bitta sinf yoki maktab Wi-Fi si sig'adi).
  const signups = createLimiter(40, 60 * 60_000);

  const openSession = (req, res, user) => {
    const token = randomBytes(32).toString('base64url');
    const ms = config.sessionDays * 86_400_000;
    db.addSession(sha(token), user.id, Date.now() + ms);
    res.cookie(COOKIE, token, { httpOnly: true, sameSite: 'lax', secure: req.secure, maxAge: ms });
    res.json({ user: publicUser(user) });
  };

  app.post('/api/register', async (req, res) => {
    const { username, password, color } = req.body ?? {};
    const name = typeof username === 'string' ? username.trim() : '';
    if (!/^[\p{L}\p{N}_'-]{3,16}$/u.test(name))
      return res.status(400).json({ error: "Nom 3-16 ta belgidan iborat bo'lsin: harf, raqam, _ yoki -." });
    if (typeof password !== 'string' || password.length < 6 || password.length > 100)
      return res.status(400).json({ error: "Parol kamida 6 ta belgidan iborat bo'lsin." });
    if (!isColor(color)) return res.status(400).json({ error: 'Skafandr rangini tanlang.' });

    if (signups.blocked(req.ip)) return res.status(429).json({ error: "Bu tarmoqdan juda ko'p akkaunt ochildi. Bir soatdan so'ng urining." });
    const passHash = await hashPassword(password);
    // Tekshiruv xeshlashdan keyin turadi: orada boshqa so'rov shu nomni band qilishi mumkin.
    if (db.findUserByName(name)) return res.status(409).json({ error: 'Bu nom band. Boshqasini tanlang.' });
    signups.fail(req.ip);
    openSession(req, res, db.createUser(name, passHash, color));
  });

  app.post('/api/login', async (req, res) => {
    const { username, password } = req.body ?? {};
    if (typeof username !== 'string' || typeof password !== 'string')
      return res.status(400).json({ error: 'Nom va parolni kiriting.' });
    const key = `${req.ip}|${username.trim().toLowerCase()}`;
    if (limiter.blocked(key))
      return res.status(429).json({ error: "Juda ko'p urinish bo'ldi. 5 daqiqadan so'ng qayta urining." });
    const user = db.findUserByName(username.trim());
    if (!user || !(await checkPassword(password, user.pass_hash))) {
      limiter.fail(key);
      return res.status(401).json({ error: "Nom yoki parol noto'g'ri." });
    }
    limiter.clear(key);
    openSession(req, res, user);
  });

  app.post('/api/logout', (req, res) => {
    const token = tokenFromCookie(req.headers.cookie);
    if (token) db.dropSession(sha(token));
    res.clearCookie(COOKIE).json({ ok: true });
  });

  /** Kirish talab qilinadigan yo'llar uchun himoya. */
  const requireUser = (req, res, next) => {
    req.user = userFromCookie(db, req.headers.cookie);
    if (!req.user) return res.status(401).json({ error: 'Avval akkauntga kiring.' });
    next();
  };

  app.get('/api/me', requireUser, (req, res) => {
    const { me } = db.leaderboard('', req.user.id);
    res.json({ user: publicUser(req.user), stats: me });
  });

  app.post('/api/color', requireUser, (req, res) => {
    if (!isColor(req.body?.color)) return res.status(400).json({ error: "Bunday rang yo'q." });
    db.setColor(req.user.id, req.body.color);
    res.json({ user: publicUser({ ...req.user, color: req.body.color }) });
  });

  return { requireUser };
}
