// All drawing of the stage: header HUD, the two picture panels, found
// markers, hint pulses, wrong-click crosses, buttons and overlays.

import { SCENES, totalDifferenceCount } from './scene-registry.js';
import {
  BUTTONS, OVERLAY_BUTTON, PANELS, STAGE_HEIGHT, STAGE_WIDTH,
} from './layout.js';
import {
  disc, fillRoundedRect, roundedRect, strokeLine, verticalGradient,
} from './drawing-primitives.js';

const FONT = '"Avenir Next", "Segoe UI", system-ui, sans-serif';
const EMPTY_SET = new Set();

function drawText(ctx, text, x, y, size, color, align = 'left', weight = 700) {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
}

function formatClock(seconds) {
  const whole = Math.max(0, Math.ceil(seconds));
  const minutes = Math.floor(whole / 60);
  const rest = whole % 60;
  return `${minutes}:${String(rest).padStart(2, '0')}`;
}

function drawHeader(ctx, game) {
  ctx.fillStyle = verticalGradient(ctx, 0, STAGE_HEIGHT, [
    [0, '#1b2440'], [0.55, '#232c4e'], [1, '#2c2a52'],
  ]);
  ctx.fillRect(0, 0, STAGE_WIDTH, STAGE_HEIGHT);
  // Decorative twin lanterns flanking the title.
  for (const x of [44, STAGE_WIDTH - 44]) {
    disc(ctx, x, 40, 17, '#ffb26b');
    disc(ctx, x, 40, 11, '#ffd98a');
    strokeLine(ctx, x, 8, x, 23, '#8a93b8', 3);
  }
  drawText(ctx, 'TWIN LANTERNS', STAGE_WIDTH / 2, 34, 40, '#ffe9bd', 'center', 800);
  drawText(
    ctx, 'spot the difference · click either picture where they disagree',
    STAGE_WIDTH / 2, 68, 19, '#b9c4e8', 'center', 600,
  );

  // HUD pills: scene, remaining counter, timer, score.
  const pills = [
    {
      x: 16, width: 330,
      label: `${game.scene.subtitle.split(' · ')[0]} of ${SCENES.length} — ${game.scene.name}`,
      color: '#e8ecfb',
    },
    {
      x: 362, width: 330,
      label: `FOUND ${game.foundIds.size}/${game.scene.differences.length}   ·   ${game.remainingCount} REMAINING`,
      color: '#9be15d',
    },
    {
      x: 708, width: 200,
      label: `TIME  ${formatClock(game.timeLeft)}`,
      color: game.timeLeft <= 15 && game.mode === 'playing' ? '#ff8a8a' : '#ffd98a',
    },
    {
      x: 924, width: 320,
      label: `SCORE  ${game.score}   ·   MISTAKES ${game.mistakes}`,
      color: '#e8ecfb',
    },
  ];
  for (const pill of pills) {
    fillRoundedRect(ctx, pill.x, 84, pill.width, 26, 13, 'rgba(255,255,255,0.09)');
    drawText(ctx, pill.label, pill.x + pill.width / 2, 98, 17, pill.color, 'center', 800);
  }
  // Timer pressure bar under the header.
  const fraction = Math.max(0, game.timeLeft / game.scene.seconds);
  fillRoundedRect(ctx, 16, 112, STAGE_WIDTH - 32, 3, 2, 'rgba(255,255,255,0.14)');
  if (fraction > 0) {
    fillRoundedRect(
      ctx, 16, 112, (STAGE_WIDTH - 32) * fraction, 3, 2,
      fraction < 0.12 ? '#ff6b6b' : '#ffd166',
    );
  }
}

function drawPanel(ctx, game, panelIndex, now) {
  const panel = PANELS[panelIndex];
  const changedIds = panelIndex === 0
    ? EMPTY_SET
    : new Set(game.scene.differences.map((d) => d.id));
  ctx.save();
  roundedRect(ctx, panel.x, panel.y, panel.width, panel.height, 14);
  ctx.clip();
  ctx.translate(panel.x, panel.y);
  game.scene.paint(ctx, changedIds);
  drawMarkers(ctx, game, now);
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,233,189,0.85)';
  ctx.lineWidth = 3;
  roundedRect(ctx, panel.x, panel.y, panel.width, panel.height, 14);
  ctx.stroke();
  // Panel caption chip.
  const caption = panelIndex === 0 ? 'PICTURE A' : 'PICTURE B';
  fillRoundedRect(ctx, panel.x + 12, panel.y + 12, 118, 30, 15, 'rgba(18,24,46,0.78)');
  drawText(ctx, caption, panel.x + 71, panel.y + 28, 16, '#ffe9bd', 'center', 800);
}

