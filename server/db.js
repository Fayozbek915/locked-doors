/**
 * Kompyuterdagi baza. Node.js ichidagi node:sqlite ishlatiladi,
 * shuning uchun alohida baza serveri o'rnatish kerak emas.
 */
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { createStore } from './store.js';

export function openDb(file) {
  if (file !== ':memory:') mkdirSync(path.dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
  return createStore(db);
}
