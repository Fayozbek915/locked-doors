/**
 * Fayllar joylashuvi. Oddiy holatda loyiha papkasi, .exe ichida esa
 * desktop/entry.js ochib qo'ygan papka (LD_ROOT) ishlatiladi.
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const packed = process.env.LD_ROOT;
const root = packed ?? fileURLToPath(new URL('..', import.meta.url));

export const publicDir = path.join(root, 'public');
export const bankDir = path.join(root, 'server', 'questions', 'bank');
/** Brauzer uchun Socket.io kutubxonasi. */
export const vendorDir = packed ? path.join(root, 'vendor') : path.join(root, 'node_modules', 'socket.io', 'client-dist');
export const dataDir = process.env.DATA_DIR || path.join(root, 'data');
