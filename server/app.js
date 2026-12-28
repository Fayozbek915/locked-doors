/** HTTP server, REST yo'llari va Socket.io ni bitta joyda yig'adi. */
import express from 'express';
import { createServer } from 'node:http';
import { networkInterfaces } from 'node:os';
import { Server } from 'socket.io';
import { config } from './config.js';
import { publicDir, vendorDir } from './paths.js';
import { mountRoutes } from './routes.js';
import { mountSockets } from './sockets.js';

/** Kompyuterning mahalliy tarmoqdagi IP manzillari (do'st shu orqali ulanadi). */
export function lanAddresses() {
  return Object.values(networkInterfaces()).flat()
    .filter((i) => i && i.family === 'IPv4' && !i.internal)
    .map((i) => i.address);
}

/** So'rov shu kompyuterning o'zidan kelganmi (telefon yoki do'st emas). */
const isLocal = (req) => ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.socket.remoteAddress);

export function createApp(db, settings = config) {
  const app = express();
  app.set('trust proxy', 1); // hosting (HTTPS proksi) ortida ham to'g'ri ishlashi uchun
  app.disable('x-powered-by');
  app.use(express.json({ limit: '10kb' }));

  mountRoutes(app, db, settings, { desktop: (req) => Boolean(process.env.LD_DESKTOP) && isLocal(req) });

  /**
   * O'yin oynasi shu ulanishni ochiq ushlab turadi. .exe oyna yopilganini
   * shundan biladi va o'zini to'xtatadi (desktop/entry.js). Faqat shu kompyuter uchun.
   */
  app.get('/api/window', (req, res) => {
    if (!isLocal(req)) return res.sendStatus(404);
    res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-store' });
    res.write(':\n\n');
    process.emit('ld:window', 1);
    res.on('close', () => process.emit('ld:window', -1));
  });

  /** .exe dagi "O'yinni yopish" tugmasi. */
  app.post('/api/quit', (req, res) => {
    if (!process.env.LD_DESKTOP || !isLocal(req)) return res.sendStatus(404);
    res.json({ ok: true });
    process.emit('ld:quit');
  });

  app.use('/vendor', express.static(vendorDir));
  app.use(express.static(publicDir));
  app.use((err, req, res, next) => {
    if (res.headersSent) return next(err);
    if (err.status >= 400 && err.status < 500) return res.status(err.status).json({ error: "So'rov noto'g'ri." });
    console.error(err);
    res.status(500).json({ error: 'Serverda xatolik yuz berdi.' });
  });

  const http = createServer(app);
  const io = new Server(http, { serveClient: false });
  mountSockets(io, db, settings, { lanAddresses });
  return { app, http, io };
}
