// Game rules and state: scoring, timer, hints, mistakes and scene flow.
// Rendering and input live elsewhere; this file only decides what happens.

import { SCENES } from './scene-registry.js';

export const FIND_POINTS = 150;
export const STREAK_BONUS = 25;
export const WRONG_PENALTY_POINTS = 50;
export const WRONG_PENALTY_SECONDS = 5;
export const HINT_COST_POINTS = 100;
export const HINT_COOLDOWN_SECONDS = 20;
export const HINT_PULSE_SECONDS = 2.6;

export class SpotDifferenceGame {
  constructor(sound) {
    this.sound = sound;
    this.mode = 'title'; // title | playing | paused | scene-clear | game-clear | time-up
    this.sceneIndex = 0;
    this.score = 0;
    this.mistakes = 0;
    this.hintsUsed = 0;
    this.totalFound = 0;
    this.bestStreak = 0;
    this.message = '';
    this.messageUntil = 0;
    this.resetScene(0);
  }

  get scene() {
    return SCENES[this.sceneIndex];
  }

  get remainingCount() {
    return this.scene.differences.length - this.foundIds.size;
  }

  get isLastScene() {
    return this.sceneIndex === SCENES.length - 1;
  }

  resetScene(index) {
    this.sceneIndex = index;
    this.foundIds = new Set();
    this.timeLeft = this.scene.seconds;
    this.streak = 0;
    this.hintCooldown = 0;
    this.hintDifference = null;
    this.hintUntil = 0;
    this.wrongMarks = [];
    this.findBursts = [];
    this.lastTickSecond = -1;
    this.crosshair = { panel: 0, x: 300, y: 225, visible: false };
  }

  startGame() {
    this.score = 0;
    this.mistakes = 0;
    this.hintsUsed = 0;
    this.totalFound = 0;
    this.bestStreak = 0;
    this.resetScene(0);
    this.mode = 'playing';
    this.showMessage('Find every difference between the two pictures!');
    this.sound.playClick();
  }

  showMessage(text, seconds = 3.2) {
    this.message = text;
    this.messageUntil = performance.now() / 1000 + seconds;
  }

  // A click (or keyboard mark) at scene coordinates on either panel.
  attemptMark(x, y) {
    if (this.mode !== 'playing') return 'ignored';
    const hit = this.scene.differences.find((difference) => {
      const dx = x - difference.x;
      const dy = y - difference.y;
      return dx * dx + dy * dy <= (difference.r + 7) ** 2;
    });
    if (hit && this.foundIds.has(hit.id)) {
      this.showMessage('Already found that one.', 1.6);
      return 'already';
    }
    if (hit) {
      this.foundIds.add(hit.id);
      this.totalFound += 1;
      this.streak += 1;
      this.bestStreak = Math.max(this.bestStreak, this.streak);
      const points = FIND_POINTS + (this.streak - 1) * STREAK_BONUS;
      this.score += points;
      this.findBursts.push({ difference: hit, startedAt: performance.now() / 1000 });
      if (this.hintDifference && this.hintDifference.id === hit.id) {
        this.hintDifference = null;
      }
      this.sound.playFind(this.streak);
      if (this.remainingCount === 0) {
        this.finishScene();
      } else {
        this.showMessage(
          `Found: ${hit.label}. +${points} · ${this.remainingCount} to go.`,
          2.6,
        );
      }
      return 'found';
    }
    this.mistakes += 1;
    this.streak = 0;
    this.score = Math.max(0, this.score - WRONG_PENALTY_POINTS);
    this.timeLeft = Math.max(0, this.timeLeft - WRONG_PENALTY_SECONDS);
    this.wrongMarks.push({ x, y, startedAt: performance.now() / 1000 });
    this.sound.playWrong();
    // A near miss still costs, but the game says so: warm means a real
    // difference is within about twice its marker radius of the click.
    const nearMiss = this.scene.differences.some((difference) => {
      if (this.foundIds.has(difference.id)) return false;
      const dx = x - difference.x;
      const dy = y - difference.y;
      return dx * dx + dy * dy <= (difference.r * 2.1) ** 2;
    });
    this.showMessage(
      nearMiss
        ? `Warm — very close! −${WRONG_PENALTY_POINTS} points, −${WRONG_PENALTY_SECONDS} seconds.`
        : `Not a difference. −${WRONG_PENALTY_POINTS} points, −${WRONG_PENALTY_SECONDS} seconds.`,
      2.2,
    );
    if (this.timeLeft <= 0) this.finishTimeUp();
    return 'wrong';
  }

  useHint() {
    if (this.mode !== 'playing') return false;
    if (this.hintCooldown > 0) {
      this.showMessage(`Hint recharging… ${Math.ceil(this.hintCooldown)}s`, 1.6);
      return false;
    }
    const unfound = this.scene.differences.filter((d) => !this.foundIds.has(d.id));
    if (unfound.length === 0) return false;
    this.hintDifference = unfound[Math.floor(Math.random() * unfound.length)];
    this.hintUntil = performance.now() / 1000 + HINT_PULSE_SECONDS;
    this.hintCooldown = HINT_COOLDOWN_SECONDS;
    this.hintsUsed += 1;
    this.streak = 0;
    this.score = Math.max(0, this.score - HINT_COST_POINTS);
    this.sound.playHint();
    this.showMessage(`Hint: watch the pulsing ring. −${HINT_COST_POINTS} points.`, 2.4);
    return true;
  }

  finishScene() {
    const timeBonus = Math.round(this.timeLeft) * 5;
    this.score += timeBonus;
    this.lastTimeBonus = timeBonus;
    if (this.isLastScene) {
      this.mode = 'game-clear';
      this.sound.playGameClear();
    } else {
      this.mode = 'scene-clear';
      this.sound.playSceneClear();
    }
  }

  finishTimeUp() {
    this.mode = 'time-up';
    this.sound.playTimeUp();
  }

  advanceFromClear() {
    if (this.mode === 'scene-clear') {
      this.resetScene(this.sceneIndex + 1);
      this.mode = 'playing';
      this.showMessage(`${this.scene.name}: ${this.scene.differences.length} differences hiding here.`);
      this.sound.playClick();
    } else if (this.mode === 'game-clear' || this.mode === 'time-up') {
      this.startGame();
    }
  }

  togglePause() {
    if (this.mode === 'playing') {
      this.mode = 'paused';
      this.sound.playClick();
    } else if (this.mode === 'paused') {
      this.mode = 'playing';
      this.sound.playClick();
    }
  }

  update(deltaSeconds) {
    if (this.mode !== 'playing') return;
    this.timeLeft -= deltaSeconds;
    if (this.hintCooldown > 0) this.hintCooldown -= deltaSeconds;
    const wholeSecond = Math.ceil(this.timeLeft);
    if (wholeSecond <= 10 && wholeSecond > 0 && wholeSecond !== this.lastTickSecond) {
      this.lastTickSecond = wholeSecond;
      this.sound.playTick();
    }
    if (this.timeLeft <= 0) {
      this.timeLeft = 0;
      this.finishTimeUp();
    }
  }

  accuracyPercent() {
    const attempts = this.totalFound + this.mistakes;
    if (attempts === 0) return 100;
    return Math.round((this.totalFound / attempts) * 100);
  }

  rankTitle() {
    if (this.mistakes === 0 && this.hintsUsed === 0) return 'Eagle Eye — flawless hunt!';
    if (this.accuracyPercent() >= 85) return 'Sharp-Eyed Sleuth';
    if (this.accuracyPercent() >= 65) return 'Keen Observer';
    return 'Patient Picture Detective';
  }
}
