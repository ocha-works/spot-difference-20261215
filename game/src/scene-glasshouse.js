// Scene 2 — "The Glasshouse": sun through arched panes, shelves of plants,
// a fountain and two butterflies. `changed` marks the right panel's edits.

import {
  disc, drawLeaf, drawSparkle, ellipse, fillRoundedRect, glowDisc, polygon,
  seededRandom, strokeLine, verticalGradient,
} from './drawing-primitives.js';

export const GLASSHOUSE_DIFFERENCES = [
  { id: 'sunflower', x: 96, y: 150, r: 32, label: 'the sunflower petals change colour' },
  { id: 'butterfly', x: 452, y: 128, r: 30, label: 'a butterfly changes colour' },
  { id: 'pot', x: 196, y: 330, r: 30, label: 'a plant pot loses its stripe' },
  { id: 'can', x: 500, y: 356, r: 32, label: 'the watering can changes colour' },
  { id: 'mushrooms', x: 322, y: 392, r: 30, label: 'an extra mushroom sprouts' },
  { id: 'bulb', x: 300, y: 84, r: 28, label: 'one hanging bulb goes out' },
  { id: 'cactus', x: 540, y: 216, r: 30, label: 'the cactus grows a flower' },
  { id: 'frog', x: 392, y: 330, r: 30, label: 'a frog appears by the fountain' },
];

function paintGlassAndSun(ctx, changed) {
  ctx.fillStyle = verticalGradient(ctx, 0, 450, [
    [0, '#bfe6ef'], [0.55, '#dff3e2'], [1, '#f4ecd2'],
  ]);
  ctx.fillRect(0, 0, 600, 450);
  glowDisc(ctx, 92, 66, 110, 'rgba(255,236,160,0.65)');
  disc(ctx, 92, 66, 34, '#ffe89a');
  disc(ctx, 92, 66, 27, '#fff3c0');
  // Distant garden blobs seen through the glass.
  const random = seededRandom(2024);
  for (let i = 0; i < 26; i++) {
    const x = random() * 600;
    const y = 210 + random() * 90;
    ctx.globalAlpha = 0.16 + random() * 0.2;
    ellipse(ctx, x, y, 26 + random() * 46, 18 + random() * 30, i % 2 ? '#7fb069' : '#5d9c6e');
  }
  ctx.globalAlpha = 1;
  // Arched panes: vertical mullions, two arcs, diagonal braces.
  ctx.strokeStyle = 'rgba(70,110,105,0.75)';
  ctx.lineWidth = 5;
  for (const x of [8, 108, 208, 300, 392, 492, 592]) {
    ctx.beginPath(); ctx.moveTo(x, 450); ctx.lineTo(x, 118); ctx.stroke();
  }
  for (const inset of [0, 46]) {
    ctx.beginPath();
    ctx.arc(300, 300, 292 - inset, Math.PI * 1.02, Math.PI * 1.98);
    ctx.stroke();
  }
  ctx.lineWidth = 2.4;
  ctx.strokeStyle = 'rgba(70,110,105,0.4)';
  for (const x of [58, 158, 254, 346, 442, 542]) {
    ctx.beginPath(); ctx.moveTo(x, 450); ctx.lineTo(x, 140); ctx.stroke();
  }
  // Sunbeams slanting in.
  ctx.globalAlpha = 0.10;
  polygon(ctx, [[60, 30], [180, 30], [420, 450], [260, 450]], '#fff3c0');
  polygon(ctx, [[230, 10], [310, 10], [560, 450], [460, 450]], '#fff3c0');
  ctx.globalAlpha = 1;
  // Hanging bulbs on cords.
  const bulbs = [
    { x: 158, y: 108, lit: true }, { x: 300, y: 84, lit: !changed.has('bulb') },
    { x: 442, y: 108, lit: true },
  ];
  for (const bulb of bulbs) {
    strokeLine(ctx, bulb.x, 0, bulb.x, bulb.y - 12, '#4c6b64', 2.4);
    if (bulb.lit) glowDisc(ctx, bulb.x, bulb.y, 40, 'rgba(255,214,120,0.55)');
    disc(ctx, bulb.x, bulb.y, 12, bulb.lit ? '#ffd98a' : '#b9c4bd');
    fillRoundedRect(ctx, bulb.x - 5, bulb.y - 17, 10, 8, 2, '#4c6b64');
  }
}

