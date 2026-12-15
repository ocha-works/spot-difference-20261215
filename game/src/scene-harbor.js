// Scene 1 — "Moonlit Harbor": a lighthouse, fishing boats and a dock cat.
// `changed` holds the difference ids painted differently on the right panel.

import {
  disc, drawBird, drawCat, drawLantern, drawStarField, drawWindowGrid,
  ellipse, fillRoundedRect, glowDisc, polygon, seededRandom, strokeLine,
  verticalGradient,
} from './drawing-primitives.js';

export const HARBOR_DIFFERENCES = [
  { id: 'moon', x: 512, y: 66, r: 34, label: 'the moon turns crescent' },
  { id: 'lamp', x: 82, y: 104, r: 30, label: 'the lighthouse lamp changes colour' },
  { id: 'window', x: 279, y: 232, r: 27, label: 'one harbour window goes dark' },
  { id: 'gull', x: 398, y: 106, r: 29, label: 'an extra gull joins the flock' },
  { id: 'sail', x: 342, y: 268, r: 34, label: 'the big sail loses its stripe' },
  { id: 'lantern', x: 452, y: 178, r: 28, label: 'one dock lantern changes colour' },
  { id: 'cat', x: 148, y: 392, r: 32, label: 'the dock cat turns around' },
];

function paintSkyAndMoon(ctx, changed) {
  ctx.fillStyle = verticalGradient(ctx, 0, 300, [
    [0, '#101d42'], [0.55, '#1d3468'], [1, '#3a5a8c'],
  ]);
  ctx.fillRect(0, 0, 600, 450);
  drawStarField(ctx, 4101, 130, 600, 210);
  glowDisc(ctx, 512, 66, 74, 'rgba(250,240,190,0.35)');
  disc(ctx, 512, 66, 30, '#f7ecc4');
  disc(ctx, 500, 56, 6, '#e8d9a8');
  disc(ctx, 522, 78, 4.5, '#e8d9a8');
  disc(ctx, 516, 50, 3.5, '#e8d9a8');
  if (changed.has('moon')) {
    disc(ctx, 528, 56, 27, '#16264e'); // shadow bites the moon into a crescent
  }
  // Far headland silhouettes.
  polygon(ctx, [[0, 268], [90, 226], [190, 252], [300, 232], [430, 258], [600, 238], [600, 300], [0, 300]], '#16294e');
  polygon(ctx, [[0, 286], [140, 258], [320, 278], [470, 262], [600, 282], [600, 310], [0, 310]], '#1b3358');
}

function paintLighthouse(ctx, changed) {
  const lampColor = changed.has('lamp') ? '#57e6d9' : '#ffd166';
  // Rocky point and tower with red bands.
  polygon(ctx, [[28, 330], [62, 286], [104, 286], [138, 330], [138, 356], [28, 356]], '#24344f');
  polygon(ctx, [[64, 292], [100, 292], [95, 128], [69, 128]], '#f2ead8');
  polygon(ctx, [[66.5, 244], [97.5, 244], [96, 206], [68, 206]], '#d94f4f');
  polygon(ctx, [[68, 176], [96, 176], [95, 140], [69, 140]], '#d94f4f');
  fillRoundedRect(ctx, 76, 252, 12, 18, 5, '#31456b'); // door
  fillRoundedRect(ctx, 77, 218, 10, 13, 2, '#ffd98a'); // lit slit window
  // Gallery, lamp room and roof.
  fillRoundedRect(ctx, 58, 120, 48, 8, 3, '#31456b');
  glowDisc(ctx, 82, 104, 52, changed.has('lamp') ? 'rgba(87,230,217,0.40)' : 'rgba(255,209,102,0.45)');
  fillRoundedRect(ctx, 68, 88, 28, 32, 3, '#20304f');
  disc(ctx, 82, 104, 10, lampColor);
  disc(ctx, 82, 104, 4.5, '#fff7dd');
  polygon(ctx, [[62, 90], [102, 90], [82, 66]], '#d94f4f');
  disc(ctx, 82, 63, 3.5, '#ffd166');
  // Light beam sweeping over the water.
  ctx.globalAlpha = 0.13;
  polygon(ctx, [[92, 100], [330, 150], [330, 196], [92, 112]], lampColor);
  ctx.globalAlpha = 1;
}

