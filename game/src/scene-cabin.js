// Scene 4 — "Snowy Cabin": the hardest hunt. A lit cabin, a snowman, a deer
// and a decorated pine under falling snow. `changed` marks the right panel.

import {
  disc, drawPineTree, drawStarField, ellipse, fillRoundedRect, glowDisc,
  polygon, seededRandom, strokeLine, verticalGradient,
} from './drawing-primitives.js';

export const CABIN_DIFFERENCES = [
  { id: 'scarf', x: 470, y: 316, r: 30, label: "the snowman's scarf changes colour" },
  { id: 'nose', x: 492, y: 282, r: 26, label: "the snowman's nose points the other way" },
  { id: 'curtain', x: 196, y: 248, r: 28, label: 'one cabin curtain is drawn' },
  { id: 'smoke', x: 332, y: 64, r: 30, label: 'an extra smoke puff rises' },
  { id: 'star', x: 96, y: 128, r: 28, label: 'the pine-top star changes colour' },
  { id: 'antler', x: 530, y: 292, r: 29, label: 'the deer loses an antler branch' },
  { id: 'sled', x: 150, y: 392, r: 32, label: 'the sled changes colour' },
  { id: 'icicles', x: 256, y: 234, r: 27, label: 'an icicle is missing from the eaves' },
  { id: 'mailbox', x: 382, y: 350, r: 29, label: 'the mailbox flag goes up' },
  { id: 'wreath', x: 262, y: 304, r: 28, label: 'the wreath bow changes colour' },
];

function paintNightAndHills(ctx, changed) {
  ctx.fillStyle = verticalGradient(ctx, 0, 450, [
    [0, '#14264a'], [0.5, '#274a73'], [1, '#4a7396'],
  ]);
  ctx.fillRect(0, 0, 600, 450);
  drawStarField(ctx, 909, 110, 600, 200);
  glowDisc(ctx, 64, 58, 66, 'rgba(240,248,255,0.35)');
  disc(ctx, 64, 58, 24, '#f4f8fc');
  disc(ctx, 56, 50, 5, '#dbe7f2');
  disc(ctx, 72, 66, 4, '#dbe7f2');
  // Aurora ribbons.
  ctx.globalAlpha = 0.16;
  for (const [offset, color] of [[0, '#6ee7b7'], [26, '#7dd7f0'], [52, '#b79ced']]) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(120, 30 + offset);
    ctx.quadraticCurveTo(320, -30 + offset, 600, 60 + offset);
    ctx.lineTo(600, 96 + offset);
    ctx.quadraticCurveTo(320, 16 + offset, 120, 66 + offset);
    ctx.closePath();
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Snow hills and a frozen pond.
  polygon(ctx, [[0, 300], [150, 262], [330, 292], [470, 266], [600, 296], [600, 450], [0, 450]], '#dcebf7');
  polygon(ctx, [[0, 348], [200, 322], [420, 344], [600, 330], [600, 450], [0, 450]], '#eef6fd');
  ellipse(ctx, 470, 424, 104, 17, '#b9d9ee');
  ellipse(ctx, 470, 422, 88, 13, '#cfe8f7');
  ctx.strokeStyle = 'rgba(255,255,255,0.8)';
  ctx.lineWidth = 2;
  for (const [x, y, w] of [[428, 420, 34], [486, 428, 44], [452, 414, 22]]) {
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.stroke();
  }
  // Background pines.
  drawPineTree(ctx, 36, 322, 120, '#2c5a4a', 'rgba(240,248,255,0.85)');
  drawPineTree(ctx, 566, 318, 132, '#2c5a4a', 'rgba(240,248,255,0.85)');
  drawPineTree(ctx, 520, 306, 92, '#356854', 'rgba(240,248,255,0.8)');
  drawPineTree(ctx, 404, 300, 84, '#356854', 'rgba(240,248,255,0.8)');
  // Falling snow, identical on both panels.
  const random = seededRandom(1234);
  for (let i = 0; i < 150; i++) {
    ctx.globalAlpha = 0.35 + random() * 0.6;
    disc(ctx, random() * 600, random() * 450, 1 + random() * 2.2, '#ffffff');
  }
  ctx.globalAlpha = 1;
  void changed;
}

