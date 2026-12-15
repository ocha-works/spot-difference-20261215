// Small deterministic canvas helpers shared by every painted scene.
// Both panels call the same painters with the same seeds, so the two
// pictures match pixel for pixel except where a difference branches.

export function seededRandom(seed) {
  let state = seed >>> 0;
  return function nextRandom() {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function roundedRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

export function fillRoundedRect(ctx, x, y, w, h, r, color) {
  ctx.fillStyle = color;
  roundedRect(ctx, x, y, w, h, r);
  ctx.fill();
}

export function disc(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

export function ellipse(ctx, x, y, rx, ry, color, rotation = 0) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rotation, 0, Math.PI * 2);
  ctx.fill();
}

export function polygon(ctx, points, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fill();
}

export function strokeLine(ctx, x1, y1, x2, y2, color, width = 2) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

export function verticalGradient(ctx, y0, y1, stops) {
  const gradient = ctx.createLinearGradient(0, y0, 0, y1);
  for (const [offset, color] of stops) gradient.addColorStop(offset, color);
  return gradient;
}

export function glowDisc(ctx, x, y, r, color) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, r);
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

export function drawStarField(ctx, seed, count, width, height, color = '#ffffff') {
  const random = seededRandom(seed);
  for (let i = 0; i < count; i++) {
    const x = random() * width;
    const y = random() * height;
    const r = 0.7 + random() * 1.7;
    ctx.globalAlpha = 0.35 + random() * 0.65;
    disc(ctx, x, y, r, color);
    if (random() > 0.93) {
      strokeLine(ctx, x - 5, y, x + 5, y, color, 1);
      strokeLine(ctx, x, y - 5, x, y + 5, color, 1);
    }
  }
  ctx.globalAlpha = 1;
}

export function drawSparkle(ctx, x, y, size, color) {
  polygon(ctx, [
    [x, y - size], [x + size * 0.22, y - size * 0.22], [x + size, y],
    [x + size * 0.22, y + size * 0.22], [x, y + size],
    [x - size * 0.22, y + size * 0.22], [x - size, y],
    [x - size * 0.22, y - size * 0.22],
  ], color);
}

export function drawLeaf(ctx, x, y, length, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(length * 0.45, -length * 0.34, length, 0);
  ctx.quadraticCurveTo(length * 0.45, length * 0.34, 0, 0);
  ctx.fill();
  strokeLine(ctx, 2, 0, length - 3, 0, 'rgba(0,0,0,0.18)', 1.2);
  ctx.restore();
}

export function drawLantern(ctx, x, y, w, h, bodyColor, ribColor) {
  glowDisc(ctx, x, y, w * 1.5, 'rgba(255,190,90,0.30)');
  ellipse(ctx, x, y, w / 2, h / 2, bodyColor);
  ctx.strokeStyle = ribColor;
  ctx.lineWidth = 1.4;
  for (const t of [-0.62, -0.32, 0, 0.32, 0.62]) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.abs(t) * w * 0.48 + 2, h / 2 - 1, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  fillRoundedRect(ctx, x - w * 0.2, y - h / 2 - 4, w * 0.4, 7, 2, '#5b3a24');
  fillRoundedRect(ctx, x - w * 0.2, y + h / 2 - 3, w * 0.4, 7, 2, '#5b3a24');
  strokeLine(ctx, x, y + h / 2 + 4, x, y + h / 2 + 15, '#d94f4f', 2.4);
}

export function drawCat(ctx, x, y, scale, furColor, facing = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * facing, scale);
  ellipse(ctx, 0, 0, 20, 13, furColor);                 // body
  disc(ctx, 17, -11, 10.5, furColor);                    // head
  polygon(ctx, [[10, -18], [13, -29], [18, -19]], furColor); // ears
  polygon(ctx, [[19, -19], [25, -28], [26, -17]], furColor);
  ctx.strokeStyle = furColor;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();                                       // tail curling up
  ctx.moveTo(-18, 2);
  ctx.quadraticCurveTo(-30, -4, -27, -20);
  ctx.stroke();
  disc(ctx, 20.5, -12, 1.7, '#20242e');                  // eye
  strokeLine(ctx, 26, -7, 33, -9, 'rgba(255,255,255,0.75)', 1);
  strokeLine(ctx, 26, -5, 33, -4, 'rgba(255,255,255,0.75)', 1);
  ellipse(ctx, 9, 11, 8, 3.6, furColor);                 // paws
  ellipse(ctx, -9, 11, 8, 3.6, furColor);
  ctx.restore();
}

export function drawBird(ctx, x, y, size, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1.6, size * 0.14);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(x - size * 0.5, y, size * 0.52, Math.PI * 1.12, Math.PI * 1.92);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + size * 0.5, y, size * 0.52, Math.PI * 1.08, Math.PI * 1.88);
  ctx.stroke();
}

export function drawWindowGrid(ctx, x, y, w, h, litPattern, litColor, darkColor) {
  const cols = litPattern[0].length;
  const rows = litPattern.length;
  const cellW = w / cols;
  const cellH = h / rows;
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const lit = litPattern[row][col] === '1';
      fillRoundedRect(
        ctx, x + col * cellW + 2.5, y + row * cellH + 2.5,
        cellW - 5, cellH - 5, 2, lit ? litColor : darkColor,
      );
      if (lit) {
        ctx.fillStyle = 'rgba(255,255,255,0.35)';
        ctx.fillRect(x + col * cellW + 4, y + row * cellH + 4, cellW - 9, 3);
      }
    }
  }
}

export function drawPineTree(ctx, x, baseY, height, green, snowColor = null) {
  fillRoundedRect(ctx, x - 4, baseY - height * 0.16, 8, height * 0.16, 2, '#5b4030');
  const tiers = 4;
  for (let i = 0; i < tiers; i++) {
    const tierY = baseY - height * 0.12 - i * height * 0.21;
    const halfWidth = height * (0.30 - i * 0.055);
    const topY = tierY - height * 0.30;
    polygon(ctx, [[x - halfWidth, tierY], [x + halfWidth, tierY], [x, topY]], green);
    if (snowColor) {
      polygon(ctx, [
        [x - halfWidth * 0.72, tierY - height * 0.075],
        [x + halfWidth * 0.72, tierY - height * 0.075],
        [x, topY + height * 0.055],
      ], snowColor);
    }
  }
}
