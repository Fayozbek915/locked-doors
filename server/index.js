import { get } from 'node:http';
import path from 'node:path';
import { json } from 'node:stream/consumers';
import { createApp, lanAddresses } from './app.js';
import { config } from './config.js';
import { openDb } from './db.js';

const db = openDb(path.join(config.dataDir, 'locked-doors.db'));
const { http } = createApp(db);

let port = config.port;

/** Port band bo'lsa: u yerda o'yinimiz turibdimi yoki boshqa dasturmi? */
function isOurs() {
  return new Promise((resolve) => {
    get({ host: '127.0.0.1', port, path: '/api/meta', timeout: 2000 }, async (res) => {
      try { resolve(Array.isArray((await json(res)).subjects)); } catch { resolve(false); }
    }).on('timeout', function stop() { this.destroy(); }).on('error', () => resolve(false));
  });
}

http.on('error', async (err) => {
  if (err.code !== 'EADDRINUSE') throw err;
  if (await isOurs()) {
    console.log(`  O'yin allaqachon ishlayapti: http://localhost:${port}`);
    process.emit('ld:already-running', port);
  } else if (port < config.port + 10) http.listen(++port);
  else throw err;
});

http.on('listening', () => {
  console.log('\n  LOCKED DOORS ishga tushdi\n');
  console.log(`  Shu kompyuterda:      http://localhost:${port}`);
  for (const ip of lanAddresses()) console.log(`  Do'stlar uchun (Wi-Fi): http://${ip}:${port}`);
  console.log('');
  process.emit('ld:ready', port);
});
http.listen(port);
