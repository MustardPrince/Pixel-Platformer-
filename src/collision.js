function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

export function overlaps(a, b) {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}

export function resolveVerticalPlatformCollision(body, platforms) {
  const currentBottom = body.y + body.height;
  const previousBottom = body.previousY + body.height;
  let landingPlatform = null;

  for (const platform of platforms) {
    const horizontallyOverlapping =
      body.x < platform.x + platform.width &&
      body.x + body.width > platform.x;
    const crossingPlatformTop =
      previousBottom <= platform.y &&
      currentBottom >= platform.y;

    if (body.velocityY > 0 && horizontallyOverlapping && crossingPlatformTop) {
      if (landingPlatform === null || platform.y < landingPlatform.y) {
        landingPlatform = platform;
      }
    }
  }

  if (landingPlatform !== null) {
    return {
      y: landingPlatform.y - body.height,
      velocityY: 0,
      grounded: true,
      landedPlatform: landingPlatform
    };
  }

  return {
    y: body.y,
    velocityY: body.velocityY,
    grounded: false,
    landedPlatform: null
  };
}

export function touchesCircle(rect, circle) {
  const closestX = clamp(circle.x, rect.x, rect.x + rect.width);
  const closestY = clamp(circle.y, rect.y, rect.y + rect.height);
  const dx = circle.x - closestX;
  const dy = circle.y - closestY;

  return dx * dx + dy * dy <= circle.radius * circle.radius;
}
