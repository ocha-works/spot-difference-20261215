// Scene 3 — "Lantern Market": dusk stalls, fruit crates, jars and bunting.
// `changed` holds the difference ids painted differently on the right panel.

import {
  disc, drawCat, drawLantern, drawStarField, ellipse, fillRoundedRect,
  glowDisc, polygon, seededRandom, strokeLine, verticalGradient,
} from './drawing-primitives.js';

export const MARKET_DIFFERENCES = [
  { id: 'awning', x: 118, y: 150, r: 34, label: 'the left awning changes colour' },
  { id: 'sign', x: 470, y: 132, r: 30, label: 'the hanging sign arrow flips' },
  { id: 'fruit', x: 150, y: 322, r: 32, label: 'apples become oranges in a crate' },
  { id: 'jar', x: 340, y: 252, r: 28, label: 'a spice jar lid changes colour' },
  { id: 'balloon', x: 540, y: 176, r: 30, label: 'an extra balloon appears' },
  { id: 'fish', x: 300, y: 188, r: 30, label: 'the fish sign loses its eye' },
  { id: 'umbrella', x: 428, y: 302, r: 34, label: 'the parasol changes colour' },
  { id: 'drum', x: 236, y: 392, r: 30, label: 'the drum pattern changes' },
  { id: 'bunting', x: 300, y: 66, r: 30, label: 'one bunting flag changes colour' },
];

function paintDuskSky(ctx, changed) {
  ctx.fillStyle = verticalGradient(ctx, 0, 450, [
    [0, '#2c2350'], [0.45, '#6b3a63'], [0.75, '#c65d4e'], [1, '#e88a52'],
  ]);
  ctx.fillRect(0, 0, 600, 450);
  drawStarField(ctx, 606, 70, 600, 130);
  glowDisc(ctx, 300, 300, 260, 'rgba(255,170,90,0.30)');
  disc(ctx, 300, 318, 52, '#ffb26b'); // setting sun behind the stalls
  // Rooftop silhouettes.
  polygon(ctx, [[0, 210], [70, 160], [140, 196], [210, 150], [290, 190], [370, 146], [450, 188], [530, 156], [600, 196], [600, 450], [0, 450]], '#3a2b4d');
  for (const [x, y] of [[96, 196], [252, 188], [408, 184], [548, 196], [160, 216], [480, 216]]) {
    fillRoundedRect(ctx, x, y, 13, 17, 2, '#ffd98a');
  }
  // Two strings of bunting across the top.
  const flagColors = ['#ff7d9c', '#ffd166', '#7dd7f0', '#9be15d', '#b79ced'];
  for (const [yBase, sag] of [[34, 44], [86, 36]]) {
    ctx.strokeStyle = 'rgba(255,240,220,0.6)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-6, yBase);
    ctx.quadraticCurveTo(300, yBase + sag * 2, 606, yBase);
    ctx.stroke();
    for (let i = 0; i < 13; i++) {
      const t = (i + 0.5) / 13;
      const x = -6 + t * 612;
      const y = yBase + sag * 2 * 2 * t * (1 - t);
      let color = flagColors[i % flagColors.length];
      if (changed.has('bunting') && yBase === 34 && i === 6) color = '#ffffff';
      polygon(ctx, [[x - 11, y], [x + 11, y], [x, y + 24]], color);
    }
  }
}

function paintStall(ctx, x, awningColor, stripeColor) {
  // Counter, posts and a scalloped awning.
  fillRoundedRect(ctx, x, 300, 190, 96, 4, '#6e4f36');
  ctx.fillStyle = '#5b4030';
  for (let i = 0; i < 6; i++) ctx.fillRect(x + 8 + i * 31, 306, 3, 84);
  fillRoundedRect(ctx, x - 8, 290, 206, 14, 4, '#8a6248');
  for (const px of [x + 6, x + 176]) fillRoundedRect(ctx, px, 150, 9, 146, 3, '#4a3428');
  polygon(ctx, [[x - 16, 158], [x + 206, 158], [x + 182, 108], [x + 8, 108]], awningColor);
  for (let i = 0; i < 7; i++) {
    const sx = x - 6 + i * 30;
    polygon(ctx, [[sx, 156], [sx + 15, 156], [sx + 22, 110], [sx + 12, 110]], stripeColor);
  }
  for (let i = 0; i < 8; i++) {
    disc(ctx, x - 4 + i * 28, 160, 13, i % 2 ? awningColor : stripeColor);
  }
}

