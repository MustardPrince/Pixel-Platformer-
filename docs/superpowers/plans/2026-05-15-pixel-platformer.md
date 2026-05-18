# Pixel Platformer Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a lightweight PC browser Canvas platformer with random short levels, forgiving movement, optional three-coin collection, and end-of-level replay flow.

**Architecture:** Use a static vanilla HTML/CSS/JavaScript project. Keep game logic in small ES modules so level generation, collision, and player movement can be tested with Node's built-in test runner, while Canvas rendering and DOM state are verified manually in the browser.

**Tech Stack:** HTML5 Canvas, CSS, vanilla JavaScript ES modules, Node.js `node:test` for logic tests.

---

## File Structure

- Create `package.json`: marks the project as an ES module and defines `test` and `start` scripts.
- Create `index.html`: contains the canvas, start screen, HUD, and result overlay.
- Create `styles.css`: provides full-page layout, pixel-cartoon UI, buttons, and overlays.
- Create `src/constants.js`: central game dimensions, physics constants, colors, and tuning values.
- Create `src/random.js`: deterministic seeded random helper for repeatable level tests.
- Create `src/collision.js`: rectangle overlap and solid-platform resolution helpers.
- Create `src/level.js`: controlled random level generator and coin placement.
- Create `src/player.js`: player state, input-driven movement, jump grace, collision, and fall recovery.
- Create `src/renderer.js`: Canvas drawing for background, terrain, player, coins, finish flag, and HUD-friendly scene.
- Create `src/main.js`: browser entry point, game state machine, input listeners, resize handling, and UI events.
- Create `tests/level.test.js`: verifies level generation invariants.
- Create `tests/collision.test.js`: verifies rectangle collision and platform landing behavior.
- Create `tests/player.test.js`: verifies jump buffering, coyote time, coin collection, finish trigger, and fall recovery.

## Task 1: Project Shell And Static UI

**Files:**
- Create: `package.json`
- Create: `index.html`
- Create: `styles.css`

- [ ] **Step 1: Create the ES module package file**

Create `package.json`:

```json
{
  "name": "pixel-platformer",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "test": "node --test tests/*.test.js",
    "start": "node --watch-path=src --watch-path=. ./src/dev-server.js"
  }
}
```

- [ ] **Step 2: Create the HTML shell**

Create `index.html`:

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Pixel Platformer</title>
    <link rel="stylesheet" href="./styles.css">
  </head>
  <body>
    <main class="game-shell">
      <canvas id="gameCanvas" width="960" height="540" aria-label="Pixel platformer game"></canvas>

      <section id="startScreen" class="overlay">
        <h1>Pixel Platformer</h1>
        <button id="startButton" type="button">Start Game</button>
      </section>

      <section id="resultScreen" class="overlay hidden" aria-live="polite">
        <h2>Level Complete</h2>
        <p id="coinResult">Coins: 0/3</p>
        <div class="button-row">
          <button id="againButton" type="button">Play Another Level</button>
          <button id="endButton" type="button">End Game</button>
        </div>
      </section>

      <div id="hud" class="hud hidden">
        <span id="coinHud">Coins: 0/3</span>
        <span id="levelHud">Level 1</span>
      </div>
    </main>
    <script type="module" src="./src/main.js"></script>
  </body>
</html>
```

- [ ] **Step 3: Create the page styling**

Create `styles.css`:

```css
* {
  box-sizing: border-box;
}

html,
body {
  width: 100%;
  height: 100%;
  margin: 0;
}

body {
  display: grid;
  place-items: center;
  overflow: hidden;
  background: #8fd5ff;
  color: #24324a;
  font-family: "Trebuchet MS", Arial, sans-serif;
}

.game-shell {
  position: relative;
  width: min(100vw, 1120px);
  aspect-ratio: 16 / 9;
  max-height: 100vh;
  background: #8fd5ff;
  border: 6px solid #24324a;
  box-shadow: 0 18px 0 rgba(36, 50, 74, 0.18);
  overflow: hidden;
}

#gameCanvas {
  display: block;
  width: 100%;
  height: 100%;
  image-rendering: pixelated;
  background: #8fd5ff;
}

