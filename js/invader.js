// ============================================
// Space Invaders — インベーダークラス
// ============================================

import { COLORS } from './constants.js';

export class Invader {
  constructor(type, col, row, x, y) {
    this.type = type; // 'A', 'B', 'C'
    this.col = col;
    this.row = row;
    this.x = x;
    this.y = y;
    this.alive = true;
    this.frame = 0; // animation frame (0 or 1)

    switch (type) {
      case 'A':
        this.w = 24;
        this.h = 24;
        this.score = 30;
        this.color = COLORS.invaderA;
        break;
      case 'B':
        this.w = 28;
        this.h = 24;
        this.score = 20;
        this.color = COLORS.invaderB;
        break;
      case 'C':
        this.w = 32;
        this.h = 24;
        this.score = 10;
        this.color = COLORS.invaderC;
        break;
    }
  }

  getBounds() {
    return { x: this.x, y: this.y, w: this.w, h: this.h };
  }

  draw(ctx) {
    if (!this.alive) return;
    ctx.fillStyle = this.color;

    const cx = this.x + this.w / 2;
    const cy = this.y + this.h / 2;

    if (this.type === 'A') {
      // Squid / small type
      this._drawTypeA(ctx, cx, cy);
    } else if (this.type === 'B') {
      // Crab / medium type
      this._drawTypeB(ctx, cx, cy);
    } else {
      // Octopus / large type
      this._drawTypeC(ctx, cx, cy);
    }
  }

  _drawTypeA(ctx, cx, cy) {
    // Small squid-like invader
    const s = 2; // pixel scale
    if (this.frame === 0) {
      // Frame 0: tentacles out
      ctx.fillRect(cx - 1 * s, cy - 4 * s, 2 * s, 2 * s); // top
      ctx.fillRect(cx - 3 * s, cy - 2 * s, 6 * s, 2 * s); // upper body
      ctx.fillRect(cx - 4 * s, cy, 8 * s, 2 * s); // body
      ctx.fillRect(cx - 5 * s, cy + 2 * s, 10 * s, 2 * s); // lower body
      // eyes
      ctx.fillStyle = '#000';
      ctx.fillRect(cx - 2 * s, cy, s, s);
      ctx.fillRect(cx + 1 * s, cy, s, s);
      ctx.fillStyle = this.color;
      // tentacles
      ctx.fillRect(cx - 5 * s, cy + 4 * s, 2 * s, 2 * s);
      ctx.fillRect(cx - 2 * s, cy + 4 * s, 1 * s, 1 * s);
      ctx.fillRect(cx + 1 * s, cy + 4 * s, 1 * s, 1 * s);
      ctx.fillRect(cx + 3 * s, cy + 4 * s, 2 * s, 2 * s);
    } else {
      // Frame 1: tentacles in
      ctx.fillRect(cx - 1 * s, cy - 4 * s, 2 * s, 2 * s);
      ctx.fillRect(cx - 3 * s, cy - 2 * s, 6 * s, 2 * s);
      ctx.fillRect(cx - 4 * s, cy, 8 * s, 2 * s);
      ctx.fillRect(cx - 5 * s, cy + 2 * s, 10 * s, 2 * s);
      ctx.fillStyle = '#000';
      ctx.fillRect(cx - 2 * s, cy, s, s);
      ctx.fillRect(cx + 1 * s, cy, s, s);
      ctx.fillStyle = this.color;
      ctx.fillRect(cx - 3 * s, cy + 4 * s, 2 * s, 2 * s);
      ctx.fillRect(cx + 1 * s, cy + 4 * s, 2 * s, 2 * s);
    }
  }

