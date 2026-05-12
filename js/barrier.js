// ============================================
// Space Invaders — バリアクラス
// ============================================

import { BARRIER_COUNT, BARRIER_WIDTH, BARRIER_HEIGHT, BARRIER_Y, BARRIER_BLOCK_SIZE, CANVAS_WIDTH, COLORS } from './constants.js';

export class Barrier {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.w = BARRIER_WIDTH;
    this.h = BARRIER_HEIGHT;
    this.blockSize = BARRIER_BLOCK_SIZE;
    this.cols = Math.floor(this.w / this.blockSize);
    this.rows = Math.floor(this.h / this.blockSize);

    // Create block grid
    this.blocks = [];
    for (let r = 0; r < this.rows; r++) {
      this.blocks[r] = [];
      for (let c = 0; c < this.cols; c++) {
        // Shape: arch/bunker shape
        this.blocks[r][c] = this._isInShape(r, c);
      }
    }
  }

  _isInShape(r, c) {
    const midC = this.cols / 2;
    const midR = this.rows / 2;

    // Top rounded part
    if (r < 3) {
      const dist = Math.abs(c - midC + 0.5);
      if (dist > midC - r * 1.2) return false;
    }

    // Bottom cutout (arch opening)
    if (r >= this.rows - 3) {
      const dist = Math.abs(c - midC + 0.5);
      if (dist < 2.5) return false;
    }

    return true;
  }

  checkBulletCollision(bullet) {
    const bx = bullet.x;
    const by = bullet.y;
    const bw = bullet.w;
    const bh = bullet.h;

    if (bx + bw < this.x || bx > this.x + this.w) return false;
    if (by + bh < this.y || by > this.y + this.h) return false;

    let hit = false;
    // Check each block
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        if (!this.blocks[r][c]) continue;
        const blockX = this.x + c * this.blockSize;
        const blockY = this.y + r * this.blockSize;
        if (
          bx < blockX + this.blockSize &&
          bx + bw > blockX &&
          by < blockY + this.blockSize &&
          by + bh > blockY
        ) {
          this.blocks[r][c] = false;
          hit = true;
        }
      }
    }
    return hit;
  }

  checkInvaderCollision(invader) {
    const ib = invader.getBounds();
    if (ib.x + ib.w < this.x || ib.x > this.x + this.w) return false;
    if (ib.y + ib.h < this.y || ib.y > this.y + this.h) return false;

    // Destroy overlapping blocks
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        if (!this.blocks[r][c]) continue;
        const blockX = this.x + c * this.blockSize;
        const blockY = this.y + r * this.blockSize;
        if (
          ib.x < blockX + this.blockSize &&
          ib.x + ib.w > blockX &&
          ib.y < blockY + this.blockSize &&
          ib.y + ib.h > blockY
        ) {
          this.blocks[r][c] = false;
        }
      }
    }
    return true;
  }

  draw(ctx) {
    ctx.fillStyle = COLORS.barrier;
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        if (this.blocks[r][c]) {
          ctx.fillRect(
            this.x + c * this.blockSize,
            this.y + r * this.blockSize,
            this.blockSize,
            this.blockSize
          );
        }
      }
    }
  }
}

export function createBarriers() {
  const barriers = [];
  const totalWidth = BARRIER_COUNT * BARRIER_WIDTH;
  const spacing = (CANVAS_WIDTH - totalWidth) / (BARRIER_COUNT + 1);

  for (let i = 0; i < BARRIER_COUNT; i++) {
    const x = spacing + i * (BARRIER_WIDTH + spacing);
    barriers.push(new Barrier(x, BARRIER_Y));
  }
  return barriers;
}
