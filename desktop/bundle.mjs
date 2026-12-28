/** O'yinning yangilanadigan qismini (server, sayt, savollar) bitta siqilgan faylga yig'adi. */
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { build } from 'esbuild';

const root = fileURLToPath(new URL('..', import.meta.url));

export async function bundleApp() {
  const { version } = JSON.parse(readFileSync(path.join(root, 'package.json')));
  const { outputFiles: [code] } = await build({
    entryPoints: [path.join(root, 'desktop', 'entry.js')], write: false,
    bundle: true, platform: 'node', target: 'node22', format: 'cjs', minify: true,
    external: ['bufferutil', 'utf-8-validate'], // ws ning ixtiyoriy tezlatgichlari
    logOverride: { 'empty-import-meta': 'silent' }, // paths.js LD_ROOT ni ishlatadi
  });
  const files = { 'app.cjs': Buffer.from(code.contents).toString('base64') };
  const add = (name, file) => { files[name] = readFileSync(file).toString('base64'); };
  for (const dir of ['public', 'server/questions/bank']) {
    for (const f of readdirSync(path.join(root, dir), { recursive: true, withFileTypes: true })) {
      const full = path.join(f.parentPath, f.name);
      if (f.isFile()) add(path.relative(root, full).split(path.sep).join('/'), full);
    }
  }
  add('vendor/socket.io.esm.min.js', path.join(root, 'node_modules/socket.io/client-dist/socket.io.esm.min.js'));
  return { version, packed: gzipSync(JSON.stringify({ version, files }), { level: 9 }) };
}
