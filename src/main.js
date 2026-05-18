import { CANVAS_HEIGHT, CANVAS_WIDTH, COLORS } from './constants.js';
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
const idleContext = canvas.getContext('2d');
const input = {
  left: false,
  right: false,
  jumpPressed: false
};
const heldJumpKeys = new Set();

let state = 'start';
let level = null;
let player = null;
let lastTimestamp = 0;
let nextLevelNumber = 1;

function setHidden(element, hidden) {
  element.classList.toggle('hidden', hidden);
}

function clearInput() {
  input.left = false;
  input.right = false;
  input.jumpPressed = false;
  heldJumpKeys.clear();
}

function updateHud() {
  const coins = player?.collectedCoins ?? 0;
  const levelNumber = level?.levelNumber ?? nextLevelNumber;

  coinHud.textContent = `Coins: ${coins}/3`;
  levelHud.textContent = `Level ${levelNumber}`;
}

function drawIdleSky() {
  idleContext.fillStyle = COLORS.sky;
  idleContext.fillRect(0, 0, canvas.width || CANVAS_WIDTH, canvas.height || CANVAS_HEIGHT);
}

function resizeCanvas() {
  renderer.resize(CANVAS_WIDTH, CANVAS_HEIGHT);
}

function startLevel(levelNumber) {
  level = createLevel({
    seed: Date.now(),
    levelNumber
  });
  player = createPlayer(level.start);
  state = 'playing';
  nextLevelNumber = levelNumber + 1;
  clearInput();
  setHidden(startScreen, true);
  setHidden(resultScreen, true);
  setHidden(hud, false);
  updateHud();
}

function finishLevel() {
  if (state === 'finished') {
    return;
  }

  state = 'finished';
  coinResult.textContent = `Coins: ${player.collectedCoins}/3`;
  setHidden(resultScreen, false);
}

function endGame() {
  state = 'start';
  level = null;
  player = null;
  nextLevelNumber = 1;
  clearInput();
  setHidden(hud, true);
  setHidden(resultScreen, true);
  setHidden(startScreen, false);
}

function setKeyState(event, pressed) {
  switch (event.code) {
    case 'ArrowLeft':
    case 'KeyA':
      input.left = pressed;
      break;
    case 'ArrowRight':
    case 'KeyD':
      input.right = pressed;
      break;
    case 'ArrowUp':
    case 'KeyW':
    case 'Space':
      event.preventDefault();
      if (pressed) {
        if (heldJumpKeys.size === 0) {
          input.jumpPressed = true;
        }

        heldJumpKeys.add(event.code);
      } else {
        heldJumpKeys.delete(event.code);
      }
      break;
    default:
      break;
  }
}

function tick(timestamp) {
  const elapsed = timestamp / 1000;
  const dt = Math.min((timestamp - lastTimestamp) / 1000 || 0, 1 / 30);
  lastTimestamp = timestamp;

  if (state === 'playing' && level !== null && player !== null) {
    updatePlayer(player, level, input, dt);
    input.jumpPressed = false;
    updateHud();

    if (player.finished) {
      finishLevel();
    }
  }

  if (level !== null && player !== null) {
    renderer.draw(level, player, computeCameraX(player, level), elapsed);
  } else {
    drawIdleSky();
  }

  requestAnimationFrame(tick);
}

resizeCanvas();
drawIdleSky();

startButton.addEventListener('click', () => startLevel(1));
againButton.addEventListener('click', () => startLevel(nextLevelNumber));
endButton.addEventListener('click', endGame);
window.addEventListener('keydown', (event) => setKeyState(event, true));
window.addEventListener('keyup', (event) => setKeyState(event, false));
window.addEventListener('blur', clearInput);
window.addEventListener('resize', resizeCanvas);
requestAnimationFrame(tick);

export function getGameState() {
  return {
    state,
    level,
    player,
    input
  };
}