function paintDecoratedPine(ctx, changed) {
  drawPineTree(ctx, 96, 392, 268, '#2f6b4f', 'rgba(240,248,255,0.9)');
  // Baubles and a garland spiral.
  const random = seededRandom(64);
  const baubleColors = ['#ff7d9c', '#ffd166', '#7dd7f0', '#ff9d5c'];
  for (let i = 0; i < 22; i++) {
    const t = random();
    const y = 392 - 30 - t * 210;
    const spread = 62 * (1 - t * 0.78);
    const x = 96 + (random() - 0.5) * 2 * spread;
    disc(ctx, x, y, 5, baubleColors[i % baubleColors.length]);
    disc(ctx, x - 1.6, y - 1.6, 1.6, 'rgba(255,255,255,0.8)');
  }
  ctx.strokeStyle = 'rgba(255,214,120,0.85)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  for (let i = 0; i <= 40; i++) {
    const t = i / 40;
    const y = 372 - t * 216;
    const x = 96 + Math.sin(t * Math.PI * 5) * 58 * (1 - t * 0.78);
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  // Star on top.
  const starColor = changed.has('star') ? '#ff7d9c' : '#ffd166';
  glowDisc(ctx, 96, 128, 34, 'rgba(255,209,102,0.45)');
  ctx.fillStyle = starColor;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const angle = -Math.PI / 2 + i * Math.PI / 5;
    const radius = i % 2 ? 8 : 19;
    const x = 96 + Math.cos(angle) * radius;
    const y = 128 + Math.sin(angle) * radius;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  // Presents underneath.
  for (const [x, color, ribbon] of [[58, '#d94f4f', '#ffd166'], [96, '#3f9d8f', '#f7ead2'], [132, '#7d6bc4', '#ffd166']]) {
    fillRoundedRect(ctx, x - 17, 392, 34, 26, 3, color);
    ctx.fillStyle = ribbon;
    ctx.fillRect(x - 3, 392, 6, 26);
    ctx.fillRect(x - 17, 402, 34, 5);
  }
}

