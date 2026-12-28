/** Express ning o'yinga kerakli qismi: get/post yo'llari, JSON tana, cookie. Node.js siz ishlaydi. */
export function createHttp() {
  const routes = new Map();
  const add = (method) => (path, ...handlers) => routes.set(`${method} ${path}`, handlers);

  async function handle(request) {
    const url = new URL(request.url);
    const handlers = routes.get(`${request.method} ${url.pathname}`);
    if (!handlers) return Response.json({ error: 'Topilmadi.' }, { status: 404 });

    let body;
    if (request.method === 'POST') {
      const text = await request.text();
      try { if (text.length > 10_000) throw new Error(); body = JSON.parse(text); } catch { return Response.json({ error: "So'rov noto'g'ri." }, { status: 400 }); }
    }
    const req = {
      body, query: Object.fromEntries(url.searchParams), headers: Object.fromEntries(request.headers),
      ip: request.headers.get('cf-connecting-ip') ?? 'local', secure: url.protocol === 'https:',
    };
    const headers = new Headers({ 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
    let status = 200, payload = null;
    const cookie = (name, value, { maxAge = 0, secure }) => {
      headers.append('set-cookie', `${name}=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${Math.floor(maxAge / 1000)}${secure ? '; Secure' : ''}`);
      return res;
    };
    const res = {
      status(code) { status = code; return res; },
      json(data) { payload = JSON.stringify(data); return res; },
      cookie, clearCookie: (name) => cookie(name, '', {}),
    };
    try {
      for (const fn of handlers) {
        let next = false;
        await fn(req, res, () => { next = true; });
        if (!next) break;
      }
      return new Response(payload, { status, headers });
    } catch (err) {
      console.error(err);
      return Response.json({ error: 'Serverda xatolik yuz berdi.' }, { status: 500 });
    }
  }
  return { get: add('GET'), post: add('POST'), handle };
}
