import assert from 'node:assert/strict';
import test from 'node:test';
import { createLevel } from '../src/level.js';
import { TILE_SIZE } from '../src/constants.js';

const MAX_OPTIONAL_PLATFORM_RISE = TILE_SIZE * 3;

function horizontallyOverlaps(left, right) {
  return left.x < right.x + right.width && left.x + left.width > right.x;
}

function findFloatingPlatformBelowCoin(level, coinType) {
  const coin = level.coins.find((candidate) => candidate.type === coinType);
  const floatingPlatforms = level.platforms.filter((platform) => platform.type === 'floating');

  return floatingPlatforms.find((platform) => {
    const horizontal = coin.x >= platform.x && coin.x <= platform.x + platform.width;
    return horizontal && coin.y < platform.y;
  });
}

function findSupportingPathPlatform(level, floatingPlatform) {
  return level.pathPlatforms.find((platform) => horizontallyOverlaps(floatingPlatform, platform));
}

test('createLevel returns a short playable level with required objects', () => {
  const level = createLevel({ seed: 123, levelNumber: 1 });

  assert.equal(level.coins.length, 3);
  assert.equal(level.start.x, TILE_SIZE * 2);
  assert.equal(level.start.y > 0, true);
  assert.equal(level.finish.width > 0, true);
  assert.equal(level.platforms.length >= 8, true);
  assert.equal(level.width > 2400, true);
  assert.equal(level.width < 5200, true);
});

test('createLevel places the finish on safe ground', () => {
  const level = createLevel({ seed: 456, levelNumber: 2 });
  const finishBottom = level.finish.y + level.finish.height;

  const supportingPlatform = level.platforms.find((platform) => {
    const horizontal =
      level.finish.x + level.finish.width > platform.x &&
      level.finish.x < platform.x + platform.width;
    return horizontal && Math.abs(platform.y - finishBottom) <= 1;
  });

  assert.ok(supportingPlatform);
});

test('createLevel is deterministic for a seed', () => {
  const first = createLevel({ seed: 789, levelNumber: 3 });
  const second = createLevel({ seed: 789, levelNumber: 3 });

  assert.deepEqual(first, second);
});

test('createLevel uses unique coin ids across different levels and seeds', () => {
  const first = createLevel({ seed: 111, levelNumber: 1 });
  const second = createLevel({ seed: 222, levelNumber: 2 });
  const firstIds = first.coins.map((coin) => coin.id);
  const secondIds = second.coins.map((coin) => coin.id);

  assert.equal(new Set(firstIds).size, firstIds.length);
  assert.equal(new Set(secondIds).size, secondIds.length);
  assert.deepEqual(firstIds.filter((id) => secondIds.includes(id)), []);
});

test('createLevel places low and high coins above floating optional platforms', () => {
  const cases = [
    { seed: 123, levelNumber: 1 },
    { seed: 456, levelNumber: 2 },
    { seed: 789, levelNumber: 3 },
    { seed: 2024, levelNumber: 4 }
  ];

  for (const levelOptions of cases) {
    const level = createLevel(levelOptions);
    const floatingPlatforms = level.platforms.filter((platform) => platform.type === 'floating');

    assert.equal(level.coins.length, 3);
    assert.deepEqual(level.coins.map((coin) => coin.type), ['main', 'low', 'high']);
    assert.ok(floatingPlatforms.length >= 2);

    for (const coinType of ['low', 'high']) {
      const coin = level.coins.find((candidate) => candidate.type === coinType);
      const supportingFloatingPlatform = floatingPlatforms.find((platform) => {
        const horizontal =
          coin.x >= platform.x &&
          coin.x <= platform.x + platform.width;
        return horizontal && coin.y < platform.y;
      });

      assert.ok(
        supportingFloatingPlatform,
        `${coinType} coin for seed ${levelOptions.seed} level ${levelOptions.levelNumber} should be above a floating platform`
      );
    }
  }
});

test('createLevel keeps seed 17 high coin platform within a casual jump from the path', () => {
  const level = createLevel({ seed: 17, levelNumber: 1 });
  const highCoinPlatform = findFloatingPlatformBelowCoin(level, 'high');
  const supportingPathPlatform = findSupportingPathPlatform(level, highCoinPlatform);

  assert.ok(highCoinPlatform);
  assert.ok(supportingPathPlatform);
  assert.equal(supportingPathPlatform.y - highCoinPlatform.y <= MAX_OPTIONAL_PLATFORM_RISE, true);
});

test('createLevel keeps optional coin platforms within a casual jump across representative levels', () => {
  const cases = [
    { seed: 1, levelNumber: 1 },
    { seed: 17, levelNumber: 1 },
    { seed: 123, levelNumber: 1 },
    { seed: 456, levelNumber: 2 },
    { seed: 789, levelNumber: 3 },
    { seed: 2024, levelNumber: 4 },
    { seed: 98765, levelNumber: 5 }
  ];

  for (const levelOptions of cases) {
    const level = createLevel(levelOptions);

    for (const coinType of ['low', 'high']) {
      const floatingPlatform = findFloatingPlatformBelowCoin(level, coinType);
      const supportingPathPlatform = findSupportingPathPlatform(level, floatingPlatform);

      assert.ok(floatingPlatform);
      assert.ok(supportingPathPlatform);
      assert.equal(
        supportingPathPlatform.y - floatingPlatform.y <= MAX_OPTIONAL_PLATFORM_RISE,
        true,
        `${coinType} coin platform for seed ${levelOptions.seed} level ${levelOptions.levelNumber} should be no more than ${MAX_OPTIONAL_PLATFORM_RISE}px above its path platform`
      );
    }
  }
});