function paintCabin(ctx, changed) {
  // Log walls with horizontal seams.
  fillRoundedRect(ctx, 176, 216, 196, 150, 5, '#8a6248');
  ctx.strokeStyle = 'rgba(70,45,28,0.55)';
  ctx.lineWidth = 3;
  for (let y = 234; y < 366; y += 18) {
    ctx.beginPath(); ctx.moveTo(178, y); ctx.lineTo(370, y); ctx.stroke();
  }
  for (const x of [182, 360]) {
    for (let y = 226; y < 360; y += 18) disc(ctx, x, y, 6, '#a9763f');
  }
  // Snowy roof.
  polygon(ctx, [[158, 224], [390, 224], [330, 156], [218, 156]], '#5b4030');
  polygon(ctx, [[158, 224], [390, 224], [374, 204], [174, 204]], '#f4f8fc');
  polygon(ctx, [[196, 176], [352, 176], [330, 156], [218, 156]], '#e6f0fa');
  // Icicles along the eaves; one is missing on the right panel.
  const icicleXs = [196, 226, 256, 286, 316, 346];
  icicleXs.forEach((x, index) => {
    if (changed.has('icicles') && index === 2) return;
    const length = 16 + (index % 3) * 7;
    polygon(ctx, [[x - 4, 222], [x + 4, 222], [x, 222 + length]], 'rgba(205,232,250,0.92)');
  });
  // Chimney and smoke puffs.
  fillRoundedRect(ctx, 316, 118, 30, 52, 3, '#7d5a4a');
  fillRoundedRect(ctx, 312, 110, 38, 12, 3, '#f4f8fc');
  const puffs = changed.has('smoke')
    ? [[332, 96, 13], [322, 74, 17], [338, 48, 21]]
    : [[332, 96, 13], [322, 74, 17]];
  for (const [x, y, r] of puffs) {
    ctx.globalAlpha = 0.75;
    ellipse(ctx, x, y, r, r * 0.72, '#eef4fa');
    ctx.globalAlpha = 1;
  }
  // Warm windows; the left one gains a curtain on the right panel.
  for (const wx of [196, 312]) {
    glowDisc(ctx, wx + 22, 252, 44, 'rgba(255,205,110,0.4)');
    fillRoundedRect(ctx, wx, 230, 44, 46, 4, '#ffd98a');
    strokeLine(ctx, wx + 22, 230, wx + 22, 276, '#5b4030', 4);
    strokeLine(ctx, wx, 253, wx + 44, 253, '#5b4030', 4);
    ctx.strokeStyle = '#5b4030';
    ctx.lineWidth = 5;
    ctx.strokeRect(wx, 230, 44, 46);
    fillRoundedRect(ctx, wx - 4, 276, 52, 8, 3, '#f4f8fc');
  }
  if (changed.has('curtain')) {
    ctx.fillStyle = '#d94f6e';
    ctx.fillRect(198, 232, 19, 42);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    for (let x = 202; x < 216; x += 5) ctx.fillRect(x, 232, 2, 42);
  }
  // Door with a wreath; the bow changes colour.
  fillRoundedRect(ctx, 244, 272, 52, 94, 6, '#6e4f36');
  ctx.strokeStyle = 'rgba(50,32,18,0.6)';
  ctx.lineWidth = 3;
  for (const x of [257, 270, 283]) {
    ctx.beginPath(); ctx.moveTo(x, 276); ctx.lineTo(x, 362); ctx.stroke();
  }
  disc(ctx, 288, 322, 4, '#ffd166');
  ctx.strokeStyle = '#2f6b4f';
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.arc(262, 300, 17, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    disc(ctx, 262 + Math.cos(a) * 17, 300 + Math.sin(a) * 17, 3.4, '#ff7d7d');
  }
  const bow = changed.has('wreath') ? '#57b8d9' : '#d94f4f';
  polygon(ctx, [[262, 318], [246, 308], [248, 326]], bow);
  polygon(ctx, [[262, 318], [278, 308], [276, 326]], bow);
  disc(ctx, 262, 318, 4.5, bow);
  // Porch lantern and stacked firewood.
  strokeLine(ctx, 306, 240, 306, 258, '#4a3428', 3);
  glowDisc(ctx, 306, 272, 30, 'rgba(255,205,110,0.5)');
  fillRoundedRect(ctx, 296, 258, 20, 26, 4, '#ffd98a');
  ctx.strokeStyle = '#4a3428';
  ctx.lineWidth = 3;
  ctx.strokeRect(296, 258, 20, 26);
  for (let row = 0; row < 3; row++) {
    for (let i = 0; i < 4 - (row === 2 ? 1 : 0); i++) {
      const x = 188 + i * 19 + row * 8;
      const y = 352 - row * 17;
      disc(ctx, x, y, 9, '#a9763f');
      disc(ctx, x, y, 5.5, '#c98d4b');
      disc(ctx, x, y, 2.4, '#8a6248');
    }
  }
  // String lights under the eaves.
  for (let i = 0; i < 11; i++) {
    const x = 182 + i * 19;
    const y = 232 + Math.sin(i * 1.3) * 4;
    disc(ctx, x, y, 3.6, ['#ff7d9c', '#ffd166', '#7dd7f0', '#9be15d'][i % 4]);
  }
}