  _drawTypeB(ctx, cx, cy) {
    // Crab-like invader
    const s = 2;
    if (this.frame === 0) {
      ctx.fillRect(cx - 4 * s, cy - 3 * s, 8 * s, 2 * s);
      ctx.fillRect(cx - 5 * s, cy - 1 * s, 10 * s, 2 * s);
      ctx.fillRect(cx - 6 * s, cy + 1 * s, 12 * s, 2 * s);
      // eyes
      ctx.fillStyle = '#000';
      ctx.fillRect(cx - 3 * s, cy - 1 * s, 2 * s, 2 * s);
      ctx.fillRect(cx + 1 * s, cy - 1 * s, 2 * s, 2 * s);
      ctx.fillStyle = this.color;
      // arms up
      ctx.fillRect(cx - 6 * s, cy - 3 * s, 2 * s, 2 * s);
      ctx.fillRect(cx + 4 * s, cy - 3 * s, 2 * s, 2 * s);
      // legs
      ctx.fillRect(cx - 5 * s, cy + 3 * s, 2 * s, 2 * s);
      ctx.fillRect(cx - 2 * s, cy + 3 * s, 2 * s, 2 * s);
      ctx.fillRect(cx + 1 * s, cy + 3 * s, 2 * s, 2 * s);
      ctx.fillRect(cx + 4 * s, cy + 3 * s, 2 * s, 2 * s);
    } else {
      ctx.fillRect(cx - 4 * s, cy - 3 * s, 8 * s, 2 * s);
      ctx.fillRect(cx - 5 * s, cy - 1 * s, 10 * s, 2 * s);
      ctx.fillRect(cx - 6 * s, cy + 1 * s, 12 * s, 2 * s);
      ctx.fillStyle = '#000';
      ctx.fillRect(cx - 3 * s, cy - 1 * s, 2 * s, 2 * s);
      ctx.fillRect(cx + 1 * s, cy - 1 * s, 2 * s, 2 * s);
      ctx.fillStyle = this.color;
      // arms down
      ctx.fillRect(cx - 7 * s, cy + 1 * s, 2 * s, 2 * s);
      ctx.fillRect(cx + 5 * s, cy + 1 * s, 2 * s, 2 * s);
      // legs shifted
      ctx.fillRect(cx - 4 * s, cy + 3 * s, 2 * s, 2 * s);
      ctx.fillRect(cx - 1 * s, cy + 3 * s, 2 * s, 2 * s);
      ctx.fillRect(cx + 2 * s, cy + 3 * s, 2 * s, 2 * s);
      ctx.fillRect(cx + 5 * s, cy + 3 * s, 2 * s, 2 * s);
    }
  }

  _drawTypeC(ctx, cx, cy) {
    // Octopus-like invader
    const s = 2;
    if (this.frame === 0) {
      ctx.fillRect(cx - 4 * s, cy - 4 * s, 8 * s, 2 * s);
      ctx.fillRect(cx - 6 * s, cy - 2 * s, 12 * s, 2 * s);
      ctx.fillRect(cx - 7 * s, cy, 14 * s, 2 * s);
      // eyes
      ctx.fillStyle = '#000';
      ctx.fillRect(cx - 4 * s, cy, 2 * s, 2 * s);
      ctx.fillRect(cx + 2 * s, cy, 2 * s, 2 * s);
      ctx.fillStyle = this.color;
      ctx.fillRect(cx - 7 * s, cy + 2 * s, 14 * s, 2 * s);
      // tentacles
      ctx.fillRect(cx - 7 * s, cy + 4 * s, 2 * s, 2 * s);
      ctx.fillRect(cx - 4 * s, cy + 4 * s, 3 * s, 2 * s);
      ctx.fillRect(cx + 1 * s, cy + 4 * s, 3 * s, 2 * s);
      ctx.fillRect(cx + 5 * s, cy + 4 * s, 2 * s, 2 * s);
    } else {
      ctx.fillRect(cx - 4 * s, cy - 4 * s, 8 * s, 2 * s);
      ctx.fillRect(cx - 6 * s, cy - 2 * s, 12 * s, 2 * s);
      ctx.fillRect(cx - 7 * s, cy, 14 * s, 2 * s);
      ctx.fillStyle = '#000';
      ctx.fillRect(cx - 4 * s, cy, 2 * s, 2 * s);
      ctx.fillRect(cx + 2 * s, cy, 2 * s, 2 * s);
      ctx.fillStyle = this.color;
      ctx.fillRect(cx - 7 * s, cy + 2 * s, 14 * s, 2 * s);
      // tentacles alt
      ctx.fillRect(cx - 6 * s, cy + 4 * s, 3 * s, 2 * s);
      ctx.fillRect(cx - 2 * s, cy + 4 * s, 2 * s, 2 * s);
      ctx.fillRect(cx + 1 * s, cy + 4 * s, 2 * s, 2 * s);
      ctx.fillRect(cx + 4 * s, cy + 4 * s, 3 * s, 2 * s);
    }
  }
}