function paintSunflower(ctx, x, y, petalColor) {
  strokeLine(ctx, x, y + 150, x, y + 16, '#4e7d3a', 6);
  drawLeaf(ctx, x, y + 96, 44, -0.5, '#5d9c4e');
  drawLeaf(ctx, x, y + 122, 40, Math.PI + 0.45, '#6cab58');
  for (let i = 0; i < 14; i++) {
    const angle = (i / 14) * Math.PI * 2;
    ellipse(
      ctx, x + Math.cos(angle) * 26, y + Math.sin(angle) * 26,
      17, 8, petalColor, angle,
    );
  }
  disc(ctx, x, y, 21, '#7a4a21');
  const random = seededRandom(55);
  for (let i = 0; i < 34; i++) {
    const a = random() * Math.PI * 2;
    const d = random() * 16;
    disc(ctx, x + Math.cos(a) * d, y + Math.sin(a) * d, 1.8, '#5b3717');
  }
}

function paintPottedPlant(ctx, x, baseY, potColor, leafColor, striped) {
  polygon(ctx, [[x - 24, baseY - 34], [x + 24, baseY - 34], [x + 17, baseY], [x - 17, baseY]], potColor);
  fillRoundedRect(ctx, x - 27, baseY - 42, 54, 11, 3, potColor);
  if (striped) {
    ctx.fillStyle = '#f7ead2';
    ctx.fillRect(x - 21, baseY - 22, 42, 7);
    ctx.fillRect(x - 19, baseY - 11, 38, 5);
  }
  ellipse(ctx, x, baseY - 40, 22, 5, '#4a3428');
  const random = seededRandom(Math.round(x * 7 + baseY));
  for (let i = 0; i < 9; i++) {
    const angle = -Math.PI / 2 + (random() - 0.5) * 1.9;
    drawLeaf(ctx, x, baseY - 42, 34 + random() * 30, angle, i % 2 ? leafColor : '#7fb069');
  }
}