function paintFruitCrate(ctx, x, y, fruitColor, leafColor) {
  fillRoundedRect(ctx, x, y, 86, 40, 3, '#a9763f');
  ctx.fillStyle = '#8a5f30';
  ctx.fillRect(x, y + 12, 86, 4);
  ctx.fillRect(x, y + 27, 86, 4);
  const random = seededRandom(Math.round(x + y));
  for (let row = 0; row < 2; row++) {
    for (let i = 0; i < 5; i++) {
      const fx = x + 12 + i * 16 + (row ? 7 : 0);
      const fy = y - 6 - row * 13 + random() * 3;
      disc(ctx, fx, fy, 9.5, fruitColor);
      disc(ctx, fx - 3, fy - 3, 3, 'rgba(255,255,255,0.45)');
      ellipse(ctx, fx + 4, fy - 9, 5, 2.6, leafColor, -0.5);
    }
  }
}

function paintLeftStall(ctx, changed) {
  paintStall(ctx, 26, changed.has('awning') ? '#3f9d8f' : '#d94f4f', '#f7ead2');
  // Fruit crates on the counter; the front crate swaps apples for oranges.
  paintFruitCrate(ctx, 44, 300, '#d94f4f', '#5d9c4e');
  paintFruitCrate(ctx, 140, 300, '#b79ced', '#5d9c4e');
  paintFruitCrate(ctx, 92, 342, changed.has('fruit') ? '#f2994a' : '#e23b3b', '#4e7d3a');
  // Hanging scale.
  strokeLine(ctx, 196, 160, 196, 206, '#d9c49a', 2.4);
  strokeLine(ctx, 168, 206, 224, 206, '#d9c49a', 3);
  strokeLine(ctx, 168, 206, 158, 232, '#d9c49a', 1.8);
  strokeLine(ctx, 168, 206, 178, 232, '#d9c49a', 1.8);
  ellipse(ctx, 168, 234, 17, 5, '#c99635');
  disc(ctx, 162, 226, 7, '#f2994a');
  disc(ctx, 174, 226, 7, '#f2994a');
  strokeLine(ctx, 224, 206, 214, 232, '#d9c49a', 1.8);
  strokeLine(ctx, 224, 206, 234, 232, '#d9c49a', 1.8);
  ellipse(ctx, 224, 234, 17, 5, '#c99635');
  fillRoundedRect(ctx, 216, 220, 16, 12, 2, '#8a8f9c');
  // Lanterns under the awning.
  drawLantern(ctx, 62, 196, 26, 32, '#ffd166', '#c99635');
  drawLantern(ctx, 118, 206, 24, 30, '#ff7d9c', '#b84a68');
}