function drawMarkers(ctx, game, now) {
  // Found differences: a satisfying double ring plus a check badge,
  // mirrored on both panels.
  for (const difference of game.scene.differences) {
    if (!game.foundIds.has(difference.id)) continue;
    const burst = game.findBursts.find((b) => b.difference.id === difference.id);
    let scale = 1;
    if (burst) {
      const age = now - burst.startedAt;
      if (age < 0.45) scale = 1 + Math.sin((age / 0.45) * Math.PI) * 0.35;
    }
    const radius = difference.r * scale;
    ctx.strokeStyle = 'rgba(255,255,255,0.95)';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(difference.x, difference.y, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#37d67a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(difference.x, difference.y, radius, 0, Math.PI * 2);
    ctx.stroke();
    const badgeX = difference.x + radius * 0.72;
    const badgeY = difference.y - radius * 0.72;
    disc(ctx, badgeX, badgeY, 11, '#37d67a');
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(badgeX - 5, badgeY);
    ctx.lineTo(badgeX - 1.5, badgeY + 4);
    ctx.lineTo(badgeX + 5.5, badgeY - 4.5);
    ctx.stroke();
  }
  // Hint pulse around one unfound difference.
  if (game.hintDifference && now < game.hintUntil && game.mode === 'playing') {
    const d = game.hintDifference;
    const pulse = 1 + Math.sin(now * 9) * 0.16;
    ctx.strokeStyle = 'rgba(255,209,102,0.95)';
    ctx.lineWidth = 5;
    ctx.setLineDash([10, 7]);
    ctx.beginPath();
    ctx.arc(d.x, d.y, d.r * 1.35 * pulse, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  // Wrong clicks: a fading red cross.
  game.wrongMarks = game.wrongMarks.filter((mark) => now - mark.startedAt < 0.9);
  for (const mark of game.wrongMarks) {
    const age = now - mark.startedAt;
    ctx.globalAlpha = 1 - age / 0.9;
    const size = 15 + age * 10;
    strokeLine(ctx, mark.x - size, mark.y - size, mark.x + size, mark.y + size, '#ff5252', 6);
    strokeLine(ctx, mark.x + size, mark.y - size, mark.x - size, mark.y + size, '#ff5252', 6);
    ctx.globalAlpha = 1;
  }
}

function drawCrosshair(ctx, game) {
  if (!game.crosshair.visible || game.mode !== 'playing') return;
  const panel = PANELS[game.crosshair.panel];
  const x = panel.x + game.crosshair.x;
  const y = panel.y + game.crosshair.y;
  ctx.strokeStyle = '#ffe9bd';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x, y, 20, 0, Math.PI * 2);
  ctx.stroke();
  strokeLine(ctx, x - 30, y, x - 12, y, '#ffe9bd', 3);
  strokeLine(ctx, x + 12, y, x + 30, y, '#ffe9bd', 3);
  strokeLine(ctx, x, y - 30, x, y - 12, '#ffe9bd', 3);
  strokeLine(ctx, x, y + 12, x, y + 30, '#ffe9bd', 3);
  disc(ctx, x, y, 3, '#ffe9bd');
}

function primaryButtonLabel(game) {
  if (game.mode === 'title') return '▶  Start the hunt';
  if (game.mode === 'scene-clear') return '▶  Next scene';
  if (game.mode === 'game-clear' || game.mode === 'time-up') return '↻  Play again';
  if (game.mode === 'paused') return '▶  Resume';
  return `${game.remainingCount} differences remaining`;
}

function drawButtons(ctx, game, hoveredButtonId) {
  // Message toast above the button row.
  const now = performance.now() / 1000;
  if (game.message && now < game.messageUntil) {
    ctx.font = `700 20px ${FONT}`;
    const width = Math.min(900, ctx.measureText(game.message).width + 48);
    fillRoundedRect(
      ctx, (STAGE_WIDTH - width) / 2, 584, width, 40, 20, 'rgba(18,24,46,0.88)',
    );
    drawText(ctx, game.message, STAGE_WIDTH / 2, 605, 20, '#ffe9bd', 'center', 700);
  } else {
    drawText(
      ctx,
      'Mouse: click a difference   ·   Keys: arrows move the ring, Enter marks, H hint, P pause, R restart, M sound',
      STAGE_WIDTH / 2, 605, 17, '#93a2cf', 'center', 600,
    );
  }
  for (const button of BUTTONS) {
    let label = button.label;
    let enabled = true;
    if (button.id === 'hint') {
      if (game.hintCooldown > 0) {
        label = `Hint in ${Math.ceil(game.hintCooldown)}s`;
        enabled = false;
      } else {
        label = 'Hint −100  (H)';
      }
    }
    if (button.id === 'pause') label = game.mode === 'paused' ? 'Resume  (P)' : 'Pause  (P)';
    if (button.id === 'sound') label = game.sound.muted ? 'Sound off  (M)' : 'Sound on  (M)';
    if (button.id === 'primary') label = primaryButtonLabel(game);
    const isPrimary = button.id === 'primary';
    const hovered = hoveredButtonId === button.id;
    fillRoundedRect(
      ctx, button.x, button.y, button.width, button.height, 14,
      isPrimary ? (hovered ? '#ffb26b' : '#f2994a')
        : hovered ? 'rgba(255,255,255,0.20)' : 'rgba(255,255,255,0.10)',
    );
    if (button.id === 'hint' && game.hintCooldown > 0) {
      const fraction = 1 - game.hintCooldown / 20;
      fillRoundedRect(
        ctx, button.x, button.y + button.height - 8,
        button.width * fraction, 8, 4, '#ffd166',
      );
    }
    drawText(
      ctx, label, button.x + button.width / 2, button.y + button.height / 2 + 1,
      isPrimary ? 23 : 20,
      isPrimary ? '#2c1c10' : enabled ? '#e8ecfb' : '#8a93b8',
      'center', 800,
    );
  }
}

function drawOverlayCard(ctx, title, lines, buttonLabel) {
  ctx.fillStyle = 'rgba(12,17,36,0.55)';
  ctx.fillRect(0, 110, STAGE_WIDTH, 472);
  fillRoundedRect(ctx, 330, 196, 600, 340, 24, 'rgba(24,31,58,0.96)');
  ctx.strokeStyle = 'rgba(255,233,189,0.8)';
  ctx.lineWidth = 3;
  roundedRect(ctx, 330, 196, 600, 340, 24);
  ctx.stroke();
  drawText(ctx, title, STAGE_WIDTH / 2, 248, 42, '#ffe9bd', 'center', 800);
  lines.forEach((line, index) => {
    drawText(ctx, line, STAGE_WIDTH / 2, 300 + index * 34, 21, '#d7def5', 'center', 600);
  });
  fillRoundedRect(
    ctx, OVERLAY_BUTTON.x, OVERLAY_BUTTON.y,
    OVERLAY_BUTTON.width, OVERLAY_BUTTON.height, 16, '#f2994a',
  );
  drawText(
    ctx, buttonLabel, STAGE_WIDTH / 2,
    OVERLAY_BUTTON.y + OVERLAY_BUTTON.height / 2 + 1, 25, '#2c1c10', 'center', 800,
  );
}

function drawOverlay(ctx, game) {
  if (game.mode === 'title') {
    drawOverlayCard(ctx, 'How to play', [
      `Four scenes, ${totalDifferenceCount()} hidden differences in all.`,
      'Click a spot where Picture A and Picture B disagree —',
      'either panel works. Wrong clicks cost points and time.',
      'Hints pulse a ring but cost 100 points. Beat the clock!',
    ], '▶  Start the hunt');
  } else if (game.mode === 'scene-clear') {
    drawOverlayCard(ctx, `${game.scene.name} cleared!`, [
      `Every difference found. Time bonus +${game.lastTimeBonus}.`,
      `Score ${game.score} · mistakes ${game.mistakes} · hints ${game.hintsUsed}`,
      `Next: ${SCENES[game.sceneIndex + 1].name} — `
        + `${SCENES[game.sceneIndex + 1].differences.length} differences.`,
    ], '▶  Next scene');
  } else if (game.mode === 'game-clear') {
    drawOverlayCard(ctx, 'All scenes cleared!', [
      game.rankTitle(),
      `Final score ${game.score} · accuracy ${game.accuracyPercent()}%`,
      `Mistakes ${game.mistakes} · hints ${game.hintsUsed} · best streak ${game.bestStreak}`,
      `${totalDifferenceCount()} differences found across four scenes.`,
    ], '↻  Play again');
  } else if (game.mode === 'time-up') {
    drawOverlayCard(ctx, 'Time up!', [
      `${game.remainingCount} differences stayed hidden in ${game.scene.name}.`,
      `Score ${game.score} · found ${game.totalFound} in all`,
      'The pictures keep their secrets… this time.',
    ], '↻  Try again');
  } else if (game.mode === 'paused') {
    drawOverlayCard(ctx, 'Paused', [
      'The lanterns wait. No peeking while paused!',
      `Score ${game.score} · ${game.remainingCount} remaining in ${game.scene.name}`,
    ], '▶  Resume');
  }
}

export function renderGame(ctx, game, hoveredButtonId) {
  const now = performance.now() / 1000;
  drawHeader(ctx, game);
  drawPanel(ctx, game, 0, now);
  drawPanel(ctx, game, 1, now);
  drawCrosshair(ctx, game);
  drawButtons(ctx, game, hoveredButtonId);
  drawOverlay(ctx, game);
}
