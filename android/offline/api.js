/** public/js/api.js o'rnida: xuddi shu yo'llar, lekin serversiz. */
import { COLORS, config, DIFFICULTIES } from '../../server/config.js';
import { SUBJECTS } from '../../server/questions/index.js';
import { goOnline } from './online.js';
import { store } from './store.js';

const fail = (message, status = 400) => { throw Object.assign(new Error(message), { status }); };
const pub = (u) => ({ id: u.id, username: u.username, color: u.color });
const hash = async (salt, text) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(salt + text)))].map((b) => b.toString(16).padStart(2, '0')).join('');

const routes = {
  async meta() {
    await goOnline();
    return { offline: true, subjects: SUBJECTS.map(({ id, name }) => ({ id, name })), difficulties: DIFFICULTIES, colors: COLORS, doors: config.doorsPerStage };
  },
  me() {
    const u = store.user() ?? fail('Avval akkauntga kiring.', 401);
    return { user: pub(u), stats: store.ranking('').find((r) => r.id === u.id) ?? null };
  },
  async register({ username, password, color }) {
    const name = username.trim();
    if (!/^[\p{L}\p{N}_'-]{3,16}$/u.test(name)) fail("Nom 3-16 ta belgidan iborat bo'lsin: harf, raqam, _ yoki -.");
    if (password.length < 6) fail("Parol kamida 6 ta belgidan iborat bo'lsin.");
    if (store.data.users.some((u) => u.username.toLowerCase() === name.toLowerCase())) fail('Bu nom band. Boshqasini tanlang.');
    const salt = crypto.randomUUID();
    const user = { id: Date.now(), username: name, color, salt, pass: await hash(salt, password) };
    store.data.users.push(user); store.data.current = user.id; store.save();
    return { user: pub(user) };
  },
  async login({ username, password }) {
    const u = store.data.users.find((x) => x.username.toLowerCase() === username.trim().toLowerCase());
    if (!u || u.pass !== await hash(u.salt, password)) fail("Nom yoki parol noto'g'ri.", 401);
    store.data.current = u.id; store.save();
    return { user: pub(u) };
  },
  logout() { store.data.current = null; store.save(); return {}; },
  color({ color }) { store.user().color = color; store.save(); return { user: pub(store.user()) }; },
  leaderboard(_, query) {
    const rows = store.ranking(query.get('subject'));
    return { top: rows.slice(0, 50), me: rows.find((r) => r.id === store.data.current) ?? null, total: rows.length };
  },
};

export async function api(path, body) {
  const [name, query] = path.split('?');
  return routes[name](body, new URLSearchParams(query));
}
