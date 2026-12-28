/**
 * Socket.io ning server/sockets.js ishlatadigan qismi, oddiy WebSocket ustida.
 * Xabar ko'rinishi: ["hodisa", ma'lumot]. Mijoz tomoni: cloud/socket-client.js.
 */
const SILENT_MS = 70_000; // mijoz har 25 soniyada "ping" yuboradi

class Socket {
  constructor(ws, hub, handshake) {
    Object.assign(this, { ws, hub, handshake, data: {}, handlers: new Map(), open: true, heard: Date.now() });
  }
  on(event, fn) { this.handlers.set(event, fn); }
  emit(event, data) { if (this.open) try { this.ws.send(JSON.stringify([event, data])); } catch { this.close(); } }
  join(room) { this.hub.room(room).add(this); }
  leave(room) { this.hub.room(room).delete(this); }
  disconnect() { this.close(); }

  receive(text) {
    this.heard = Date.now();
    if (text === 'ping') return this.ws.send('pong');
    if (typeof text !== 'string' || text.length > 10_000) return this.close();
    let message;
    try { message = JSON.parse(text); } catch { return; }
    if (Array.isArray(message)) this.handlers.get(message[0])?.(message[1]);
  }

  close() {
    if (!this.open) return;
    this.open = false;
    this.hub.drop(this);
    try { this.ws.close(1000); } catch { /* allaqachon yopilgan */ }
    this.handlers.get('disconnect')?.();
  }
}

export class Hub {
  sockets = new Set();
  rooms = new Map();
  use(fn) { this.guard = fn; }
  on(event, fn) { this.onConnection = fn; } // faqat 'connection' ishlatiladi
  room(name) { if (!this.rooms.has(name)) this.rooms.set(name, new Set()); return this.rooms.get(name); }
  to(name) { return { emit: (event, data) => this.room(name).forEach((s) => s.emit(event, data)) }; }

  drop(socket) {
    this.sockets.delete(socket);
    this.rooms.forEach((members) => members.delete(socket));
    // Hech kim qolmasa taymer ham to'xtaydi: bo'sh server resurs sarflamaydi.
    if (!this.sockets.size) { clearInterval(this.sweeper); this.sweeper = null; }
  }

  accept(request) {
    const url = new URL(request.url), origin = request.headers.get('origin');
    if (request.headers.get('upgrade') !== 'websocket') return new Response('WebSocket kerak', { status: 426 });
    if (origin && new URL(origin).host !== url.host) return new Response('Ruxsat yo\'q', { status: 403 });

    const { 0: client, 1: ws } = new WebSocketPair();
    ws.accept();
    const socket = new Socket(ws, this, {
      headers: { cookie: request.headers.get('cookie') ?? '' }, auth: Object.fromEntries(url.searchParams),
    });
    ws.addEventListener('message', (e) => { try { socket.receive(e.data); } catch (err) { console.error(err); } });
    ws.addEventListener('close', () => socket.close());
    ws.addEventListener('error', () => socket.close());

    this.guard(socket, (err) => {
      if (err) { ws.send(JSON.stringify(['connect_error', err.message])); return ws.close(1000); }
      this.sockets.add(socket);
      this.sweeper ??= setInterval(() => this.sockets.forEach((s) => { if (Date.now() - s.heard > SILENT_MS) s.close(); }), 30_000);
      socket.emit('connect');
      this.onConnection(socket);
    });
    return new Response(null, { status: 101, webSocket: client });
  }
}
