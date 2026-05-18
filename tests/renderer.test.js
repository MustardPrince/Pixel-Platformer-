import assert from 'node:assert/strict';
import test from 'node:test';
import { CANVAS_WIDTH } from '../src/constants.js';
import { computeCameraX } from '../src/renderer.js';

test('computeCameraX follows player and clamps to level bounds', () => {
  const level = { width: CANVAS_WIDTH * 3 };
  const player = { x: CANVAS_WIDTH + 100, width: 30 };

  assert.equal(computeCameraX({ ...player, x: 20 }, level), 0);
  assert.equal(computeCameraX(player, level), 595);
  assert.equal(
    computeCameraX({ ...player, x: level.width - 10 }, level),
    level.width - CANVAS_WIDTH
  );
});

test('computeCameraX stays at zero when level is narrower than viewport', () => {
  const level = { width: CANVAS_WIDTH / 2 };
  const player = { x: 400, width: 30 };

  assert.equal(computeCameraX(player, level), 0);
});
