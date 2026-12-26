import assert from 'node:assert/strict';
import { test } from 'node:test';
import { phone, rows } from '../src/gallery.ts';
import { hours } from '../src/words.ts';

const W = true;
const T = false;
const pool = [W, T, W, W, W, W, T, W, W, W];

test('rows as in the design', () => {
  assert.deepEqual(rows(pool, true).map((row) => row.length), [1, 2, 2, 2, 3]);
  assert.deepEqual(rows([T, W, W, T]), [[0, 1], [2, 3]]);
});

test('phone: one wide, two small', () => {
  assert.deepEqual(phone([W, T, W, W, T, W]).map(({ photo, full }) => (full ? `${photo}!` : photo)), ['0!', 1, 4, '2!', 3, 5]);
  assert.deepEqual(phone([T, W, W, T]).map(({ photo }) => photo), [1, 0, 3, 2]);
});

test('every photo stands once, no hole on a phone', () => {
  for (let n = 1; n <= 30; n++) {
    for (const shapes of [Array(n).fill(W), Array(n).fill(T), Array.from({ length: n }, (_, i) => i % 3 === 0)]) {
      const all = shapes.map((_: boolean, i: number) => i);
      assert.deepEqual(rows(shapes, true).flat(), all);
      assert.deepEqual(phone(shapes).map(({ photo }) => photo).sort((a, b) => a - b), all);
      let half = 0;
      for (const { full } of phone(shapes)) {
        if (full) assert.equal(half % 2, 0);
        else half++;
      }
      assert.equal(half % 2, 0);
    }
  }
});

test('hours in words', () => {
  assert.equal(hours({ from: '08:00', until: '21:00' }), '8 in the morning until 9 at night');
  assert.equal(hours({ from: '12:30', until: '19:00' }), '12:30 in the afternoon until 7 in the evening');
  assert.equal(hours({ from: '08:00', until: '21:00' }, true), '8:00 until 21:00');
});