function paintMiddleStall(ctx, changed) {
  paintStall(ctx, 236, '#7d6bc4', '#f7ead2');
  // Fish sign hanging over the counter, below the awning scallops.
  strokeLine(ctx, 300, 160, 300, 168, '#d9c49a', 2.4);
  ellipse(ctx, 300, 188, 42, 19, '#57b8d9');
  polygon(ctx, [[338, 188], [364, 170], [364, 206]], '#3f9db5');
  polygon(ctx, [[292, 172], [310, 156], [318, 174]], '#3f9db5');
  if (!changed.has('fish')) {
    disc(ctx, 276, 182, 5, '#ffffff');
    disc(ctx, 276, 182, 2.6, '#20304f');
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.7)';
  ctx.lineWidth = 2.4;
  for (const dx of [-6, 8, 22]) {
    ctx.beginPath();
    ctx.arc(300 + dx, 188, 11, -1.1, 1.1);
    ctx.stroke();
  }
  // Spice jars in a row; one lid changes colour.
  const jars = [
    { x: 272, fill: '#e9a13b', lid: '#8a4b3a' },
    { x: 306, fill: '#d94f4f', lid: '#8a4b3a' },
    { x: 340, fill: '#7fb069', lid: changed.has('jar') ? '#57b8d9' : '#8a4b3a' },
    { x: 374, fill: '#b79ced', lid: '#8a4b3a' },
  ];
  for (const jar of jars) {
    fillRoundedRect(ctx, jar.x - 15, 238, 30, 52, 7, 'rgba(240,248,250,0.92)');
    fillRoundedRect(ctx, jar.x - 12, 256, 24, 31, 5, jar.fill);
    fillRoundedRect(ctx, jar.x - 17, 228, 34, 12, 4, jar.lid);
    ellipse(ctx, jar.x, 272, 7, 5, 'rgba(255,255,255,0.5)');
  }
  // Sacks of grain and a basket of bread below.
  for (const [x, color] of [[262, '#c98d4b'], [306, '#b57a3e'], [350, '#c98d4b']]) {
    ellipse(ctx, x, 362, 24, 30, color);
    polygon(ctx, [[x - 10, 338], [x + 10, 338], [x + 5, 326], [x - 5, 326]], color);
    strokeLine(ctx, x - 10, 340, x + 10, 340, '#7d5627', 3.4);
  }
  ellipse(ctx, 404, 372, 30, 15, '#a9763f');
  for (const dx of [-16, 0, 16]) ellipse(ctx, 404 + dx, 356, 13, 8, '#e0aa63', -0.3);
  drawLantern(ctx, 250, 204, 22, 28, '#ff9d5c', '#c96a35');
  drawLantern(ctx, 416, 204, 22, 28, '#7dd7f0', '#4a8db5');
}

