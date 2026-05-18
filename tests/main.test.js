import assert from 'node:assert/strict';
import test from 'node:test';

class TestElement extends EventTarget {
  constructor(id = '') {
    super();
    this.id = id;
    this.classList = {
      values: new Set(),
      add: (...tokens) => {
        for (const token of tokens) {
          this.classList.values.add(token);
        }
      },
      remove: (...tokens) => {
        for (const token of tokens) {
          this.classList.values.delete(token);
        }
      },
      contains: (token) => this.classList.values.has(token),
      toggle: (token, force) => {
        const shouldAdd = force ?? !this.classList.values.has(token);

        if (shouldAdd) {
          this.classList.values.add(token);
          return true;
        }

        this.classList.values.delete(token);
        return false;
      }
    };
    this.textContent = '';
  }

  click() {
    this.dispatchEvent(new Event('click'));
  }
}

class TestCanvas extends TestElement {
  constructor(id) {
    super(id);
    this.width = 0;
    this.height = 0;
    this.drawCalls = [];
  }

  getContext(type) {
    assert.equal(type, '2d');

    return {
      set imageSmoothingEnabled(value) {
        this.smoothing = value;
      },
      get imageSmoothingEnabled() {
        return this.smoothing;
      },
      beginPath() {},
      closePath() {},
      ellipse() {},
      fill() {},
      fillRect: (...args) => this.drawCalls.push(args),
      lineTo() {},
      moveTo() {},
      restore() {},
      save() {},
      translate() {}
    };
  }
}

function createDocument() {
  const elements = new Map();
  const ids = [
    'startScreen',
    'resultScreen',
    'startButton',
    'againButton',
    'endButton',
    'coinHud',
    'levelHud',
    'hud',
    'coinResult'
  ];

  elements.set('gameCanvas', new TestCanvas('gameCanvas'));

  for (const id of ids) {
    elements.set(id, new TestElement(id));
  }

  elements.get('resultScreen').classList.add('hidden');
  elements.get('hud').classList.add('hidden');

  return {
    getElementById(id) {
      return elements.get(id) ?? null;
    },
    querySelector(selector) {
      if (!selector.startsWith('#')) {
        return null;
      }

      return elements.get(selector.slice(1)) ?? null;
    }
  };
}

function createKeyboardEvent(type, code) {
  const event = new Event(type, { cancelable: true });

  Object.defineProperty(event, 'code', { value: code });

  return event;
}

test('browser game loop moves through start, finished, and reset UI states', async (t) => {
  const previousDocument = globalThis.document;
  const previousWindow = globalThis.window;
  const previousRequestAnimationFrame = globalThis.requestAnimationFrame;
  const previousDateNow = Date.now;

  const document = createDocument();
  const frameCallbacks = [];
  const window = new EventTarget();
  window.requestAnimationFrame = (callback) => {
    frameCallbacks.push(callback);
    return frameCallbacks.length;
  };

  globalThis.document = document;
  globalThis.window = window;
  globalThis.requestAnimationFrame = window.requestAnimationFrame;
  Date.now = () => 12345;

  t.after(() => {
    globalThis.document = previousDocument;
    globalThis.window = previousWindow;
    globalThis.requestAnimationFrame = previousRequestAnimationFrame;
    Date.now = previousDateNow;
  });

  const main = await import(`../src/main.js?test=${Date.now()}-${Math.random()}`);

  const startScreen = document.getElementById('startScreen');
  const resultScreen = document.getElementById('resultScreen');
  const hud = document.getElementById('hud');
  const startButton = document.getElementById('startButton');
  const endButton = document.getElementById('endButton');
  const coinHud = document.getElementById('coinHud');
  const levelHud = document.getElementById('levelHud');
  const coinResult = document.getElementById('coinResult');

  assert.equal(startScreen.classList.contains('hidden'), false);
  assert.equal(hud.classList.contains('hidden'), true);

  startButton.click();
  assert.equal(startScreen.classList.contains('hidden'), true);
  assert.equal(resultScreen.classList.contains('hidden'), true);
  assert.equal(hud.classList.contains('hidden'), false);
  assert.equal(levelHud.textContent, 'Level 1');
  assert.equal(coinHud.textContent, 'Coins: 0/3');

  const firstFrame = frameCallbacks.shift();
  assert.equal(typeof firstFrame, 'function');
  firstFrame(1000);

  const { level, player } = main.getGameState();
  const finish = level.finish;
  player.x = finish.x;
  player.y = finish.y;
  player.collectedCoins = 2;

  const secondFrame = frameCallbacks.shift();
  assert.equal(typeof secondFrame, 'function');
  secondFrame(1016);

  assert.equal(resultScreen.classList.contains('hidden'), false);
  assert.equal(hud.classList.contains('hidden'), false);
  assert.equal(coinResult.textContent, 'Coins: 2/3');

  endButton.click();
  assert.equal(startScreen.classList.contains('hidden'), false);
  assert.equal(resultScreen.classList.contains('hidden'), true);
  assert.equal(hud.classList.contains('hidden'), true);
});

test('jump input is edge-triggered while key is held', async (t) => {
  const previousDocument = globalThis.document;
  const previousWindow = globalThis.window;
  const previousRequestAnimationFrame = globalThis.requestAnimationFrame;
  const previousDateNow = Date.now;

  const document = createDocument();
  const frameCallbacks = [];
  const window = new EventTarget();
  window.requestAnimationFrame = (callback) => {
    frameCallbacks.push(callback);
    return frameCallbacks.length;
  };

  globalThis.document = document;
  globalThis.window = window;
  globalThis.requestAnimationFrame = window.requestAnimationFrame;
  Date.now = () => 12345;

  t.after(() => {
    globalThis.document = previousDocument;
    globalThis.window = previousWindow;
    globalThis.requestAnimationFrame = previousRequestAnimationFrame;
    Date.now = previousDateNow;
  });

  const main = await import(`../src/main.js?test=${Date.now()}-${Math.random()}`);
  const startButton = document.getElementById('startButton');

  startButton.click();
  window.dispatchEvent(createKeyboardEvent('keydown', 'Space'));
  assert.equal(main.getGameState().input.jumpPressed, true);

  const firstFrame = frameCallbacks.shift();
  assert.equal(typeof firstFrame, 'function');
  firstFrame(1000);
  assert.equal(main.getGameState().input.jumpPressed, false);

  window.dispatchEvent(createKeyboardEvent('keydown', 'Space'));
  assert.equal(main.getGameState().input.jumpPressed, false);

  window.dispatchEvent(createKeyboardEvent('keyup', 'Space'));
  window.dispatchEvent(createKeyboardEvent('keydown', 'Space'));
  assert.equal(main.getGameState().input.jumpPressed, true);
});
