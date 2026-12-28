/** Internetdagi server uchun build/cloud ni tayyorlaydi. `wrangler deploy` buni o'zi chaqiradi. */
import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const root = fileURLToPath(new URL('..', import.meta.url));
const at = (...p) => path.join(root, ...p);
rmSync(at('build/cloud'), { recursive: true, force: true });
mkdirSync(at('build/cloud/site/vendor'), { recursive: true });
cpSync(at('public'), at('build/cloud/site'), { recursive: true });
cpSync(at('cloud/socket-client.js'), at('build/cloud/site/vendor/socket.io.esm.min.js'));

const bankDir = at('server/questions/bank');
const banks = Object.fromEntries(readdirSync(bankDir).map((f) => [f, readFileSync(path.join(bankDir, f), 'utf8')]));
await build({
  entryPoints: [at('cloud/worker.js')], outfile: at('build/cloud/worker.js'), bundle: true, format: 'esm', target: 'es2023',
  external: ['cloudflare:workers', 'node:crypto', 'node:util'],
  plugins: [{ name: 'bulut', setup(b) { // fayl tizimi yo'q: savollar banki to'plam ichida
    b.onResolve({ filter: /^node:(fs|path)$|\/paths\.js$/ }, () => ({ path: at('android/offline/node-shims.js') }));
    b.onResolve({ filter: /^virtual:banks$/ }, () => ({ path: 'banks', namespace: 'banks' }));
    b.onLoad({ filter: /.*/, namespace: 'banks' }, () => ({ contents: JSON.stringify(banks), loader: 'json' }));
  } }],
});