function paintHarbourHouses(ctx, changed) {
  const houses = [
    { x: 168, y: 196, w: 74, h: 96, wall: '#7a4a56', roof: '#402b3a' },
    { x: 246, y: 176, w: 66, h: 116, wall: '#5d5a7d', roof: '#332f4a' },
    { x: 316, y: 204, w: 70, h: 88, wall: '#8a6248', roof: '#4a3428' },
    { x: 390, y: 188, w: 62, h: 104, wall: '#4f6b6e', roof: '#2c4245' },
  ];
  for (const house of houses) {
    fillRoundedRect(ctx, house.x, house.y, house.w, house.h, 3, house.wall);
    polygon(ctx, [
      [house.x - 6, house.y + 4], [house.x + house.w + 6, house.y + 4],
      [house.x + house.w / 2, house.y - 30],
    ], house.roof);
    fillRoundedRect(ctx, house.x + house.w - 20, house.y - 26, 10, 22, 2, '#3a3040'); // chimney
    ellipse(ctx, house.x + house.w - 14, house.y - 34, 7, 5, 'rgba(220,228,245,0.5)');
    ellipse(ctx, house.x + house.w - 8, house.y - 46, 9, 6, 'rgba(220,228,245,0.35)');
  }
  // Windows; the middle house loses one lit window on the right panel.
  drawWindowGrid(ctx, 178, 212, 54, 62, ['101', '010', '101'], '#ffd98a', '#26334f');
  const middle = changed.has('window')
    ? ['110', '001', '100']
    : ['110', '011', '100'];
  drawWindowGrid(ctx, 256, 192, 46, 80, middle, '#ffd98a', '#26334f');
  drawWindowGrid(ctx, 326, 218, 50, 56, ['010', '101', '010'], '#ffd98a', '#26334f');
  drawWindowGrid(ctx, 399, 204, 44, 68, ['101', '100', '011'], '#ffd98a', '#26334f');
  // Shop awnings along the quay.
  for (const [x, color] of [[172, '#d94f4f'], [252, '#3f9d8f'], [322, '#e9a13b'], [394, '#7d6bc4']]) {
    polygon(ctx, [[x, 292], [x + 58, 292], [x + 50, 306], [x + 8, 306]], color);
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.fillRect(x + 6 + i * 11, 293, 5, 12);
    }
  }
}

function paintGulls(ctx, changed) {
  drawBird(ctx, 352, 84, 17, '#dfe9f7');
  drawBird(ctx, 398, 64, 13, '#c9d8ee');
  drawBird(ctx, 442, 104, 15, '#dfe9f7');
  if (changed.has('gull')) drawBird(ctx, 398, 118, 14, '#f2f6fd');
}

function paintWaterAndBoats(ctx, changed) {
  ctx.fillStyle = verticalGradient(ctx, 300, 450, [
    [0, '#1c3d63'], [0.5, '#173354'], [1, '#10253f'],
  ]);
  ctx.fillRect(0, 300, 600, 150);
  // Moon glitter and window reflections.
  const random = seededRandom(777);
  for (let i = 0; i < 90; i++) {
    const x = 440 + random() * 150;
    const y = 308 + random() * 128;
    ctx.globalAlpha = 0.12 + random() * 0.4;
    ctx.fillStyle = '#f7ecc4';
    ctx.fillRect(x, y, 6 + random() * 22, 2);
  }
  for (let i = 0; i < 70; i++) {
    const x = random() * 600;
    const y = 306 + random() * 136;
    ctx.globalAlpha = 0.08 + random() * 0.25;
    ctx.fillStyle = random() > 0.5 ? '#ffd98a' : '#9fc3e8';
    ctx.fillRect(x, y, 5 + random() * 18, 2);
  }
  ctx.globalAlpha = 1;

  // Big fishing boat with the striped sail.
  strokeLine(ctx, 318, 196, 318, 318, '#4a3428', 5);
  polygon(ctx, [[324, 204], [324, 306], [386, 306]], '#f2ead8');
  if (!changed.has('sail')) {
    polygon(ctx, [[324, 238], [324, 262], [356, 262], [342, 238]], '#d94f4f');
    polygon(ctx, [[324, 278], [324, 296], [374, 296], [362, 278]], '#3f9d8f');
  }
  polygon(ctx, [[312, 214], [312, 306], [268, 306]], '#e6dcc4');
  polygon(ctx, [[318, 196], [348, 204], [318, 214]], '#e9a13b'); // pennant
  polygon(ctx, [[252, 308], [402, 308], [382, 338], [274, 338]], '#8a4b3a');
  ctx.fillStyle = '#6e3a2d';
  ctx.fillRect(252, 308, 150, 7);
  disc(ctx, 292, 323, 6, '#ffd98a');
  disc(ctx, 322, 323, 6, '#ffd98a');
  disc(ctx, 352, 323, 6, '#26334f');
  ellipse(ctx, 327, 346, 78, 7, 'rgba(255,255,255,0.14)');

  // Small rowboat, left.
  polygon(ctx, [[158, 344], [238, 344], [224, 364], [172, 364]], '#3f6d8f');
  ctx.fillStyle = '#335a76';
  ctx.fillRect(158, 344, 80, 6);
  strokeLine(ctx, 196, 344, 178, 322, '#8a6248', 4); // oar
  fillRoundedRect(ctx, 202, 328, 20, 16, 3, '#c98d4b'); // crate aboard
  ellipse(ctx, 198, 370, 46, 5, 'rgba(255,255,255,0.12)');

  // Buoy bobbing at the right edge.
  ellipse(ctx, 540, 384, 26, 6, 'rgba(255,255,255,0.16)');
  polygon(ctx, [[528, 382], [552, 382], [546, 356], [534, 356]], '#d94f4f');
  ctx.fillStyle = '#f2ead8';
  ctx.fillRect(531, 366, 18, 6);
  disc(ctx, 540, 350, 5, '#ffd166');
  glowDisc(ctx, 540, 350, 20, 'rgba(255,209,102,0.4)');
}

