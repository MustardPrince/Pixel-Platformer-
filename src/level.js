import { LEVEL_HEIGHT, TILE_SIZE } from './constants.js';
import { createRandom } from './random.js';

const GROUND_HEIGHT = TILE_SIZE;
const PLATFORM_HEIGHT = TILE_SIZE;
const PLAYER_START_HEIGHT = TILE_SIZE * 2;
const MAX_OPTIONAL_PLATFORM_RISE = TILE_SIZE * 3;

function makePlatform(x, y, width, type = 'ground') {
  return {
    x,
    y,
    width,
    height: PLATFORM_HEIGHT,
    type
  };
}

function makeCoin(id, type, platform, yOffset = TILE_SIZE * 1.5) {
  return {
    id,
    type,
    x: Math.round(platform.x + platform.width / 2),
    y: platform.y - yOffset,
    radius: 12,
    collected: false
  };
}

function makeCoinId(levelNumber, seed, type) {
  return `level-${levelNumber}-seed-${seed}-coin-${type}`;
}

function sortPlatformsByPosition(platforms) {
  return [...platforms].sort((left, right) => {
    if (left.y !== right.y) {
      return left.y - right.y;
    }
    return left.x - right.x;
  });
}

export function createLevel({ seed = Date.now(), levelNumber = 1 } = {}) {
  const random = createRandom((seed + levelNumber * 2654435761) >>> 0);
  const groundY = LEVEL_HEIGHT - GROUND_HEIGHT * 2;
  const platforms = [];
  const pathPlatforms = [];

  const startPlatform = makePlatform(0, groundY, TILE_SIZE * 10, 'start');
  platforms.push(startPlatform);
  pathPlatforms.push(startPlatform);

  let cursorX = startPlatform.x + startPlatform.width;
  const platformCount = 7 + Math.min(Math.max(levelNumber, 1), 3);

  for (let index = 0; index < platformCount; index += 1) {
    const gap = random.int(TILE_SIZE * 2, TILE_SIZE * 5);
    const width = random.int(TILE_SIZE * 5, TILE_SIZE * 9);
    const step = random.pick([-1, 0, 0, 1]);
    const y = Math.min(groundY, Math.max(TILE_SIZE * 8, groundY + step * TILE_SIZE));
    const platform = makePlatform(cursorX + gap, y, width, 'path');

    platforms.push(platform);
    pathPlatforms.push(platform);

    if (index % 2 === 0) {
      const floatWidth = random.int(TILE_SIZE * 3, TILE_SIZE * 5);
      const floatPlatform = makePlatform(
        platform.x + random.int(TILE_SIZE, Math.max(TILE_SIZE, platform.width - floatWidth)),
        platform.y - random.int(TILE_SIZE * 2, MAX_OPTIONAL_PLATFORM_RISE),
        floatWidth,
        'floating'
      );
      platforms.push(floatPlatform);
    }

    if (index % 3 === 1) {
      platforms.push(makePlatform(
        platform.x + platform.width - TILE_SIZE,
        platform.y - TILE_SIZE,
        TILE_SIZE,
        'block'
      ));
    }

    cursorX = platform.x + platform.width;
  }

  const finishPlatform = makePlatform(
    cursorX + random.int(TILE_SIZE * 2, TILE_SIZE * 4),
    groundY,
    TILE_SIZE * 8,
    'finish'
  );
  platforms.push(finishPlatform);
  pathPlatforms.push(finishPlatform);

  const finish = {
    x: finishPlatform.x + finishPlatform.width - TILE_SIZE * 2,
    y: finishPlatform.y - TILE_SIZE * 3,
    width: TILE_SIZE,
    height: TILE_SIZE * 3
  };

  const start = {
    x: TILE_SIZE * 2,
    y: startPlatform.y - PLAYER_START_HEIGHT
  };

  const floatingPlatforms = sortPlatformsByPosition(
    platforms.filter((platform) => platform.type === 'floating')
  );
  const lowFloatingPlatform = floatingPlatforms.at(-1);
  const highFloatingPlatform = floatingPlatforms[0];
  const mainCoinPlatform = pathPlatforms[Math.floor(pathPlatforms.length * 0.35)];
  const lowCoinPlatform =
    lowFloatingPlatform ?? pathPlatforms[Math.floor(pathPlatforms.length * 0.55)];
  const highCoinPlatform =
    highFloatingPlatform ?? pathPlatforms[Math.floor(pathPlatforms.length * 0.75)];

  const coins = [
    makeCoin(makeCoinId(levelNumber, seed, 'main'), 'main', mainCoinPlatform),
    makeCoin(makeCoinId(levelNumber, seed, 'low'), 'low', lowCoinPlatform, TILE_SIZE),
    makeCoin(makeCoinId(levelNumber, seed, 'high'), 'high', highCoinPlatform, TILE_SIZE * 2.25)
  ];

  const width = finishPlatform.x + finishPlatform.width + TILE_SIZE * 4;

  return {
    seed,
    levelNumber,
    width,
    height: LEVEL_HEIGHT,
    start,
    platforms,
    pathPlatforms,
    coins,
    finish
  };
}