function paintShelvesAndPlants(ctx, changed) {
  // Left shelf with three pots.
  ctx.fillStyle = '#8a6248';
  ctx.fillRect(28, 352, 238, 10);
  ctx.fillRect(28, 262, 238, 9);
  for (const x of [44, 238]) ctx.fillRect(x, 262, 9, 132);
  paintPottedPlant(ctx, 84, 352, '#c96f4a', '#4e7d3a', true);
  paintPottedPlant(ctx, 196, 352, '#b85c48', '#5d9c4e', !changed.has('pot'));
  paintPottedPlant(ctx, 84, 262, '#7d6bc4', '#4e7d3a', false);
  paintPottedPlant(ctx, 150, 262, '#3f9d8f', '#6cab58', true);
  paintPottedPlant(ctx, 222, 262, '#e9a13b', '#4e7d3a', false);
  // Sunflower towering at the left.
  paintSunflower(ctx, 96, 150, changed.has('sunflower') ? '#ff8fab' : '#ffc93c');
  paintSunflower(ctx, 44, 196, '#ffc93c');
  // Right shelf: cactus, herbs, jars.
  ctx.fillStyle = '#8a6248';
  ctx.fillRect(452, 292, 132, 9);
  for (const x of [464, 560]) ctx.fillRect(x, 292, 9, 102);
  // Cactus in a blue pot; a flower blooms on the right panel.
  polygon(ctx, [[516, 262], [564, 262], [556, 292], [524, 292]], '#4a7db5');
  fillRoundedRect(ctx, 512, 254, 56, 11, 3, '#4a7db5');
  fillRoundedRect(ctx, 530, 196, 20, 62, 10, '#4e9c5a');
  fillRoundedRect(ctx, 508, 216, 13, 34, 7, '#4e9c5a');
  fillRoundedRect(ctx, 559, 208, 13, 38, 7, '#57ab66');
  strokeLine(ctx, 540, 200, 540, 252, 'rgba(0,0,0,0.18)', 2);
  for (const [x, y] of [[536, 214], [546, 230], [536, 244], [514, 228], [565, 222]]) {
    disc(ctx, x, y, 1.6, '#e8f5e0');
  }
  if (changed.has('cactus')) {
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      ellipse(ctx, 540 + Math.cos(a) * 9, 192 + Math.sin(a) * 9, 8, 5, '#ff7d9c', a);
    }
    disc(ctx, 540, 192, 5, '#ffd166');
  }
  paintPottedPlant(ctx, 484, 292, '#c96f4a', '#5d9c4e', true);
  // Seed jars on the lower right shelf.
  ctx.fillStyle = '#8a6248';
  ctx.fillRect(452, 394, 132, 9);
  for (const [x, color] of [[478, '#e9a13b'], [512, '#d94f4f'], [546, '#7fb069']]) {
    fillRoundedRect(ctx, x - 13, 360, 26, 34, 5, 'rgba(220,240,245,0.85)');
    fillRoundedRect(ctx, x - 10, 376, 20, 15, 3, color);
    fillRoundedRect(ctx, x - 14, 354, 28, 8, 3, '#8a6248');
  }
}