.overlay {
  position: absolute;
  inset: 0;
  display: grid;
  place-content: center;
  gap: 18px;
  text-align: center;
  background: rgba(143, 213, 255, 0.78);
}

.overlay h1,
.overlay h2 {
  margin: 0;
  color: #24324a;
  text-shadow: 3px 3px 0 #ffffff;
}

.overlay h1 {
  font-size: 48px;
}

.overlay h2 {
  font-size: 34px;
}

.overlay p {
  margin: 0;
  font-size: 22px;
  font-weight: 700;
}

button {
  min-width: 170px;
  border: 4px solid #24324a;
  border-radius: 8px;
  padding: 12px 18px;
  background: #ffe66d;
  color: #24324a;
  font: 700 17px "Trebuchet MS", Arial, sans-serif;
  cursor: pointer;
  box-shadow: 0 5px 0 #c99c2e;
}

button:active {
  transform: translateY(3px);
  box-shadow: 0 2px 0 #c99c2e;
}

.button-row {
  display: flex;
  justify-content: center;
  gap: 14px;
  flex-wrap: wrap;
}

.hud {
  position: absolute;
  top: 14px;
  left: 14px;
  right: 14px;
  display: flex;
  justify-content: space-between;
  pointer-events: none;
  color: #24324a;
  font-size: 20px;
  font-weight: 800;
  text-shadow: 2px 2px 0 #ffffff;
}

.hidden {
  display: none;
}
```

- [ ] **Step 4: Verify the page shell loads**

Run a local static server from the project root:

```powershell
python -m http.server 4173
```

Open `http://localhost:4173`. Expected: the browser shows a bordered 16:9 game area, title, and "Start Game" button. The console will show a missing `src/main.js` error until later tasks create it.

- [ ] **Step 5: Commit the shell**

If `git` is available:

```bash
git add package.json index.html styles.css
git commit -m "feat: add platformer page shell"
```

Expected: a commit containing only the initial static shell.

## Task 2: Constants, Random Helper, And Level Tests

**Files:**
- Create: `src/constants.js`
- Create: `src/random.js`
- Create: `src/level.js`
- Create: `tests/level.test.js`

- [ ] **Step 1: Write failing level-generation tests**

Create `tests/level.test.js`:

```js
import assert from 'node:assert/strict';
import test from 'node:test';
import { createLevel } from '../src/level.js';
import { TILE_SIZE } from '../src/constants.js';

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
```

- [ ] **Step 2: Run tests and verify they fail**

Run:

```powershell
npm test
```

Expected: FAIL because `src/level.js` and `src/constants.js` do not exist yet.

- [ ] **Step 3: Create constants**

Create `src/constants.js`:

```js
export const CANVAS_WIDTH = 960;
export const CANVAS_HEIGHT = 540;
export const TILE_SIZE = 32;
export const LEVEL_HEIGHT = 540;
export const GRAVITY = 2100;
export const MOVE_ACCELERATION = 4600;
export const MAX_MOVE_SPEED = 320;
export const FRICTION = 0.82;
export const JUMP_SPEED = 720;
export const COYOTE_TIME = 0.11;
export const JUMP_BUFFER_TIME = 0.12;
export const FALL_RESET_Y = 760;

export const PLAYER = {
  width: 30,
  height: 42
};

export const COLORS = {
  sky: '#8fd5ff',
  hill: '#72c47a',
  cloud: '#f7fbff',
  grass: '#43c95f',
  dirt: '#b8753a',
  dirtDark: '#8f542b',
  outline: '#24324a',
  playerHat: '#f04444',
  playerShirt: '#2f7df6',
  playerSkin: '#ffd29a',
  coin: '#ffd84a',
  coinDark: '#d79a1e',
  flag: '#ff5a7a'
};
```

- [ ] **Step 4: Create deterministic random helper**

Create `src/random.js`:

```js
export function createRandom(seed = Date.now()) {
  let state = seed >>> 0;

  return {
    next() {
      state = (state * 1664525 + 1013904223) >>> 0;
      return state / 4294967296;
    },

    int(min, max) {
      return Math.floor(this.next() * (max - min + 1)) + min;
    },

    pick(items) {
      return items[this.int(0, items.length - 1)];
    }
  };
}
```

- [ ] **Step 5: Create level generator**

