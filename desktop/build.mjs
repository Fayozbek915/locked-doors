/**
 * Bitta faylli LockedDoors.exe yig'adi (Node.js "single executable application").
 * Ishlatish:  node desktop/build.mjs <node.exe yo'li> <chiqish fayli>
 * node.exe versiyasi shu skriptni ishlatayotgan Node bilan bir xil bo'lishi kerak.
 */
import { execFileSync } from 'node:child_process';
import { chmodSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import * as PELibrary from 'pe-library';
import pngToIco from 'png-to-ico';
import { inject } from 'postject';
import * as ResEdit from 'resedit';
import { bundleApp } from './bundle.mjs';

const [nodeBinary, out] = process.argv.slice(2);
if (!nodeBinary || !out) throw new Error('Ishlatish: node desktop/build.mjs <node.exe> <chiqish.exe>');
const root = fileURLToPath(new URL('..', import.meta.url));
const tmp = path.join(root, 'build', 'exe');
mkdirSync(tmp, { recursive: true });
mkdirSync(path.dirname(path.resolve(out)), { recursive: true });

// 1. O'yin to'plami (yangilanganda faqat shu almashadi) va uni ishga tushiruvchi qism
const { version, packed } = await bundleApp();
writeFileSync(path.join(tmp, 'app.bin'), packed);
writeFileSync(path.join(tmp, 'version'), version);
await build({
  entryPoints: [path.join(root, 'desktop', 'loader.js')], outfile: path.join(tmp, 'loader.cjs'),
  bundle: true, platform: 'node', target: 'node22', format: 'cjs', minify: true, loader: { '.txt': 'text' },
});

// 2. Ikkalasini Node.js ga joylanadigan ko'rinishga keltirish
const seaConfig = path.join(tmp, 'sea.json');
writeFileSync(seaConfig, JSON.stringify({
  main: path.join(tmp, 'loader.cjs'), output: path.join(tmp, 'app.blob'), disableExperimentalSEAWarning: true,
  assets: { 'app.bin': path.join(tmp, 'app.bin'), version: path.join(tmp, 'version') },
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