function paintSnowmanAndDeer(ctx, changed) {
  // Snowman.
  ellipse(ctx, 470, 398, 44, 8, 'rgba(120,160,200,0.35)');
  disc(ctx, 470, 366, 36, '#f8fcff');
  disc(ctx, 470, 318, 27, '#f8fcff');
  disc(ctx, 470, 282, 20, '#f8fcff');
  ellipse(ctx, 458, 356, 12, 20, 'rgba(180,210,240,0.5)', 0.4);
  // Stick arms.
  strokeLine(ctx, 446, 316, 408, 292, '#6e4f36', 4.4);
  strokeLine(ctx, 418, 300, 408, 282, '#6e4f36', 3);
  strokeLine(ctx, 494, 316, 532, 296, '#6e4f36', 4.4);
  strokeLine(ctx, 522, 302, 534, 286, '#6e4f36', 3);
  // Face: coal eyes, smile, carrot nose (flips on the right panel).
  disc(ctx, 462, 276, 2.8, '#20304f');
  disc(ctx, 478, 276, 2.8, '#20304f');
  ctx.strokeStyle = '#20304f';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(470, 286, 8, 0.25, Math.PI - 0.25);
  ctx.stroke();
  const noseDir = changed.has('nose') ? -1 : 1;
  polygon(ctx, [
    [470, 280], [470 + noseDir * 26, 286], [470, 290],
  ], '#f2994a');
  disc(ctx, 452, 288, 5, 'rgba(255,150,170,0.55)');
  disc(ctx, 488, 288, 5, 'rgba(255,150,170,0.55)');
  // Scarf and buttons.
  const scarf = changed.has('scarf') ? '#3f9d8f' : '#d94f4f';
  fillRoundedRect(ctx, 446, 300, 48, 13, 6, scarf);
  fillRoundedRect(ctx, 482, 310, 13, 34, 5, scarf);
  ctx.fillStyle = '#f7ead2';
  ctx.fillRect(482, 330, 13, 5);
  for (const y of [330, 350, 370]) disc(ctx, 470, y, 3.6, '#20304f');
  // Top hat.
  fillRoundedRect(ctx, 446, 258, 48, 8, 4, '#2e3444');
  fillRoundedRect(ctx, 454, 226, 32, 34, 4, '#2e3444');
  ctx.fillStyle = '#d94f4f';
  ctx.fillRect(454, 250, 32, 8);
  ellipse(ctx, 470, 226, 16, 4, '#f4f8fc');

  // Deer watching from the right edge.
  const dx = 548;
  const dy = 366;
  ellipse(ctx, dx, dy + 40, 34, 6, 'rgba(120,160,200,0.35)');
  ellipse(ctx, dx, dy, 30, 19, '#b57a4e');                 // body
  ellipse(ctx, dx - 4, dy + 5, 20, 12, '#c98d63');
  for (const [lx, ly] of [[-20, 26], [-9, 28], [14, 28], [24, 25]]) {
    strokeLine(ctx, dx + lx, dy + 12, dx + lx, dy + ly + 14, '#9c683f', 6);
    fillRoundedRect(ctx, dx + lx - 4, dy + ly + 12, 9, 5, 2, '#5b4030');
  }
  strokeLine(ctx, dx - 24, dy - 8, dx - 36, dy - 34, '#b57a4e', 13); // neck
  ellipse(ctx, dx - 40, dy - 40, 15, 10, '#c98d63', -0.35);          // head
  ellipse(ctx, dx - 52, dy - 34, 7, 5.5, '#e0b48c', -0.35);          // muzzle
  disc(ctx, dx - 57, dy - 36, 3, '#40342c');                          // nose
  disc(ctx, dx - 42, dy - 44, 2.8, '#20304f');                        // eye
  ellipse(ctx, dx - 28, dy - 50, 8, 4.5, '#b57a4e', 0.7);             // ear
  // Antlers; one branch is missing on the right panel.
  ctx.strokeStyle = '#8a6248';
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(dx - 34, dy - 48);
  ctx.quadraticCurveTo(dx - 26, dy - 70, dx - 14, dy - 78);
  ctx.stroke();
  strokeLine(ctx, dx - 28, dy - 62, dx - 34, dy - 76, '#8a6248', 3);
  if (!changed.has('antler')) {
    strokeLine(ctx, dx - 20, dy - 72, dx - 18, dy - 88, '#8a6248', 3);
  }
  ctx.beginPath();
  ctx.moveTo(dx - 44, dy - 48);
  ctx.quadraticCurveTo(dx - 48, dy - 66, dx - 40, dy - 78);
  ctx.stroke();
  // White spots and tail.
  for (const [sx, sy] of [[-12, -6], [4, -10], [16, -4], [-2, 2]]) {
    ellipse(ctx, dx + sx, dy + sy, 4.5, 3, 'rgba(255,248,238,0.85)');
  }
  ellipse(ctx, dx + 30, dy - 10, 7, 10, '#f7ead2', 0.5);
}

