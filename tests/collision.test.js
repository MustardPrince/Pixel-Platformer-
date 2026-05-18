import assert from 'node:assert/strict';
import test from 'node:test';
import { overlaps, resolveVerticalPlatformCollision, touchesCircle } from '../src/collision.js';

test('overlaps detects intersecting rectangles', () => {
  assert.equal(overlaps(
    { x: 10, y: 10, width: 20, height: 20 },
    { x: 25, y: 25, width: 20, height: 20 }
  ), true);

  assert.equal(overlaps(
    { x: 10, y: 10, width: 20, height: 20 },
    { x: 40, y: 40, width: 20, height: 20 }
  ), false);
});

test('resolveVerticalPlatformCollision lands a falling body on a platform', () => {
  const result = resolveVerticalPlatformCollision(
    { x: 50, y: 80, width: 30, height: 42, velocityY: 500, previousY: 60 },
    [{ x: 0, y: 120, width: 200, height: 32 }]
  );

  assert.equal(result.grounded, true);
  assert.equal(result.y, 78);
  assert.equal(result.velocityY, 0);
});

test('resolveVerticalPlatformCollision lands on the first platform crossed while falling', () => {
  const lowerPlatform = { x: 0, y: 180, width: 200, height: 32 };
  const upperPlatform = { x: 0, y: 120, width: 200, height: 32 };

  const result = resolveVerticalPlatformCollision(
    { x: 50, y: 150, width: 30, height: 42, velocityY: 500, previousY: 40 },
    [lowerPlatform, upperPlatform]
  );

  assert.equal(result.grounded, true);
  assert.equal(result.y, 78);
  assert.equal(result.velocityY, 0);
  assert.equal(result.landedPlatform, upperPlatform);
});

test('resolveVerticalPlatformCollision ignores bodies moving upward', () => {
  const body = { x: 50, y: 80, width: 30, height: 42, velocityY: -200, previousY: 100 };
  const result = resolveVerticalPlatformCollision(
    body,
    [{ x: 0, y: 120, width: 200, height: 32 }]
  );

  assert.equal(result.grounded, false);
  assert.equal(result.y, body.y);
  assert.equal(result.velocityY, body.velocityY);
  assert.equal(result.landedPlatform, null);
});

test('touchesCircle detects a circle touching a rectangle edge', () => {
  assert.equal(touchesCircle(
    { x: 10, y: 10, width: 20, height: 20 },
    { x: 35, y: 20, radius: 5 }
  ), true);

  assert.equal(touchesCircle(
    { x: 10, y: 10, width: 20, height: 20 },
    { x: 36, y: 20, radius: 5 }
  ), false);
});