function paintRightStallAndExtras(ctx, changed) {
  // Signpost with a direction arrow.
  fillRoundedRect(ctx, 466, 108, 9, 150, 3, '#4a3428');
  const arrow = changed.has('sign') ? -1 : 1;
  ctx.save();
  ctx.translate(470, 132);
  ctx.scale(arrow, 1);
  fillRoundedRect(ctx, -44, -17, 76, 34, 6, '#f7ead2');
  polygon(ctx, [[32, -17], [58, 0], [32, 17]], '#f7ead2');
  ctx.fillStyle = '#d94f4f';
  ctx.fillRect(-34, -4, 44, 8);
  polygon(ctx, [[10, -11], [30, 0], [10, 11]], '#d94f4f');
  ctx.restore();
  fillRoundedRect(ctx, 430, 168, 80, 26, 6, '#3f9d8f');
  ctx.fillStyle = '#f7ead2';
  ctx.fillRect(442, 178, 56, 6);
  // Parasol over a small table with teapot and cups.
  const parasol = changed.has('umbrella') ? '#ff7d9c' : '#3f9d8f';
  strokeLine(ctx, 428, 268, 428, 396, '#4a3428', 5);
  ctx.fillStyle = parasol;
  ctx.beginPath();
  ctx.arc(428, 332, 74, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  for (let i = 0; i < 6; i++) {
    const a = Math.PI + (i + 0.5) * Math.PI / 6;
    strokeLine(ctx, 428, 330, 428 + Math.cos(a) * 72, 332 + Math.sin(a) * 72, 'rgba(255,255,255,0.55)', 3);
    disc(ctx, 428 + Math.cos(a) * 74, 332 + Math.sin(a) * 74, 5, '#f7ead2');
  }
  disc(ctx, 428, 254, 6, '#ffd166');
  ellipse(ctx, 428, 398, 52, 9, '#8a6248');
  fillRoundedRect(ctx, 422, 398, 12, 30, 3, '#6e4f36');
  ellipse(ctx, 414, 386, 17, 12, '#57b8d9');            // teapot
  polygon(ctx, [[430, 382], [444, 374], [432, 392]], '#57b8d9');
  disc(ctx, 414, 372, 5, '#3f9db5');
  fillRoundedRect(ctx, 446, 384, 16, 11, 3, '#f7ead2'); // cup
  // Balloons tied to the signpost.
  function balloon(x, y, color) {
    ellipse(ctx, x, y, 21, 26, color);
    ellipse(ctx, x - 7, y - 9, 6, 10, 'rgba(255,255,255,0.5)', -0.4);
    polygon(ctx, [[x - 4, y + 26], [x + 4, y + 26], [x, y + 33]], color);
    ctx.strokeStyle = 'rgba(255,240,220,0.7)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x, y + 33);
    ctx.quadraticCurveTo(x - 8, y + 62, 474, 258);
    ctx.stroke();
  }
  balloon(516, 196, '#ff7d9c');
  balloon(556, 226, '#ffd166');
  if (changed.has('balloon')) balloon(540, 164, '#7dd7f0');
  // Drum on the ground; its painted band changes.
  ellipse(ctx, 236, 424, 40, 8, 'rgba(0,0,0,0.25)');
  fillRoundedRect(ctx, 204, 372, 64, 50, 8, '#c95d4a');
  ellipse(ctx, 236, 374, 32, 9, '#f7ead2');
  ctx.strokeStyle = '#8a4b3a';
  ctx.lineWidth = 3;
  for (let i = 0; i < 6; i++) {
    const x = 210 + i * 11;
    strokeLine(ctx, x, 382, x + 6, 414, '#8a4b3a', 2.6);
  }
  if (changed.has('drum')) {
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(204, 392, 64, 9);
    for (let i = 0; i < 5; i++) disc(ctx, 216 + i * 11, 396.5, 3, '#d94f4f');
  } else {
    ctx.fillStyle = '#3f9d8f';
    ctx.fillRect(204, 392, 64, 9);
  }
  strokeLine(ctx, 196, 360, 224, 380, '#8a6248', 4); // drumsticks
  strokeLine(ctx, 276, 358, 250, 380, '#8a6248', 4);
  disc(ctx, 194, 358, 5, '#f7ead2');
  disc(ctx, 278, 356, 5, '#f7ead2');
  // Market cat asleep on a cushion.
  ellipse(ctx, 96, 424, 44, 11, '#7d6bc4');
  drawCat(ctx, 96, 408, 0.95, '#e8e2d4', 1);
  // String lights sagging between stalls.
  ctx.strokeStyle = 'rgba(255,240,220,0.5)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(216, 120);
  ctx.quadraticCurveTo(330, 168, 452, 116);
  ctx.stroke();
  for (let i = 0; i < 9; i++) {
    const t = (i + 0.5) / 9;
    const x = 216 + t * 236;
    const y = 120 + Math.sin(t * Math.PI) * 34 - t * 4;
    glowDisc(ctx, x, y + 8, 17, 'rgba(255,214,120,0.5)');
    disc(ctx, x, y + 8, 4.6, i % 2 ? '#ffd98a' : '#ff9dbe');
  }
  // Cobblestone ground.
  ctx.fillStyle = '#4a3550';
  ctx.fillRect(0, 428, 600, 22);
  const random = seededRandom(31);
  for (let i = 0; i < 40; i++) {
    ellipse(ctx, random() * 600, 432 + random() * 15, 12 + random() * 14, 4, 'rgba(255,255,255,0.08)');
  }
}

export function paintMarketScene(ctx, changed) {
  paintDuskSky(ctx, changed);
  paintLeftStall(ctx, changed);
  paintMiddleStall(ctx, changed);
  paintRightStallAndExtras(ctx, changed);
}
