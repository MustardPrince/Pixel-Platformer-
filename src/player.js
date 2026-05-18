import {
  CANVAS_WIDTH,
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
import {
  overlaps,
  resolveVerticalPlatformCollision,
  touchesCircle
} from './collision.js';

const LANDING_SNAP_DISTANCE = 4;

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function createSafePoint(start) {
  return {
    x: start.x,
    y: start.y
  };
}

function resetToSafePoint(player) {
  player.x = player.safePoint.x;
  player.y = player.safePoint.y;
  player.previousY = player.y;
  player.velocityX = 0;
  player.velocityY = 0;
  player.grounded = false;
  player.coyoteTimer = 0;
  player.jumpBuffer = 0;
}

function applyBufferedJump(player) {
  player.velocityY = -JUMP_SPEED;
  player.grounded = false;
  player.coyoteTimer = 0;
  player.jumpBuffer = 0;
}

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
    coyoteTimer: 0,
    jumpBuffer: 0,
    safePoint: createSafePoint(start),
    collectedCoins: 0,
    facing: 1,
    finished: false
  };
}

export function updatePlayer(player, level, input, dt) {
  if (player.finished) {
    return player;
  }

  if (player.y > FALL_RESET_Y) {
    resetToSafePoint(player);
    return player;
  }

  if (input.jumpPressed) {
    player.jumpBuffer = JUMP_BUFFER_TIME;
  } else {
    player.jumpBuffer = Math.max(0, player.jumpBuffer - dt);
  }

  if (player.grounded) {
    player.coyoteTimer = COYOTE_TIME;
  } else {
    player.coyoteTimer = Math.max(0, player.coyoteTimer - dt);
  }

  if (player.jumpBuffer > 0 && player.coyoteTimer > 0) {
    applyBufferedJump(player);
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
    if (Math.abs(player.velocityX) < 1) {
      player.velocityX = 0;
    }
  }

  player.velocityX = clamp(player.velocityX, -MAX_MOVE_SPEED, MAX_MOVE_SPEED);

  player.previousY = player.y;
  player.x = clamp(player.x + player.velocityX * dt, 0, Math.max(0, level.width - player.width));
  player.velocityY += GRAVITY * dt;
  player.y += player.velocityY * dt;

  const collisionBody = { ...player };
  if (player.velocityY > 0) {
    collisionBody.y += LANDING_SNAP_DISTANCE;
  }

  const verticalCollision = resolveVerticalPlatformCollision(collisionBody, level.platforms);
  if (verticalCollision.grounded) {
    player.y = verticalCollision.y;
  }
  player.velocityY = verticalCollision.velocityY;
  player.grounded = verticalCollision.grounded;

  if (player.grounded) {
    player.safePoint = {
      x: player.x,
      y: player.y
    };
    player.coyoteTimer = COYOTE_TIME;

    if (player.jumpBuffer > 0) {
      applyBufferedJump(player);
    }
  }

  for (const coin of level.coins) {
    if (!coin.collected && touchesCircle(player, coin)) {
      coin.collected = true;
      player.collectedCoins += 1;
    }
  }

  if (overlaps(player, level.finish)) {
    player.finished = true;
    player.velocityX = 0;
    player.velocityY = 0;
  }

  if (player.y > FALL_RESET_Y) {
    resetToSafePoint(player);
  }

  return player;
}