Create `src/level.js`:

```js
import { LEVEL_HEIGHT, TILE_SIZE } from './constants.js';
import { createRandom } from './random.js';

function makePlatform(x, y, width, height = TILE_SIZE) {
  return { x, y, width, height };
}

function coinAt(x, y, type) {
  return {
    id: `${type}-${Math.round(x)}-${Math.round(y)}`,
    x,
    y,
    radius: 12,
    collected: false,
    type
  };
}

export function createLevel({ seed = Date.now(), levelNumber = 1 } = {}) {
  const random = createRandom(seed + levelNumber * 9973);
  const groundY = LEVEL_HEIGHT - TILE_SIZE * 2;
  const platforms = [];
  const pathPlatforms = [];

  let cursorX = 0;
  const startPlatform = makePlatform(cursorX, groundY, TILE_SIZE * 10, TILE_SIZE * 2);
  platforms.push(startPlatform);
  pathPlatforms.push(startPlatform);
  cursorX += startPlatform.width;

  const segmentCount = random.int(8, 11);

  for (let index = 0; index < segmentCount; index += 1) {
    const gap = random.int(44, 104);
    const width = random.int(4, 8) * TILE_SIZE;
    const yOffset = random.pick([0, 0, 0, -TILE_SIZE, -TILE_SIZE * 2]);
    const platform = makePlatform(cursorX + gap, groundY + yOffset, width, TILE_SIZE * 2);

    platforms.push(platform);
    pathPlatforms.push(platform);

    if (index % 3 === 1) {
      platforms.push(makePlatform(
        platform.x + random.int(1, 3) * TILE_SIZE,
        platform.y - random.int(2, 3) * TILE_SIZE,
        random.int(3, 5) * TILE_SIZE,
        TILE_SIZE
      ));
    }

    if (index % 4 === 2) {
      platforms.push(makePlatform(
        platform.x + width - TILE_SIZE * 2,
        platform.y - TILE_SIZE,
        TILE_SIZE,
        TILE_SIZE
      ));
    }

    cursorX = platform.x + platform.width;
  }

  const finishPlatform = makePlatform(cursorX + 72, groundY, TILE_SIZE * 8, TILE_SIZE * 2);
  platforms.push(finishPlatform);
  pathPlatforms.push(finishPlatform);

  const start = {
    x: TILE_SIZE * 2,
    y: startPlatform.y - 42
  };

  const easyPlatform = pathPlatforms[Math.min(2, pathPlatforms.length - 1)];
  const lowOptional = platforms.find((platform) => platform.height === TILE_SIZE) ?? pathPlatforms[4];
  const highOptional = platforms
    .filter((platform) => platform.height === TILE_SIZE)
    .at(-1) ?? pathPlatforms[Math.max(1, pathPlatforms.length - 3)];

  const coins = [
    coinAt(easyPlatform.x + easyPlatform.width * 0.5, easyPlatform.y - 28, 'main'),
    coinAt(lowOptional.x + lowOptional.width * 0.5, lowOptional.y - 30, 'low'),
    coinAt(highOptional.x + highOptional.width * 0.5, highOptional.y - 34, 'high')
  ];

  const finish = {
    x: finishPlatform.x + finishPlatform.width - TILE_SIZE * 2,
    y: finishPlatform.y - TILE_SIZE * 2,
    width: TILE_SIZE,
    height: TILE_SIZE * 2
  };

  return {
    seed,
    levelNumber,
    width: finishPlatform.x + finishPlatform.width,
    height: LEVEL_HEIGHT,
    start,
    platforms,
    pathPlatforms,
    coins,
    finish
  };
}
```

- [ ] **Step 6: Run level tests and verify they pass**

Run:

```powershell
npm test
```

Expected: PASS for all three level tests.

- [ ] **Step 7: Commit level generation**

If `git` is available:

```bash
git add src/constants.js src/random.js src/level.js tests/level.test.js package.json
git commit -m "feat: generate random platformer levels"
```

Expected: a commit containing deterministic random level generation and tests.

## Task 3: Collision Helpers

**Files:**
- Create: `src/collision.js`
- Create: `tests/collision.test.js`

- [ ] **Step 1: Write failing collision tests**

Create `tests/collision.test.js`:

