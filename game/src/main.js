// Boot: size the canvas for the display, wire input, run the frame loop.

import { SpotDifferenceGame } from './game-state.js';
import { SoundSynth } from './sound-synth.js';
import { attachInput } from './input.js';
import { renderGame } from './render-game.js';
import { STAGE_HEIGHT, STAGE_WIDTH } from './layout.js';

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');

function fitCanvasToDisplay() {
  const scale = Math.min(
    (window.innerWidth - 20) / STAGE_WIDTH,
    (window.innerHeight - 20) / STAGE_HEIGHT,
  );
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(STAGE_WIDTH * pixelRatio);
  canvas.height = Math.round(STAGE_HEIGHT * pixelRatio);
  canvas.style.width = `${Math.floor(STAGE_WIDTH * scale)}px`;
  canvas.style.height = `${Math.floor(STAGE_HEIGHT * scale)}px`;
  ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
}

const sound = new SoundSynth();
const game = new SpotDifferenceGame(sound);
const view = { hoveredButtonId: null };
attachInput(canvas, game, view);

window.addEventListener('resize', fitCanvasToDisplay);
fitCanvasToDisplay();

let previousTimestamp = performance.now();
function frame(timestamp) {
  const deltaSeconds = Math.min(0.05, (timestamp - previousTimestamp) / 1000);
  previousTimestamp = timestamp;
  game.update(deltaSeconds);
  renderGame(ctx, game, view.hoveredButtonId);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