function paintFountainAndFloor(ctx, changed) {
  // Stone floor tiles.
  ctx.fillStyle = '#d8c9a8';
  ctx.fillRect(0, 394, 600, 56);
  ctx.strokeStyle = 'rgba(140,115,80,0.5)';
  ctx.lineWidth = 2;
  for (let x = 0; x <= 600; x += 60) {
    ctx.beginPath(); ctx.moveTo(x, 394); ctx.lineTo(x - 18, 450); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(0, 422); ctx.lineTo(600, 422); ctx.stroke();
  // Central fountain.
  ellipse(ctx, 352, 402, 86, 16, '#9db8b2');
  ellipse(ctx, 352, 396, 86, 16, '#b7cec8');
  ellipse(ctx, 352, 395, 72, 12, '#8fd0e8');
  fillRoundedRect(ctx, 344, 330, 16, 62, 5, '#9db8b2');
  ellipse(ctx, 352, 332, 34, 9, '#b7cec8');
  ellipse(ctx, 352, 330, 27, 7, '#8fd0e8');
  disc(ctx, 352, 314, 9, '#b7cec8');
  // Falling water arcs.
  ctx.strokeStyle = 'rgba(120,200,235,0.85)';
  ctx.lineWidth = 3;
  for (const dx of [-30, -16, 16, 30]) {
    ctx.beginPath();
    ctx.moveTo(352 + dx * 0.4, 316);
    ctx.quadraticCurveTo(352 + dx, 344, 352 + dx * 1.7, 392);
    ctx.stroke();
  }
  for (const [x, y] of [[322, 388], [352, 384], [382, 388], [338, 394], [368, 394]]) {
    drawSparkle(ctx, x, y, 6, '#ffffff');
  }
  // Lily pads.
  ellipse(ctx, 312, 398, 13, 5, '#5d9c6e');
  ellipse(ctx, 396, 400, 11, 4.5, '#6cab58');
  disc(ctx, 396, 396, 4, '#ff9dbe');
  // Frog on the fountain rim — only on the right panel.
  if (changed.has('frog')) {
    ellipse(ctx, 392, 332, 15, 10, '#6cab58');
    disc(ctx, 383, 323, 5.5, '#6cab58');
    disc(ctx, 398, 323, 5.5, '#6cab58');
    disc(ctx, 383, 322, 2.6, '#ffffff');
    disc(ctx, 398, 322, 2.6, '#ffffff');
    disc(ctx, 383, 322, 1.4, '#20304f');
    disc(ctx, 398, 322, 1.4, '#20304f');
    ellipse(ctx, 392, 337, 9, 5, '#dff3d8');
  }
  // Mushroom cluster by the fountain base.
  const mushrooms = changed.has('mushrooms')
    ? [[306, 404, 13], [326, 410, 10], [344, 402, 8]]
    : [[306, 404, 13], [326, 410, 10]];
  for (const [x, y, r] of mushrooms) {
    fillRoundedRect(ctx, x - 3.5, y - 2, 7, 12, 3, '#f2ead8');
    ctx.fillStyle = '#d94f4f';
    ctx.beginPath();
    ctx.arc(x, y, r, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    disc(ctx, x - r * 0.4, y - r * 0.45, 2.2, '#ffffff');
    disc(ctx, x + r * 0.35, y - r * 0.6, 1.8, '#ffffff');
  }
  // Watering can on the floor.
  const canColor = changed.has('can') ? '#e9a13b' : '#3f9d8f';
  ellipse(ctx, 500, 392, 34, 5, 'rgba(0,0,0,0.15)');
  fillRoundedRect(ctx, 478, 340, 46, 50, 8, canColor);
  polygon(ctx, [[478, 352], [446, 330], [440, 340], [478, 368]], canColor); // spout
  ellipse(ctx, 442, 334, 9, 6, canColor, -0.6);                              // rose head
  ctx.strokeStyle = canColor;
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(501, 338, 17, Math.PI, 0); ctx.stroke();         // handle
  ctx.beginPath(); ctx.arc(528, 364, 12, -Math.PI / 2, Math.PI / 2); ctx.stroke();
  disc(ctx, 501, 362, 9, 'rgba(255,255,255,0.35)');
}

function paintButterflies(ctx, changed) {
  function butterfly(x, y, wingColor, spotColor) {
    ellipse(ctx, x - 13, y - 8, 14, 9, wingColor, -0.6);
    ellipse(ctx, x + 13, y - 8, 14, 9, wingColor, 0.6);
    ellipse(ctx, x - 11, y + 8, 11, 7, wingColor, 0.5);
    ellipse(ctx, x + 11, y + 8, 11, 7, wingColor, -0.5);
    disc(ctx, x - 14, y - 9, 3.4, spotColor);
    disc(ctx, x + 14, y - 9, 3.4, spotColor);
    ellipse(ctx, x, y, 3.6, 13, '#40342c');
    strokeLine(ctx, x, y - 12, x - 8, y - 22, '#40342c', 1.8);
    strokeLine(ctx, x, y - 12, x + 8, y - 22, '#40342c', 1.8);
    disc(ctx, x - 8, y - 22, 2.2, '#40342c');
    disc(ctx, x + 8, y - 22, 2.2, '#40342c');
  }
  butterfly(452, 128, changed.has('butterfly') ? '#7dd7f0' : '#ff9d5c', '#fff3c0');
  butterfly(238, 120, '#b79ced', '#ffffff');
  // Trailing vines from the arch.
  const random = seededRandom(99);
  for (const startX of [120, 392, 520]) {
    let x = startX;
    let y = 40;
    for (let i = 0; i < 8; i++) {
      const nextX = x + (random() - 0.5) * 16;
      const nextY = y + 22;
      strokeLine(ctx, x, y, nextX, nextY, '#5d9c6e', 2.4);
      drawLeaf(ctx, nextX, nextY, 20, random() * Math.PI - 0.4, i % 2 ? '#6cab58' : '#7fb069');
      x = nextX; y = nextY;
    }
  }
}

export function paintGlasshouseScene(ctx, changed) {
  paintGlassAndSun(ctx, changed);
  paintShelvesAndPlants(ctx, changed);
  paintFountainAndFloor(ctx, changed);
  paintButterflies(ctx, changed);
}