```js
import assert from 'node:assert/strict';
import test from 'node:test';
import { overlaps, resolveVerticalPlatformCollision } from '../src/collision.js';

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
```

- [ ] **Step 2: Run tests and verify they fail**

Run:

```powershell
npm test
```

Expected: FAIL because `src/collision.js` does not exist.

- [ ] **Step 3: Implement collision helpers**

Create `src/collision.js`:

```js
export function overlaps(a, b) {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}

export function resolveVerticalPlatformCollision(body, platforms) {
  let y = body.y;
  let velocityY = body.velocityY;
  let grounded = false;
  let landedPlatform = null;

  for (const platform of platforms) {
    const wasAbove = body.previousY + body.height <= platform.y + 8;
    const isFalling = velocityY >= 0;
    const horizontalOverlap =
      body.x + body.width > platform.x + 4 &&
      body.x < platform.x + platform.width - 4;
    const crossedTop = body.y + body.height >= platform.y && wasAbove;

    if (isFalling && horizontalOverlap && crossedTop) {
      y = platform.y - body.height;
      velocityY = 0;
      grounded = true;
      landedPlatform = platform;
      break;
    }
  }

  return { y, velocityY, grounded, landedPlatform };
}

export function touchesCircle(rect, circle) {
  const closestX = Math.max(rect.x, Math.min(circle.x, rect.x + rect.width));
  const closestY = Math.max(rect.y, Math.min(circle.y, rect.y + rect.height));
  const dx = circle.x - closestX;
  const dy = circle.y - closestY;
  return dx * dx + dy * dy <= circle.radius * circle.radius;
}
```

- [ ] **Step 4: Run tests and verify they pass**

Run:

```powershell
npm test
```

Expected: PASS for level and collision tests.

- [ ] **Step 5: Commit collision helpers**

If `git` is available:

```bash
git add src/collision.js tests/collision.test.js
git commit -m "feat: add platform collision helpers"
```

Expected: a commit containing focused collision logic and tests.

## Task 4: Player Movement And Gameplay Logic

**Files:**
- Create: `src/player.js`
- Create: `tests/player.test.js`

- [ ] **Step 1: Write failing player tests**

Create `tests/player.test.js`:

```js
import assert from 'node:assert/strict';
import test from 'node:test';
import { createLevel } from '../src/level.js';
import { createPlayer, updatePlayer } from '../src/player.js';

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
```

- [ ] **Step 2: Run tests and verify they fail**

Run:

```powershell
npm test
```

Expected: FAIL because `src/player.js` does not exist.

- [ ] **Step 3: Implement player logic**

Create `src/player.js`:

