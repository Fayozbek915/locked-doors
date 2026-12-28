import assert from 'node:assert/strict';
import { test } from 'node:test';
import { openDb } from '../server/db.js';
import { localize, lookup } from '../server/questions/i18n/index.js';
import { createSource, loadBank, SUBJECTS } from '../server/questions/index.js';

const LEVELS = ['oson', 'ortacha', 'qiyin'];
const newUser = (db, n) => db.createUser(n, 'x', 'kok').id;

for (const { id, gen } of SUBJECTS) {
  test(`${id}: savollar tuzilishi to'g'ri`, () => {
    for (const level of LEVELS) {
      for (const row of loadBank(id)[level]) {
        // Ona tili savollari faqat o'zbekcha, qolganlari { uz, ru, en }
        const versions = Array.isArray(row) ? [row] : [row.uz, row.ru, row.en];
        assert.equal(versions.length, id === 'onatili' ? 1 : 3);
        for (const v of versions) {
          assert.equal(v.length, 5, v[0]);
          assert.equal(new Set(v.slice(1)).size, 4, v[0]);
        }
      }
      for (const g of gen[level]) {
        for (let i = 0; i < 400; i++) {
          const it = g();
          const where = `${level}: ${it.text} | ${it.correct} | ${it.wrong}`;
          assert.equal(it.wrong.length, 3, where);
          assert.equal(new Set([it.correct, ...it.wrong]).size, 4, where);
          assert.doesNotMatch(where, /undefined|NaN|null|Infinity/, where);
        }
      }
    }
  });

  test(`${id}: 25 ta ketma-ket o'yinda (500 savol) takror yo'q`, () => {
    const db = openDb(':memory:');
    const user = newUser(db, 'sinov');
    for (const level of LEVELS) {
      const keys = new Set();
      for (let game = 0; game < 25; game++) {
        const source = createSource(db, id, level); // har o'yin yangidan, xotira faqat bazada
        for (let door = 0; door < 20; door++) keys.add(source.next(user).key);
      }
      assert.equal(keys.size, 500, `${id}/${level}`);
    }
  });
}

test('bir eshikda ikki o\'yinchiga ikki xil savol tushadi', () => {
  const db = openDb(':memory:');
  const [a, b] = [newUser(db, 'aaa'), newUser(db, 'bbb')];
  for (const { id } of SUBJECTS) {
    const source = createSource(db, id, 'oson');
    for (let i = 0; i < 60; i++) {
      const first = source.next(a);
      assert.notEqual(source.next(b, new Set([first.key])).key, first.key);
    }
  }
});

test('tuzilgan har savol ruscha va inglizchaga o\'giriladi', () => {
  for (const { id, gen } of SUBJECTS.filter((s) => s.id !== 'onatili')) {
    for (const g of LEVELS.flatMap((level) => gen[level])) {
      for (let i = 0; i < 60; i++) {
        const it = g();
        const question = { subject: id, text: it.text, options: [it.correct, ...it.wrong].map(String) };
        for (const lang of ['ru', 'en']) {
          // "7 + 5 = ?" kabi formulaga tarjima kerak emas, so'z bor joyda esa shart.
          const words = /\p{L}{2}/u.test(it.text.replace(/log|sin|cos|tg/g, ''));
          assert.ok(!words || lookup(id, lang)(it.text) !== undefined, `${id}/${lang}: ${it.text}`);
          const { options } = localize(question, lang);
          assert.equal(new Set(options).size, 4, `${id}/${lang}: ${it.text} | ${options}`);
        }
      }
    }
  }
});

test('har o\'yinchi savolni o\'z tilida oladi, variantlar tartibi saqlanadi', () => {
  const db = openDb(':memory:');
  const q = createSource(db, 'geografiya', 'oson').next(newUser(db, 'til'));
  const ru = localize(q, 'ru');
  assert.match(ru.text, /[а-я]/i);
  assert.equal(ru.correct, q.correct);
  assert.equal(localize(q, 'uz'), q);
  assert.equal(localize(q, 'boshqa'), q);
});
