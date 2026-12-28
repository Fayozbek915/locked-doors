/**
 * Internetdagi server (Cloudflare Workers). Sayt fayllari to'g'ridan-to'g'ri tarqatiladi,
 * akkauntlar, serverlar ro'yxati va o'yinlar esa bitta Durable Object ichida yuradi:
 * shuning uchun hamma o'yinchi bir-birini ko'radi. O'yin kodi kompyuterdagi server bilan bir xil.
 */
import { DurableObject } from 'cloudflare:workers';
import { config } from '../server/config.js';
import { mountRoutes } from '../server/routes.js';
import { mountSockets } from '../server/sockets.js';
import { createStore } from '../server/store.js';
import { Hub } from './hub.js';
import { createHttp } from './http.js';

/** Durable Object SQLite sini node:sqlite ko'rinishiga keltiradi. */
const adapt = (sql) => ({
  exec: (text) => { sql.exec(text); },
  prepare: (text) => ({
    run: (...args) => { sql.exec(text, ...args).toArray(); },
    get: (...args) => sql.exec(text, ...args).toArray()[0],
    all: (...args) => sql.exec(text, ...args).toArray(),
  }),
});

export class GameServer extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    const db = createStore(adapt(ctx.storage.sql));
    this.http = createHttp();
    this.hub = new Hub();
    mountRoutes(this.http, db, config);
    mountSockets(this.hub, db, config, { lanAddresses: () => [] });
  }

  fetch(request) {
    return new URL(request.url).pathname === '/ws' ? this.hub.accept(request) : this.http.handle(request);
  }
}

export default {
  fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname !== '/ws' && !pathname.startsWith('/api/')) return env.ASSETS.fetch(request);
    // Baza bir marta yaratiladi va shu hududda qoladi: Markaziy Osiyoga eng yaqini Sharqiy Yevropa.
    return env.GAME.get(env.GAME.idFromName('asosiy'), { locationHint: 'eeur' }).fetch(request);
  },
};