```js
import {
  COYOTE_TIME,
  FALL_RESET_Y,
  FRICTION,
  GRAVITY,
  JUMP_BUFFER_TIME,
  JUMP_SPEED,
  MAX_MOVE_SPEED,
  MOVE_ACCELERATION,
  PLAYER
} from './constants.js';
import { resolveVerticalPlatformCollision, touchesCircle, overlaps } from './collision.js';

export function createPlayer(start) {
  return {
    x: start.x,
    y: start.y,
    previousY: start.y,
    width: PLAYER.width,
    height: PLAYER.height,
    velocityX: 0,
    velocityY: 0,
    grounded: false,
    coyoteTimer: COYOTE_TIME,
    jumpBuffer: 0,
    safePoint: { x: start.x, y: start.y },
    collectedCoins: 0,
    facing: 1,
    finished: false
  };
}

export function updatePlayer(player, level, input, dt) {
  if (player.finished) {
    return;
  }

  player.previousY = player.y;

  if (input.jumpPressed) {
    player.jumpBuffer = JUMP_BUFFER_TIME;
  } else {
    player.jumpBuffer = Math.max(0, player.jumpBuffer - dt);
  }

  if (input.left) {
    player.velocityX -= MOVE_ACCELERATION * dt;
    player.facing = -1;
  }

  if (input.right) {
    player.velocityX += MOVE_ACCELERATION * dt;
    player.facing = 1;
  }

  if (!input.left && !input.right) {
    player.velocityX *= FRICTION;
    if (Math.abs(player.velocityX) < 2) {
      player.velocityX = 0;
    }
  }

  player.velocityX = Math.max(-MAX_MOVE_SPEED, Math.min(MAX_MOVE_SPEED, player.velocityX));
  player.velocityY += GRAVITY * dt;

  if (player.grounded) {
    player.coyoteTimer = COYOTE_TIME;
  } else {
    player.coyoteTimer = Math.max(0, player.coyoteTimer - dt);
  }

  if (player.jumpBuffer > 0 && player.coyoteTimer > 0) {
    player.velocityY = -JUMP_SPEED;
    player.grounded = false;
    player.coyoteTimer = 0;
    player.jumpBuffer = 0;
  }

  player.x += player.velocityX * dt;
  player.x = Math.max(0, Math.min(level.width - player.width, player.x));
  player.y += player.velocityY * dt;

  const collision = resolveVerticalPlatformCollision(player, level.platforms);
  player.y = collision.y;
  player.velocityY = collision.velocityY;
  player.grounded = collision.grounded;

  if (collision.landedPlatform) {
    player.safePoint = {
      x: player.x,
      y: collision.landedPlatform.y - player.height
    };

    if (player.jumpBuffer > 0) {
      player.velocityY = -JUMP_SPEED;
      player.grounded = false;
      player.coyoteTimer = 0;
      player.jumpBuffer = 0;
    }
  }

  collectCoins(player, level);
  checkFinish(player, level);

  if (player.y > FALL_RESET_Y) {
    resetToSafePoint(player);
  }
}

function collectCoins(player, level) {
  const body = playerRect(player);
  for (const coin of level.coins) {
    if (!coin.collected && touchesCircle(body, coin)) {
      coin.collected = true;
      player.collectedCoins += 1;
    }
  }
}

function checkFinish(player, level) {
  if (overlaps(playerRect(player), level.finish)) {
    player.finished = true;
    player.velocityX = 0;
    player.velocityY = 0;
  }
}

function resetToSafePoint(player) {
  player.x = player.safePoint.x;
  player.y = player.safePoint.y;
  player.previousY = player.y;
  player.velocityX = 0;
  player.velocityY = 0;
  player.grounded = false;
  player.coyoteTimer = COYOTE_TIME;
  player.jumpBuffer = 0;
}

function playerRect(player) {
  return {
    x: player.x,
    y: player.y,
    width: player.width,
    height: player.height
  };
}
```

- [ ] **Step 4: Run tests and verify they pass**

Run:

```powershell
npm test
```

Expected: PASS for level, collision, and player tests.

- [ ] **Step 5: Commit player logic**

If `git` is available:

```bash
git add src/player.js tests/player.test.js
git commit -m "feat: add forgiving player movement"
```

Expected: a commit containing player movement, recovery, collection, and finish logic.

## Task 5: Canvas Renderer

**Files:**
- Create: `src/renderer.js`

- [ ] **Step 1: Create renderer module**

Create `src/renderer.js`:

