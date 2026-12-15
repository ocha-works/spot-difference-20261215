// Mouse and keyboard controls. Clicks land on either picture panel or on
// the button row; the keyboard ring can hunt without touching the mouse.

import {
  OVERLAY_BUTTON, STAGE_HEIGHT, STAGE_WIDTH, buttonAtPoint, panelAtPoint,
  pointInRect,
} from './layout.js';
import { SCENE_HEIGHT, SCENE_WIDTH } from './scene-registry.js';

export function attachInput(canvas, game, view) {
  function stagePoint(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * STAGE_WIDTH,
      y: ((event.clientY - rect.top) / rect.height) * STAGE_HEIGHT,
    };
  }

  function pressPrimary() {
    if (game.mode === 'title') game.startGame();
    else if (game.mode === 'paused') game.togglePause();
    else game.advanceFromClear();
  }

  function pressButton(buttonId) {
    game.sound.ensureStarted();
    if (buttonId === 'hint') game.useHint();
    else if (buttonId === 'pause') game.togglePause();
    else if (buttonId === 'restart') game.startGame();
    else if (buttonId === 'sound') {
      game.sound.toggleMuted();
      game.sound.playClick();
    } else if (buttonId === 'primary') pressPrimary();
  }

  canvas.addEventListener('pointermove', (event) => {
    const point = stagePoint(event);
    const button = buttonAtPoint(point.x, point.y);
    view.hoveredButtonId = button ? button.id : null;
    canvas.style.cursor = button || panelAtPoint(point.x, point.y)
      ? 'pointer' : 'default';
  });

  canvas.addEventListener('pointerdown', (event) => {
    const point = stagePoint(event);
    game.sound.ensureStarted();
    const overlayModes = ['title', 'paused', 'scene-clear', 'game-clear', 'time-up'];
    if (overlayModes.includes(game.mode) && pointInRect(point.x, point.y, OVERLAY_BUTTON)) {
      pressPrimary();
      return;
    }
    const button = buttonAtPoint(point.x, point.y);
    if (button) {
      pressButton(button.id);
      return;
    }
    const hit = panelAtPoint(point.x, point.y);
    if (hit && game.mode === 'playing') {
      game.crosshair = {
        panel: hit.panelIndex, x: hit.sceneX, y: hit.sceneY, visible: false,
      };
      game.attemptMark(hit.sceneX, hit.sceneY);
    }
  });

  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    const step = event.shiftKey ? 26 : 11;
    const ring = game.crosshair;
    let handled = true;
    if (key === 'arrowleft' || key === 'a') ring.x -= step;
    else if (key === 'arrowright' || key === 'd') ring.x += step;
    else if (key === 'arrowup' || key === 'w') ring.y -= step;
    else if (key === 'arrowdown' || key === 's') ring.y += step;
    else if (key === 'tab') ring.panel = ring.panel === 0 ? 1 : 0;
    else if (key === 'enter' || key === ' ') {
      game.sound.ensureStarted();
      if (game.mode === 'playing' && ring.visible) {
        game.attemptMark(ring.x, ring.y);
      } else {
        pressPrimary();
      }
    } else if (key === 'h') pressButton('hint');
    else if (key === 'p' || key === 'escape') pressButton('pause');
    else if (key === 'r') pressButton('restart');
    else if (key === 'm') pressButton('sound');
    else handled = false;

    if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown', 'tab'].includes(key)) {
      ring.visible = true;
      ring.x = Math.max(8, Math.min(SCENE_WIDTH - 8, ring.x));
      ring.y = Math.max(8, Math.min(SCENE_HEIGHT - 8, ring.y));
    }
    if (handled) event.preventDefault();
  });
}
