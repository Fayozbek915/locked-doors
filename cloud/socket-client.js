/** Internetdagi saytda /vendor/socket.io.esm.min.js o'rniga turadi: xuddi shu `io()`, oddiy WebSocket ustida. */
export function io({ auth = {} } = {}) {
  const handlers = {};
  const fire = (event, data) => handlers[event]?.forEach((fn) => fn(data));
  let ws, queue = [], connected = false, stopped = false, tries = 0, heard = 0, timer;

  function open() {
    const url = new URL('/ws', location.href);
    url.protocol = url.protocol.replace('http', 'ws');
    url.search = new URLSearchParams(auth);
    const mine = ws = new WebSocket(url);
    heard = Date.now();
    mine.onmessage = (e) => {
      heard = Date.now();
      if (e.data === 'pong') return;
      const [event, data] = JSON.parse(e.data);
      if (event === 'connect_error') { stopped = true; return fire(event, new Error(data)); }
      if (event === 'connect') {
        connected = true; tries = 0; fire(event);
        queue.splice(0).forEach((m) => mine.send(m));
        return;
      }
      fire(event, data);
    };
    mine.onclose = () => lost(mine);
  }
  function lost(from) {
    if (from !== ws) return;
    ws = null;
    if (connected) { connected = false; fire('disconnect', stopped ? 'io client disconnect' : 'transport close'); }
    if (!stopped) timer = setTimeout(open, Math.min(5000, 500 * 2 ** tries++));
  }
  const beat = setInterval(() => {
    if (!ws) return;
    if (Date.now() - heard > 60_000) { const dead = ws; dead.close(); lost(dead); } else if (connected) ws.send('ping');
  }, 25_000);
  // Telefon uyg'onganda aloqa allaqachon uzilgan bo'lishi mumkin: kutmasdan qayta ulanamiz.
  addEventListener('online', () => { if (!ws && !stopped) { clearTimeout(timer); open(); } });

  open();
  return {
    on(event, fn) { (handlers[event] ??= []).push(fn); },
    emit(event, data) { const m = JSON.stringify([event, data]); if (connected) ws.send(m); else queue.push(m); },
    disconnect() { stopped = true; clearInterval(beat); clearTimeout(timer); ws?.close(); },
  };
}