```js
import { CANVAS_HEIGHT, CANVAS_WIDTH, COLORS } from './constants.js';

export function createRenderer(canvas) {
  const context = canvas.getContext('2d');
  context.imageSmoothingEnabled = false;

  return {
    resize(width, height) {
      canvas.width = width;
      canvas.height = height;
      context.imageSmoothingEnabled = false;
    },

    draw(level, player, cameraX, elapsed) {
      drawBackground(context, canvas.width, canvas.height, cameraX);
      drawPlatforms(context, level.platforms, cameraX);
      drawCoins(context, level.coins, cameraX, elapsed);
      drawFinish(context, level.finish, cameraX);
      drawPlayer(context, player, cameraX, elapsed);
    }
  };
}

export function computeCameraX(player, level, viewportWidth = CANVAS_WIDTH) {
  const target = player.x - viewportWidth * 0.38;
  return Math.max(0, Math.min(level.width - viewportWidth, target));
}

function drawBackground(context, width, height, cameraX) {
  context.fillStyle = COLORS.sky;
  context.fillRect(0, 0, width, height);

  context.fillStyle = COLORS.cloud;
  for (let i = 0; i < 8; i += 1) {
    const x = ((i * 230 - cameraX * 0.25) % (width + 260)) - 120;
    const y = 55 + (i % 3) * 34;
    pixelCloud(context, x, y);
  }

  context.fillStyle = COLORS.hill;
  for (let i = 0; i < 7; i += 1) {
    const x = ((i * 270 - cameraX * 0.12) % (width + 320)) - 160;
    context.fillRect(x, height - 118 - (i % 2) * 20, 220, 118);
  }
}

function pixelCloud(context, x, y) {
  context.fillRect(x, y + 18, 92, 20);
  context.fillRect(x + 18, y, 42, 38);
  context.fillRect(x + 52, y + 10, 50, 28);
}

function drawPlatforms(context, platforms, cameraX) {
  for (const platform of platforms) {
    const x = Math.round(platform.x - cameraX);
    context.fillStyle = COLORS.dirt;
    context.fillRect(x, platform.y, platform.width, platform.height);
    context.fillStyle = COLORS.grass;
    context.fillRect(x, platform.y, platform.width, 10);
    context.fillStyle = COLORS.dirtDark;
    for (let offset = 12; offset < platform.width; offset += 32) {
      context.fillRect(x + offset, platform.y + 22, 12, 8);
    }
    context.strokeStyle = COLORS.outline;
    context.lineWidth = 3;
    context.strokeRect(x, platform.y, platform.width, platform.height);
  }
}

function drawCoins(context, coins, cameraX, elapsed) {
  for (const coin of coins) {
    if (coin.collected) {
      continue;
    }
    const shimmer = Math.sin(elapsed * 8 + coin.x * 0.02) * 3;
    const x = Math.round(coin.x - cameraX);
    context.fillStyle = COLORS.coinDark;
    context.fillRect(x - 10, coin.y - 10 + shimmer, 20, 20);
    context.fillStyle = COLORS.coin;
    context.fillRect(x - 7, coin.y - 12 + shimmer, 14, 24);
    context.fillStyle = '#fff3a8';
    context.fillRect(x - 3, coin.y - 8 + shimmer, 4, 8);
  }
}

function drawFinish(context, finish, cameraX) {
  const x = Math.round(finish.x - cameraX);
  context.fillStyle = COLORS.outline;
  context.fillRect(x, finish.y, 6, finish.height);
  context.fillStyle = COLORS.flag;
  context.fillRect(x + 6, finish.y + 4, 34, 22);
  context.fillStyle = '#ffffff';
  context.fillRect(x + 12, finish.y + 9, 14, 6);
}

function drawPlayer(context, player, cameraX, elapsed) {
  const x = Math.round(player.x - cameraX);
  const y = Math.round(player.y);
  const bob = player.grounded && Math.abs(player.velocityX) > 20
    ? Math.sin(elapsed * 14) * 2
    : 0;

  context.fillStyle = COLORS.outline;
  context.fillRect(x + 3, y + 3 + bob, player.width, player.height);
  context.fillStyle = COLORS.playerShirt;
  context.fillRect(x + 7, y + 18 + bob, 18, 20);
  context.fillStyle = COLORS.playerSkin;
  context.fillRect(x + 8, y + 8 + bob, 17, 14);
  context.fillStyle = COLORS.playerHat;
  context.fillRect(x + 5, y + 3 + bob, 22, 8);
  context.fillRect(x + 16, y + bob, 10, 6);
  context.fillStyle = COLORS.outline;
  context.fillRect(x + (player.facing > 0 ? 20 : 10), y + 13 + bob, 4, 4);
  context.fillRect(x + 8, y + 36 + bob, 7, 8);
  context.fillRect(x + 20, y + 36 + bob, 7, 8);
}
```

- [ ] **Step 2: Run tests to catch import issues**

Run:

```powershell
npm test
```

Expected: PASS. Renderer is browser-oriented but should not break existing ES module imports.

- [ ] **Step 3: Commit renderer**

If `git` is available:

```bash
git add src/renderer.js
git commit -m "feat: draw pixel platformer scene"
```

Expected: a commit containing only rendering code.

## Task 6: Browser Game Loop And UI State

**Files:**
- Create: `src/main.js`
- Create: `src/dev-server.js`

- [ ] **Step 1: Create a tiny local dev server**

Create `src/dev-server.js`:

```js
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { readFile } from 'node:fs/promises';

const root = process.cwd();
const port = 4173;
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8'
};

createServer(async (request, response) => {
  const url = new URL(request.url, `http://${request.headers.host}`);
  const pathname = url.pathname === '/' ? '/index.html' : url.pathname;
  const filePath = normalize(join(root, pathname));

  if (!filePath.startsWith(root)) {
    response.writeHead(403);
    response.end('Forbidden');
    return;
  }

  try {
    const body = await readFile(filePath);
    response.writeHead(200, { 'Content-Type': types[extname(filePath)] ?? 'text/plain' });
    response.end(body);
  } catch {
    response.writeHead(404);
    response.end('Not found');
  }
}).listen(port, () => {
  console.log(`Pixel Platformer running at http://localhost:${port}`);
});
```

- [ ] **Step 2: Create main browser entry**

Create `src/main.js`:

```js
import { CANVAS_HEIGHT, CANVAS_WIDTH } from './constants.js';
import { createLevel } from './level.js';
import { createPlayer, updatePlayer } from './player.js';
import { computeCameraX, createRenderer } from './renderer.js';

const canvas = document.querySelector('#gameCanvas');
const startScreen = document.querySelector('#startScreen');
const resultScreen = document.querySelector('#resultScreen');
const startButton = document.querySelector('#startButton');
const againButton = document.querySelector('#againButton');
const endButton = document.querySelector('#endButton');
const coinHud = document.querySelector('#coinHud');
const levelHud = document.querySelector('#levelHud');
const hud = document.querySelector('#hud');
const coinResult = document.querySelector('#coinResult');

const renderer = createRenderer(canvas);
const input = {
  left: false,
  right: false,
  jumpPressed: false
};

let state = 'start';
let levelNumber = 1;
let level = null;
let player = null;
let lastTime = performance.now();
let elapsed = 0;

function startLevel(nextLevelNumber = levelNumber) {
  levelNumber = nextLevelNumber;
  level = createLevel({ seed: Date.now(), levelNumber });
  player = createPlayer(level.start);
  state = 'playing';
  startScreen.classList.add('hidden');
  resultScreen.classList.add('hidden');
  hud.classList.remove('hidden');
  updateHud();
}

function finishLevel() {
  state = 'finished';
  coinResult.textContent = `Coins: ${player.collectedCoins}/3`;
  resultScreen.classList.remove('hidden');
}

function endGame() {
  state = 'start';
  levelNumber = 1;
  level = null;
  player = null;
  hud.classList.add('hidden');
  resultScreen.classList.add('hidden');
  startScreen.classList.remove('hidden');
  clearInput();
}

function updateHud() {
  coinHud.textContent = `Coins: ${player?.collectedCoins ?? 0}/3`;
  levelHud.textContent = `Level ${levelNumber}`;
}

function tick(now) {
  const dt = Math.min((now - lastTime) / 1000, 1 / 30);
  lastTime = now;
  elapsed += dt;

  if (state === 'playing') {
    updatePlayer(player, level, input, dt);
    input.jumpPressed = false;
    updateHud();

    if (player.finished) {
      finishLevel();
    }
  }

  const cameraX = level && player ? computeCameraX(player, level, canvas.width) : 0;
  if (level && player) {
    renderer.draw(level, player, cameraX, elapsed);
  } else {
    drawIdle();
  }

  requestAnimationFrame(tick);
}

function drawIdle() {
  const context = canvas.getContext('2d');
  context.fillStyle = '#8fd5ff';
  context.fillRect(0, 0, canvas.width, canvas.height);
}

function resizeCanvas() {
  renderer.resize(CANVAS_WIDTH, CANVAS_HEIGHT);
}

function clearInput() {
  input.left = false;
  input.right = false;
  input.jumpPressed = false;
}

window.addEventListener('keydown', (event) => {
  if (event.code === 'ArrowLeft' || event.code === 'KeyA') {
    input.left = true;
  }
  if (event.code === 'ArrowRight' || event.code === 'KeyD') {
    input.right = true;
  }
  if (event.code === 'ArrowUp' || event.code === 'KeyW' || event.code === 'Space') {
    if (!event.repeat) {
      input.jumpPressed = true;
    }
    event.preventDefault();
  }
});

