import assert from 'node:assert/strict';
import test from 'node:test';
import { createRandom } from '../src/random.js';

test('createRandom().int rejects invalid ranges', () => {
  const random = createRandom(123);

  assert.throws(() => random.int(Number.NaN, 1), RangeError);
  assert.throws(() => random.int(1, Number.POSITIVE_INFINITY), RangeError);
  assert.throws(() => random.int(1.2, 3), RangeError);
  assert.throws(() => random.int(1, 3.2), RangeError);
  assert.throws(() => random.int(10, 5), RangeError);
});

test('createRandom().pick rejects non-empty array violations', () => {
  const random = createRandom(123);

  assert.throws(() => random.pick([]), RangeError);
  assert.throws(() => random.pick('abc'), RangeError);
  assert.throws(() => random.pick(null), RangeError);
});