function paintDockAndLanterns(ctx, changed) {
  // Stone quay and wooden dock planks in the foreground.
  ctx.fillStyle = '#2c3a52';
  ctx.fillRect(0, 404, 600, 46);
  ctx.fillStyle = '#6e4f36';
  ctx.fillRect(0, 398, 330, 12);
  for (let x = 6; x < 330; x += 26) {
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fillRect(x, 398, 2, 12);
  }
  for (const x of [30, 120, 210, 300]) fillRoundedRect(ctx, x, 404, 12, 34, 3, '#4a3428');
  // Crates, barrels and coiled rope.
  fillRoundedRect(ctx, 226, 366, 34, 32, 3, '#a9763f');
  strokeLine(ctx, 226, 366, 260, 398, '#7d5627', 3);
  strokeLine(ctx, 260, 366, 226, 398, '#7d5627', 3);
  fillRoundedRect(ctx, 238, 340, 28, 26, 3, '#c98d4b');
  ellipse(ctx, 286, 382, 15, 17, '#7d5627');
  ctx.strokeStyle = '#5b4030';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(286, 382, 15, 17, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#d9c49a';
  ctx.lineWidth = 3.4;
  for (const r of [13, 9, 5]) {
    ctx.beginPath(); ctx.ellipse(96, 392, r, r * 0.45, 0, 0, Math.PI * 2); ctx.stroke();
  }
  // Lantern string from the houses to a dock post.
  strokeLine(ctx, 452, 120, 452, 398, '#31456b', 5);
  ctx.strokeStyle = 'rgba(230,238,250,0.55)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(386, 150);
  ctx.quadraticCurveTo(452, 196, 540, 152);
  ctx.stroke();
  drawLantern(ctx, 404, 168, 24, 30, '#ff9d5c', '#c96a35');
  drawLantern(ctx, 452, 182, 26, 33, changed.has('lantern') ? '#7dd7f0' : '#ff7d9c', '#b84a68');
  drawLantern(ctx, 500, 168, 24, 30, '#ffd166', '#c99635');
  drawLantern(ctx, 452, 250, 22, 28, '#ff9d5c', '#c96a35');
  // The dock cat, sitting by the rope coil.
  drawCat(ctx, 148, 386, 1.08, '#55617c', changed.has('cat') ? -1 : 1);
  ellipse(ctx, 148, 402, 30, 4, 'rgba(0,0,0,0.3)');
}

export function paintHarborScene(ctx, changed) {
  paintSkyAndMoon(ctx, changed);
  paintHarbourHouses(ctx, changed);
  paintLighthouse(ctx, changed);
  paintGulls(ctx, changed);
  paintWaterAndBoats(ctx, changed);
  paintDockAndLanterns(ctx, changed);
}