window.addEventListener('keyup', (event) => {
  if (event.code === 'ArrowLeft' || event.code === 'KeyA') {
    input.left = false;
  }
  if (event.code === 'ArrowRight' || event.code === 'KeyD') {
    input.right = false;
  }
});

window.addEventListener('blur', clearInput);
window.addEventListener('resize', resizeCanvas);
startButton.addEventListener('click', () => startLevel(1));
againButton.addEventListener('click', () => startLevel(levelNumber + 1));
endButton.addEventListener('click', endGame);

resizeCanvas();
requestAnimationFrame(tick);
```

- [ ] **Step 3: Run tests**

Run:

```powershell
npm test
```

Expected: PASS. Main browser module is not imported by tests, and logic tests stay green.

- [ ] **Step 4: Start the local app**

Run:

```powershell
npm run start
```

Expected: server prints `Pixel Platformer running at http://localhost:4173`.

- [ ] **Step 5: Manual browser smoke test**

Open `http://localhost:4173` and verify:

- Start screen is visible.
- Clicking "Start Game" starts a level.
- `A`/`D` and arrow keys move the player.
- `W`/`Up`/`Space` jumps.
- Coins update the HUD.
- Reaching the flag opens the result overlay.
- "Play Another Level" creates a different level number.
- "End Game" returns to the start screen.

- [ ] **Step 6: Commit browser game loop**

If `git` is available:

```bash
git add src/main.js src/dev-server.js
git commit -m "feat: wire platformer game loop"
```

Expected: a commit containing browser state management and local dev server.

## Task 7: Polish, Tuning, And Verification

**Files:**
- Modify: `src/constants.js`
- Modify: `src/level.js`
- Modify: `src/renderer.js`
- Modify: `styles.css`

- [ ] **Step 1: Run full automated tests**

Run:

```powershell
npm test
```

Expected: PASS for all tests.

- [ ] **Step 2: Perform 10 generated-level checks**

In the browser, click "Play Another Level" through 10 levels. Expected:

- Every level has exactly three visible coins.
- The finish flag appears on the far right.
- No jump requires precision timing.
- Falling returns the player safely.
- There are no blank screens or stuck states.

- [ ] **Step 3: Tune constants only if needed**

If manual testing feels too stiff, adjust only these constants in `src/constants.js`:

```js
export const MAX_MOVE_SPEED = 320;
export const JUMP_SPEED = 720;
export const COYOTE_TIME = 0.11;
export const JUMP_BUFFER_TIME = 0.12;
```

Acceptable tuning range:

- `MAX_MOVE_SPEED`: 300 to 350.
- `JUMP_SPEED`: 700 to 760.
- `COYOTE_TIME`: 0.10 to 0.14.
- `JUMP_BUFFER_TIME`: 0.10 to 0.14.

- [ ] **Step 4: Tune level gaps only if needed**

If random levels feel too hard, adjust this line in `src/level.js`:

```js
const gap = random.int(44, 104);
```

Acceptable casual range:

```js
const gap = random.int(36, 92);
```

- [ ] **Step 5: Re-run verification after tuning**

Run:

```powershell
npm test
```

Expected: PASS.

Then replay three levels in the browser. Expected: controls feel relaxed, levels are playable, and the visual style reads as bright pixel-cartoon.

- [ ] **Step 6: Commit final polish**

If `git` is available:

```bash
git add src/constants.js src/level.js src/renderer.js styles.css
git commit -m "polish: tune platformer feel and visuals"
```

Expected: a commit containing only tuning changes that were actually needed.

## Self-Review Notes

- Spec coverage: The plan covers the static web app, Canvas renderer, keyboard controls, short random levels, 3 optional coins, finish overlay, replay/end flow, falling recovery, bright pixel-cartoon visuals, and manual plus logic verification.
- Marker scan: No unresolved markers, deferred implementation notes, or unspecified test steps are present.
- Type consistency: Shared names are consistent across tasks: `createLevel`, `createPlayer`, `updatePlayer`, `createRenderer`, `computeCameraX`, `platforms`, `coins`, `finish`, `collectedCoins`, and `finished`.
- Environment note: The current shell reported `git` unavailable during brainstorming, so commit steps are documented for a git-enabled environment but may be skipped if the command remains unavailable.
