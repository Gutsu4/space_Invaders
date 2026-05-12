// ============================================
// Space Invaders — インベーダー群管理
// ============================================

import { Invader } from './invader.js';
import { Bullet } from './bullet.js';
import {
  INVADER_ROWS, INVADER_COLS, INVADER_PADDING, INVADER_TOP_MARGIN,
  INVADER_BASE_SPEED, INVADER_DROP, INVADER_BULLET_SPEED_MIN,
  INVADER_BULLET_SPEED_MAX, INVADER_MAX_BULLETS, CANVAS_WIDTH, CANVAS_HEIGHT,
  STAGE_CONFIG
} from './constants.js';

export class InvaderGroup {
  constructor(stage = 1) {
    this.invaders = [];
    this.bullets = [];
    this.direction = 1; // 1 = right, -1 = left
    this.moveTimer = 0;
    this.moveInterval = 60; // frames between moves
    this.animFrame = 0;
    this.stage = stage;
    this.fireTimer = 0;
    this.marchCallback = null; // called on each move step

    const config = this._getConfig();
    this.speedMultiplier = config.speedMul;
    this.bulletSpeed = config.bulletSpeed;
    this.fireInterval = config.fireInterval / (1000 / 60); // convert ms to frames
    this.startRowOffset = config.startRowOffset;

    this._createFormation();
  }

  _getConfig() {
    const idx = Math.min(this.stage, STAGE_CONFIG.length - 1);
    return STAGE_CONFIG[idx] || STAGE_CONFIG[STAGE_CONFIG.length - 1];
  }

  _createFormation() {
    const types = ['A', 'B', 'B', 'C', 'C']; // row 0=A, 1-2=B, 3-4=C
    const startX = 60;
    const cellW = 44;
    const cellH = 36;

    for (let row = 0; row < INVADER_ROWS; row++) {
      for (let col = 0; col < INVADER_COLS; col++) {
        const type = types[row];
        const x = startX + col * cellW;
        const y = INVADER_TOP_MARGIN + (row + this.startRowOffset) * cellH;
        this.invaders.push(new Invader(type, col, row, x, y));
      }
    }
  }

  get aliveCount() {
    return this.invaders.filter(inv => inv.alive).length;
  }

  get allDead() {
    return this.aliveCount === 0;
  }

  update() {
    const alive = this.invaders.filter(inv => inv.alive);
    if (alive.length === 0) return;

    // Speed up as invaders are destroyed
    const ratio = alive.length / this.invaders.length;
    this.moveInterval = Math.max(3, Math.floor(60 * ratio * (1 / this.speedMultiplier)));

    // Move invaders
    this.moveTimer++;
    if (this.moveTimer >= this.moveInterval) {
      this.moveTimer = 0;
      this._step(alive);

      // Toggle animation frame
      this.animFrame = 1 - this.animFrame;
      for (const inv of alive) {
        inv.frame = this.animFrame;
      }

      // March sound callback
      if (this.marchCallback) this.marchCallback();
    }

    // Fire bullets
    this.fireTimer++;
    if (this.fireTimer >= this.fireInterval && this.bullets.length < INVADER_MAX_BULLETS) {
      this.fireTimer = 0;
      this._fireBullet(alive);
    }

    // Update bullets
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      this.bullets[i].update();
      if (!this.bullets[i].alive) {
        this.bullets.splice(i, 1);
      }
    }
  }

  _step(alive) {
    // Check if we need to drop and reverse
    let needDrop = false;
    for (const inv of alive) {
      const nextX = inv.x + INVADER_BASE_SPEED * this.direction * this.speedMultiplier * 6;
      if (nextX + inv.w > CANVAS_WIDTH - 10 || nextX < 10) {
        needDrop = true;
        break;
      }
    }

    if (needDrop) {
      for (const inv of alive) {
        inv.y += INVADER_DROP;
      }
      this.direction *= -1;
    } else {
      for (const inv of alive) {
        inv.x += INVADER_BASE_SPEED * this.direction * this.speedMultiplier * 6;
      }
    }
  }

  _fireBullet(alive) {
    // Find bottom-most invaders per column
    const bottomInvaders = [];
    const cols = {};
    for (const inv of alive) {
      if (!cols[inv.col] || inv.row > cols[inv.col].row) {
        cols[inv.col] = inv;
      }
    }
    for (const key of Object.keys(cols)) {
      bottomInvaders.push(cols[key]);
    }
    if (bottomInvaders.length === 0) return;

    const shooter = bottomInvaders[Math.floor(Math.random() * bottomInvaders.length)];
    const speed = INVADER_BULLET_SPEED_MIN +
      Math.random() * (this.bulletSpeed - INVADER_BULLET_SPEED_MIN);
    this.bullets.push(new Bullet(
      shooter.x + shooter.w / 2 - 1.5,
      shooter.y + shooter.h,
      speed,
      false
    ));
  }

  // Check if invaders reached bottom
  reachedBottom() {
    for (const inv of this.invaders) {
      if (inv.alive && inv.y + inv.h >= CANVAS_HEIGHT - 60) {
        return true;
      }
    }
    return false;
  }

  draw(ctx) {
    for (const inv of this.invaders) {
      inv.draw(ctx);
    }

    // Draw enemy bullets
    ctx.fillStyle = '#ff8844';
    for (const b of this.bullets) {
      // Zigzag bullet shape
      const segments = Math.floor(b.h / 3);
      for (let i = 0; i < segments; i++) {
        const offset = (i % 2 === 0) ? -1 : 1;
        ctx.fillRect(b.x + offset, b.y + i * 3, b.w, 3);
      }
    }
  }
}
