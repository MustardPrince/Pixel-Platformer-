import { CANVAS_HEIGHT, CANVAS_WIDTH, COLORS } from './constants.js';

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function pixel(value) {
  return Math.round(value);
}

function setSmoothing(context, enabled) {
  context.imageSmoothingEnabled = enabled;
}

function drawRect(context, x, y, width, height, color) {
  context.fillStyle = color;
  context.fillRect(pixel(x), pixel(y), pixel(width), pixel(height));
}

function drawSky(context, width, height) {
  drawRect(context, 0, 0, width, height, COLORS.sky);
  drawRect(context, 0, height - 96, width, 96, '#77c86d');
}

function drawCloud(context, x, y, scale) {
  drawRect(context, x + 16 * scale, y, 56 * scale, 16 * scale, COLORS.cloud);
  drawRect(context, x, y + 12 * scale, 96 * scale, 20 * scale, COLORS.cloud);
  drawRect(context, x + 28 * scale, y - 12 * scale, 40 * scale, 20 * scale, COLORS.cloud);
}

function drawClouds(context, cameraX, viewportWidth) {
  const cloudSpacing = 360;
  const start = Math.floor((cameraX * 0.35 - viewportWidth) / cloudSpacing) * cloudSpacing;

  for (let x = start; x < cameraX * 0.35 + viewportWidth * 2; x += cloudSpacing) {
    const screenX = x - cameraX * 0.35;
    const row = Math.abs(Math.floor(x / cloudSpacing)) % 3;
    drawCloud(context, screenX, 58 + row * 28, row === 1 ? 0.8 : 1);
  }
}

function drawHill(context, x, baseY, width, height, color) {
  context.fillStyle = color;
  context.beginPath();
  context.moveTo(pixel(x), pixel(baseY));
  context.lineTo(pixel(x + width * 0.5), pixel(baseY - height));
  context.lineTo(pixel(x + width), pixel(baseY));
  context.closePath();
  context.fill();
}

function drawHills(context, cameraX, viewportWidth, viewportHeight) {
  const hillSpacing = 420;
  const start = Math.floor((cameraX * 0.18 - viewportWidth) / hillSpacing) * hillSpacing;

  for (let x = start; x < cameraX * 0.18 + viewportWidth * 2; x += hillSpacing) {
    const screenX = x - cameraX * 0.18;
    drawHill(context, screenX, viewportHeight - 80, 320, 150, '#5eb76c');
    drawHill(context, screenX + 160, viewportHeight - 80, 300, 110, COLORS.hill);
  }
}

function isVisible(rect, cameraX, viewportWidth) {
  return rect.x + rect.width >= cameraX && rect.x <= cameraX + viewportWidth;
}

function drawPlatform(context, platform) {
  const x = pixel(platform.x);
  const y = pixel(platform.y);
  const width = pixel(platform.width);
  const height = pixel(platform.height);

  drawRect(context, x - 2, y - 2, width + 4, height + 4, COLORS.outline);
  drawRect(context, x, y, width, 8, COLORS.grass);
  drawRect(context, x, y + 8, width, height - 8, COLORS.dirt);

  for (let detailX = x + 12; detailX < x + width - 8; detailX += 34) {
    const detailY = y + 14 + ((detailX / 34) % 2) * 8;
    drawRect(context, detailX, detailY, 10, 4, COLORS.dirtDark);
  }

  drawRect(context, x, y + 6, width, 2, '#70e27f');
}

