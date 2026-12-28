/**
 * LockedDoors.apk yig'adi. Kerak: JDK, Android build-tools (aapt, dx, zipalign, apksigner) va android.jar.
 * Ubuntu: apt install aapt apksigner zipalign dalvik-exchange libandroid-23-java android-sdk-platform-23
 * Ishlatish:  node android/build.mjs <keystore> <parol fayli> <chiqish.apk>
 */
import { execFileSync } from 'node:child_process';
import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const [keystore, passFile, out] = process.argv.slice(2);
if (!out) throw new Error('Ishlatish: node android/build.mjs <keystore> <parol fayli> <chiqish.apk>');
const root = fileURLToPath(new URL('..', import.meta.url));
const at = (...p) => path.join(root, ...p);
const tmp = at('build', 'apk'), assets = path.join(tmp, 'assets');
const sdkJar = process.env.ANDROID_JAR ?? '/usr/lib/android-sdk/platforms/android-23/android.jar';
const run = (cmd, ...args) => execFileSync(cmd, args, { stdio: ['ignore', 'inherit', 'inherit'] });

rmSync(tmp, { recursive: true, force: true });
for (const d of ['classes', 'res/drawable', 'dex']) mkdirSync(path.join(tmp, d), { recursive: true });

// 1. Sayt: JS bitta faylga, server va tarmoq o'rnida offline/ modullari
cpSync(at('public'), assets, { recursive: true, filter: (f) => !f.startsWith(at('public', 'js')) });
const bankDir = at('server/questions/bank');
const banks = Object.fromEntries(readdirSync(bankDir).map((f) => [f, readFileSync(path.join(bankDir, f), 'utf8')]));
const shims = at('android/offline/node-shims.js');
const [, version] = readFileSync(at('android/AndroidManifest.xml'), 'utf8').match(/versionName="([^"]+)"/);
await build({
  entryPoints: [at('public/js/main.js')], outfile: path.join(assets, 'js/main.js'), bundle: true, format: 'esm', target: 'chrome100', minify: true,
  define: { 'process.env.PORT': 'undefined', APK_VERSION: JSON.stringify(version) },
  plugins: [{ name: 'offline', setup(b) {
    b.onResolve({ filter: /^\/vendor\/socket\.io/ }, () => ({ path: at('android/offline/socket.js') }));
    b.onResolve({ filter: /^\.\/api\.js$/ }, () => ({ path: at('android/offline/api.js') }));
    b.onResolve({ filter: /^node:|\/paths\.js$/ }, () => ({ path: shims }));
    b.onResolve({ filter: /^virtual:banks$/ }, () => ({ path: 'banks', namespace: 'banks' }));
    b.onLoad({ filter: /.*/, namespace: 'banks' }, () => ({ contents: JSON.stringify(banks), loader: 'json' }));
  } }],
});

// 2. Java kodi va resurslar
cpSync(at('android/res'), path.join(tmp, 'res'), { recursive: true });
cpSync(at('public/icon-192.png'), path.join(tmp, 'res/drawable/icon.png'));
run('javac', '-nowarn', '-Xlint:-options', '-source', '8', '-target', '8', '-bootclasspath', sdkJar, '-d', path.join(tmp, 'classes'), at('android/src/uz/lockeddoors/MainActivity.java'));
run('dalvik-exchange', '--dex', '--min-sdk-version=26', `--output=${path.join(tmp, 'dex/classes.dex')}`, path.join(tmp, 'classes'));

// 3. Yig'ish, tekislash va imzolash
const raw = path.join(tmp, 'raw.apk'), aligned = path.join(tmp, 'aligned.apk');
run('aapt', 'package', '-f', '-M', at('android/AndroidManifest.xml'), '-S', path.join(tmp, 'res'), '-A', assets, '-I', sdkJar, '-F', raw, path.join(tmp, 'dex'));
run('zipalign', '-f', '4', raw, aligned);
mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
run('apksigner', 'sign', '--ks', keystore, '--ks-pass', `file:${passFile}`, '--out', out, aligned);
writeFileSync(path.join(tmp, 'ok'), '');
console.log('Tayyor:', out);
