// ============================================
// Space Invaders — UFOクラス
// ============================================

import { UFO_WIDTH, UFO_HEIGHT, UFO_SPEED, UFO_SCORES, UFO_MIN_INTERVAL, UFO_MAX_INTERVAL, CANVAS_WIDTH, COLORS } from './constants.js';

export class UFO {
  constructor() {
    this.w = UFO_WIDTH;
    this.h = UFO_HEIGHT;
    this.x = 0;
    this.y = 30;
    this.alive = false;
    this.direction = 1;
    this.score = 0;
    this.timer = this._randomInterval();
    this.scoreDisplay = null; // { x, y, score, timer }
    this.blinkTimer = 0;
  }

  _randomInterval() {
    return (UFO_MIN_INTERVAL + Math.random() * (UFO_MAX_INTERVAL - UFO_MIN_INTERVAL)) / (1000 / 60);
  }

  update() {
    // Score display animation
    if (this.scoreDisplay) {
      this.scoreDisplay.timer--;
      this.scoreDisplay.y -= 0.5;
      if (this.scoreDisplay.timer <= 0) {
        this.scoreDisplay = null;
      }
    }

    if (!this.alive) {
      this.timer--;
      if (this.timer <= 0) {
        this._spawn();
      }
      return;
    }

    this.x += UFO_SPEED * this.direction;
    this.blinkTimer++;

    // Off screen
    if (this.x > CANVAS_WIDTH + 50 || this.x < -50 - this.w) {
      this.alive = false;
      this.timer = this._randomInterval();
    }
  }

  _spawn() {
    this.alive = true;
    this.direction = Math.random() > 0.5 ? 1 : -1;
    this.x = this.direction === 1 ? -this.w : CANVAS_WIDTH;
    this.score = UFO_SCORES[Math.floor(Math.random() * UFO_SCORES.length)];
    this.blinkTimer = 0;
  }

  hit() {
    this.alive = false;
    this.scoreDisplay = {
      x: this.x + this.w / 2,
      y: this.y,
      score: this.score,
      timer: 60
    };
    this.timer = this._randomInterval();
    return this.score;
  }

  getBounds() {
    return { x: this.x, y: this.y, w: this.w, h: this.h };
  }

  draw(ctx) {
    // Draw score display
    if (this.scoreDisplay) {
      ctx.fillStyle = COLORS.score;
      ctx.font = '12px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.globalAlpha = this.scoreDisplay.timer / 60;
      ctx.fillText(this.scoreDisplay.score.toString(), this.scoreDisplay.x, this.scoreDisplay.y);
      ctx.globalAlpha = 1;
      ctx.textAlign = 'left';
    }

    if (!this.alive) return;

    // Blink effect
    if (this.blinkTimer % 8 < 2) {
      ctx.fillStyle = '#ff6666';
    } else {
      ctx.fillStyle = COLORS.ufo;
    }

    const cx = this.x + this.w / 2;
    const cy = this.y + this.h / 2;
    const s = 2;

    // UFO shape — classic saucer
    ctx.fillRect(cx - 3 * s, cy - 3 * s, 6 * s, 2 * s); // dome
    ctx.fillRect(cx - 7 * s, cy - 1 * s, 14 * s, 2 * s); // body
    ctx.fillRect(cx - 9 * s, cy + 1 * s, 18 * s, 2 * s); // lower body
    ctx.fillRect(cx - 6 * s, cy + 3 * s, 3 * s, s); // left light
    ctx.fillRect(cx - 1 * s, cy + 3 * s, 2 * s, s); // center light
    ctx.fillRect(cx + 3 * s, cy + 3 * s, 3 * s, s); // right light

    // Dome light
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(cx - 1 * s, cy - 3 * s, 2 * s, s);
  }
}