function drawCoin(context, coin, elapsed) {
  const shimmer = Math.sin(elapsed * 7 + coin.x * 0.02);
  const radius = Math.max(5, coin.radius + shimmer * 2);
  const x = pixel(coin.x);
  const y = pixel(coin.y);

  context.fillStyle = COLORS.outline;
  context.beginPath();
  context.ellipse(x, y, radius + 2, coin.radius + 2, 0, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = COLORS.coin;
  context.beginPath();
  context.ellipse(x, y, radius, coin.radius, 0, 0, Math.PI * 2);
  context.fill();

  drawRect(context, x - 3, y - coin.radius + 5, 6, coin.radius * 2 - 10, COLORS.coinDark);
  drawRect(context, x - radius * 0.45, y - radius * 0.45, 5, 5, '#fff6a8');
}

function drawFinishFlag(context, finish) {
  const poleX = finish.x + finish.width * 0.5;
  const topY = finish.y;
  const bottomY = finish.y + finish.height;

  drawRect(context, poleX - 3, topY, 6, finish.height, COLORS.outline);
  drawRect(context, poleX, topY + 4, 46, 24, COLORS.flag);
  drawRect(context, poleX + 38, topY + 10, 8, 18, COLORS.flag);
  drawRect(context, poleX + 8, topY + 10, 20, 5, '#ff9bad');
  drawRect(context, poleX - 10, bottomY - 8, 26, 8, COLORS.outline);
}

function drawPlayer(context, player) {
  const x = pixel(player.x);
  const y = pixel(player.y);
  const width = pixel(player.width);
  const height = pixel(player.height);
  const facing = player.facing < 0 ? -1 : 1;
  const lean = clamp(player.velocityX / 120, -2, 2);
  const airborneOffset = player.grounded ? 0 : Math.sin(player.velocityY * 0.01) * 2;

  drawRect(context, x + 5 + lean, y + 14 + airborneOffset, width - 10, height - 18, COLORS.playerShirt);
  drawRect(context, x + 7 + lean, y + 3 + airborneOffset, width - 14, 16, COLORS.playerSkin);
  drawRect(context, x + 3 + lean, y, width - 6, 7, COLORS.playerHat);
  drawRect(context, x + (facing > 0 ? width - 10 : 7) + lean, y + 9 + airborneOffset, 4, 4, COLORS.outline);
  drawRect(context, x + 2 + lean, y + 17 + airborneOffset, 5, 15, COLORS.playerSkin);
  drawRect(context, x + width - 7 + lean, y + 17 + airborneOffset, 5, 15, COLORS.playerSkin);
  drawRect(context, x + 6 + lean, y + height - 8, 8, 8, COLORS.outline);
  drawRect(context, x + width - 14 + lean, y + height - 8, 8, 8, COLORS.outline);
  drawRect(context, x + 5 + lean, y + 14 + airborneOffset, width - 10, 3, COLORS.outline);
}

export function computeCameraX(player, level, viewportWidth = CANVAS_WIDTH) {
  const maxCameraX = Math.max(0, level.width - viewportWidth);
  const targetX = player.x + player.width / 2 - viewportWidth / 2;

  return clamp(targetX, 0, maxCameraX);
}

export function createRenderer(canvas) {
  const context = canvas.getContext('2d');

  if (context === null) {
    throw new Error('Canvas 2D context is unavailable.');
  }

  setSmoothing(context, false);

  return {
    resize(width, height) {
      canvas.width = width;
      canvas.height = height;
      setSmoothing(context, false);
    },

    draw(level, player, cameraX, elapsed) {
      const viewportWidth = canvas.width || CANVAS_WIDTH;
      const viewportHeight = canvas.height || CANVAS_HEIGHT;

      drawSky(context, viewportWidth, viewportHeight);
      drawClouds(context, cameraX, viewportWidth);
      drawHills(context, cameraX, viewportWidth, viewportHeight);

      context.save();
      context.translate(pixel(-cameraX), 0);

      for (const platform of level.platforms) {
        if (isVisible(platform, cameraX, viewportWidth)) {
          drawPlatform(context, platform);
        }
      }

      for (const coin of level.coins) {
        if (!coin.collected && isVisible({
          x: coin.x - coin.radius,
          y: coin.y - coin.radius,
          width: coin.radius * 2,
          height: coin.radius * 2
        }, cameraX, viewportWidth)) {
          drawCoin(context, coin, elapsed);
        }
      }

      drawFinishFlag(context, level.finish);
      drawPlayer(context, player);

      context.restore();
    }
  };
}
