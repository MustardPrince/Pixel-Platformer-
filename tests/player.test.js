import assert from 'node:assert/strict';
import test from 'node:test';
import { GRAVITY } from '../src/constants.js';
import { createLevel } from '../src/level.js';
import { createPlayer, updatePlayer } from '../src/player.js';

test('free fall without platform collision advances only by integrated gravity', () => {
  const dt = 1 / 60;
  const level = {
    width: 960,
    platforms: [],
    coins: [],
    finish: { x: 900, y: 900, width: 32, height: 32 }
  };
  const player = createPlayer({ x: 100, y: 100 });
  player.y = 100;
  player.previousY = 100;
  player.velocityY = 0;

  updatePlayer(player, level, { left: false, right: false, jumpPressed: false }, dt);

  assert.ok(Math.abs(player.y - (100 + (GRAVITY * dt) * dt)) < 1e-9);
});

test('player can use buffered jump shortly before landing', () => {
  const level = createLevel({ seed: 1, levelNumber: 1 });
  const player = createPlayer(level.start);
  player.y = level.platforms[0].y - player.height - 3;
  player.previousY = player.y - 12;
  player.velocityY = 120;
  player.jumpBuffer = 0.08;

  updatePlayer(player, level, { left: false, right: false, jumpPressed: false }, 1 / 60);

  assert.equal(player.velocityY < 0, true);
});

test('falling below the map restores player to safe point and keeps collected coins', () => {
  const level = createLevel({ seed: 2, levelNumber: 1 });
  const player = createPlayer(level.start);
  player.collectedCoins = 2;
  player.y = 900;

  updatePlayer(player, level, { left: false, right: false, jumpPressed: false }, 1 / 60);

  assert.equal(player.collectedCoins, 2);
  assert.equal(player.y < 540, true);
});

test('player collects a coin only once', () => {
  const level = createLevel({ seed: 3, levelNumber: 1 });
  const player = createPlayer(level.start);
  const coin = level.coins[0];
  player.x = coin.x - player.width / 2;
  player.y = coin.y - player.height / 2;

  updatePlayer(player, level, { left: false, right: false, jumpPressed: false }, 1 / 60);
  updatePlayer(player, level, { left: false, right: false, jumpPressed: false }, 1 / 60);

  assert.equal(player.collectedCoins, 1);
  assert.equal(coin.collected, true);
});
