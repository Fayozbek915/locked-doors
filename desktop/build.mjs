/**
 * Bitta faylli LockedDoors.exe yig'adi (Node.js "single executable application").
 * Ishlatish:  node desktop/build.mjs <node.exe yo'li> <chiqish fayli>
 * node.exe versiyasi shu skriptni ishlatayotgan Node bilan bir xil bo'lishi kerak.
 */
import { execFileSync } from 'node:child_process';
import { chmodSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import * as PELibrary from 'pe-library';
import pngToIco from 'png-to-ico';
import { inject } from 'postject';
import * as ResEdit from 'resedit';

const [nodeBinary, out] = process.argv.slice(2);
if (!nodeBinary || !out) throw new Error('Ishlatish: node desktop/build.mjs <node.exe> <chiqish.exe>');
const root = fileURLToPath(new URL('..', import.meta.url));
const tmp = path.join(root, 'build', 'exe');
mkdirSync(tmp, { recursive: true });
mkdirSync(path.dirname(path.resolve(out)), { recursive: true });

// 1. Server kodi bitta faylga
await build({
  entryPoints: [path.join(root, 'desktop', 'entry.js')], outfile: path.join(tmp, 'app.cjs'),
  bundle: true, platform: 'node', target: 'node22', format: 'cjs', minify: true,
  external: ['bufferutil', 'utf-8-validate'], // ws ning ixtiyoriy tezlatgichlari
  logOverride: { 'empty-import-meta': 'silent' }, // paths.js LD_ROOT ni ishlatadi
});

// 2. Sayt, savollar va Socket.io mijozi
const assets = {};
for (const dir of ['public', 'server/questions/bank']) {
  for (const f of readdirSync(path.join(root, dir), { recursive: true, withFileTypes: true })) {
    if (!f.isFile()) continue;
    const full = path.join(f.parentPath, f.name);
    assets[path.relative(root, full).split(path.sep).join('/')] = full;
  }
}
assets['vendor/socket.io.esm.min.js'] = path.join(root, 'node_modules/socket.io/client-dist/socket.io.esm.min.js');
const list = path.join(tmp, 'files.json');
writeFileSync(list, JSON.stringify(Object.keys(assets)));
const seaConfig = path.join(tmp, 'sea.json');
writeFileSync(seaConfig, JSON.stringify({
  main: path.join(tmp, 'app.cjs'), output: path.join(tmp, 'app.blob'),
  disableExperimentalSEAWarning: true, assets: { ...assets, 'files.json': list },
}));
execFileSync(process.execPath, ['--experimental-sea-config', seaConfig], { stdio: 'inherit' });

// 3. Belgi va nom (faqat Windows fayli uchun), keyin kodni joylash
let binary = readFileSync(nodeBinary);
if (binary.subarray(0, 2).toString() === 'MZ') {
  const exe = PELibrary.NtExecutable.from(binary, { ignoreCert: true });
  const res = PELibrary.NtExecutableResource.from(exe);
  const ico = ResEdit.Data.IconFile.from(await pngToIco([path.join(root, 'public', 'icon-512.png')]));
  const old = ResEdit.Resource.IconGroupEntry.fromEntries(res.entries)[0];
  ResEdit.Resource.IconGroupEntry.replaceIconsForResource(res.entries, old?.id ?? 1, old?.lang ?? 1033, ico.icons.map((i) => i.data));
  const [info] = ResEdit.Resource.VersionInfo.fromEntries(res.entries);
  info.setStringValues({ lang: 1033, codepage: 1200 }, {
    ProductName: 'Locked Doors', FileDescription: 'Locked Doors', CompanyName: '', OriginalFilename: 'LockedDoors.exe', InternalName: 'LockedDoors',
  });
  info.outputToResourceEntries(res.entries);
  res.outputResource(exe);
  binary = Buffer.from(exe.generate());
  // Subsystem = 2 (GUI): qora terminal oynasi chiqmaydi
  binary.writeUInt16LE(2, binary.readUInt32LE(0x3c) + 24 + 68);
}
writeFileSync(out, binary);
await inject(out, 'NODE_SEA_BLOB', readFileSync(path.join(tmp, 'app.blob')), { sentinelFuse: 'NODE_SEA_FUSE_fce680ab2cc467b6e072b8b5df1996b2' });
chmodSync(out, 0o755);
console.log('Tayyor:', out);
