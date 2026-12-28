import assert from 'node:assert/strict';
import { test } from 'node:test';
import { openDb } from '../server/db.js';
import { createSource, loadBank, SUBJECTS } from '../server/questions/index.js';

const LEVELS = ['oson', 'ortacha', 'qiyin'];
const newUser = (db, n) => db.createUser(n, 'x', 'kok').id;

for (const { id, gen } of SUBJECTS) {
  test(`${id}: savollar tuzilishi to'g'ri`, () => {
    for (const level of LEVELS) {
      for (const row of loadBank(id)[level]) {
        assert.equal(row.length, 5, row[0]);
        assert.equal(new Set(row.slice(1)).size, 4, row[0]);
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