function paintSledAndMailbox(ctx, changed) {
  // Wooden sled with a gift and a lantern.
  const sledColor = changed.has('sled') ? '#3f9d8f' : '#d94f4f';
  ellipse(ctx, 150, 424, 62, 7, 'rgba(120,160,200,0.35)');
  ctx.strokeStyle = '#8a8f9c';
  ctx.lineWidth = 4.4;
  ctx.beginPath();
  ctx.moveTo(92, 416);
  ctx.lineTo(196, 416);
  ctx.quadraticCurveTo(216, 416, 212, 398);
  ctx.stroke();
  for (const x of [108, 140, 172]) strokeLine(ctx, x, 416, x, 400, '#6e4f36', 5);
  fillRoundedRect(ctx, 94, 388, 112, 13, 5, sledColor);
  ctx.fillStyle = 'rgba(255,255,255,0.4)';
  ctx.fillRect(94, 388, 112, 4);
  fillRoundedRect(ctx, 116, 356, 40, 32, 4, '#7d6bc4');
  ctx.fillStyle = '#ffd166';
  ctx.fillRect(132, 356, 7, 32);
  ctx.fillRect(116, 368, 40, 6);
  glowDisc(ctx, 182, 374, 28, 'rgba(255,205,110,0.5)');
  fillRoundedRect(ctx, 172, 360, 20, 26, 4, '#ffd98a');
  ctx.strokeStyle = '#4a3428';
  ctx.lineWidth = 3;
  ctx.strokeRect(172, 360, 20, 26);
  strokeLine(ctx, 182, 360, 182, 350, '#4a3428', 3);
  // Mailbox; its flag flips up on the right panel.
  fillRoundedRect(ctx, 352, 372, 8, 44, 3, '#6e4f36');
  fillRoundedRect(ctx, 330, 336, 52, 38, 9, '#4a7db5');
  ctx.fillStyle = '#f4f8fc';
  ctx.beginPath();
  ctx.arc(356, 340, 27, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  fillRoundedRect(ctx, 338, 352, 36, 5, 2, '#31456b');
  disc(ctx, 356, 366, 4, '#ffd166');
  const flagUp = changed.has('mailbox');
  fillRoundedRect(ctx, 384, flagUp ? 330 : 356, 6, 26, 2, '#d94f4f');
  fillRoundedRect(ctx, 384, flagUp ? 330 : 374, 16, 11, 2, '#d94f4f');
  // Footprints in the snow.
  const random = seededRandom(17);
  for (let i = 0; i < 12; i++) {
    const x = 240 + i * 22 + random() * 8;
    const y = 404 + Math.sin(i * 1.7) * 9;
    ellipse(ctx, x, y, 7, 3.4, 'rgba(150,185,220,0.55)', 0.4);
  }
}

export function paintCabinScene(ctx, changed) {
  paintNightAndHills(ctx, changed);
  paintDecoratedPine(ctx, changed);
  paintCabin(ctx, changed);
  paintSnowmanAndDeer(ctx, changed);
  paintSledAndMailbox(ctx, changed);
}
