// ============================================
// Space Invaders — Canvas描画処理
// ============================================

import { CANVAS_WIDTH, CANVAS_HEIGHT, COLORS, PLAYER_WIDTH, PLAYER_HEIGHT, INVADER_SCORES } from './constants.js';

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    canvas.width = CANVAS_WIDTH;
    canvas.height = CANVAS_HEIGHT;
    this.flashTimer = 0;
    this.flashColor = '#ffffff';
  }

  clear() {
    this.ctx.fillStyle = COLORS.bg;
    this.ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  }

  flash(color = '#ff0000', duration = 6) {
    this.flashTimer = duration;
    this.flashColor = color;
  }

  drawFlash() {
    if (this.flashTimer > 0) {
      this.ctx.globalAlpha = this.flashTimer / 12;
      this.ctx.fillStyle = this.flashColor;
      this.ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
      this.ctx.globalAlpha = 1;
      this.flashTimer--;
    }
  }

  drawHUD(score, highScore, stage, lives) {
    this.ctx.font = '12px "Press Start 2P", monospace';
    this.ctx.fillStyle = COLORS.text;
    this.ctx.textAlign = 'left';
    this.ctx.fillText('SCORE', 20, 20);
    this.ctx.fillStyle = COLORS.score;
    this.ctx.fillText(score.toString().padStart(6, '0'), 20, 38);

    this.ctx.fillStyle = COLORS.text;
    this.ctx.textAlign = 'center';
    this.ctx.fillText('HI-SCORE', CANVAS_WIDTH / 2, 20);
    this.ctx.fillStyle = COLORS.score;
    this.ctx.fillText(highScore.toString().padStart(6, '0'), CANVAS_WIDTH / 2, 38);

    this.ctx.fillStyle = COLORS.text;
    this.ctx.textAlign = 'right';
    this.ctx.fillText('STAGE', CANVAS_WIDTH - 20, 20);
    this.ctx.fillStyle = COLORS.score;
    this.ctx.fillText(stage.toString(), CANVAS_WIDTH - 20, 38);

    this.ctx.textAlign = 'left';

    // Lives display
    for (let i = 0; i < lives; i++) {
      this._drawMiniShip(20 + i * 30, CANVAS_HEIGHT - 18);
    }

    // Ground line
    this.ctx.fillStyle = COLORS.ground;
    this.ctx.fillRect(0, CANVAS_HEIGHT - 28, CANVAS_WIDTH, 2);
  }

  _drawMiniShip(x, y) {
    this.ctx.fillStyle = COLORS.player;
    this.ctx.fillRect(x + 5, y, 2, 3);
    this.ctx.fillRect(x + 2, y + 3, 8, 3);
    this.ctx.fillRect(x, y + 6, 12, 4);
  }

  drawTitleScreen(highScore, frameCount) {
    this.clear();

    // Stars background
    this.ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 50; i++) {
      const sx = (i * 137 + frameCount * 0.1) % CANVAS_WIDTH;
      const sy = (i * 97 + Math.sin(i + frameCount * 0.01) * 5) % CANVAS_HEIGHT;
      const size = (i % 3 === 0) ? 2 : 1;
      this.ctx.globalAlpha = 0.3 + Math.sin(frameCount * 0.05 + i) * 0.3;
      this.ctx.fillRect(sx, sy, size, size);
    }
    this.ctx.globalAlpha = 1;

    // Title
    this.ctx.font = '28px "Press Start 2P", monospace';
    this.ctx.fillStyle = COLORS.text;
    this.ctx.textAlign = 'center';
    this.ctx.fillText('SPACE', CANVAS_WIDTH / 2, 120);
    this.ctx.fillText('INVADERS', CANVAS_WIDTH / 2, 160);

    // Score table
    this.ctx.font = '10px "Press Start 2P", monospace';
    this.ctx.fillStyle = COLORS.text;
    this.ctx.fillText('*SCORE ADVANCE TABLE*', CANVAS_WIDTH / 2, 220);

    // UFO
    this.ctx.fillStyle = COLORS.ufo;
    this.ctx.fillText('? = ? MYSTERY', CANVAS_WIDTH / 2, 250);

    // Type A
    this.ctx.fillStyle = COLORS.invaderA;
    this.ctx.fillText('▼ = 30 POINTS', CANVAS_WIDTH / 2, 275);

    // Type B
    this.ctx.fillStyle = COLORS.invaderB;
    this.ctx.fillText('◆ = 20 POINTS', CANVAS_WIDTH / 2, 300);

    // Type C
    this.ctx.fillStyle = COLORS.invaderC;
    this.ctx.fillText('■ = 10 POINTS', CANVAS_WIDTH / 2, 325);

    // High score
    this.ctx.font = '10px "Press Start 2P", monospace';
    this.ctx.fillStyle = COLORS.score;
    this.ctx.fillText('HI-SCORE: ' + highScore.toString().padStart(6, '0'), CANVAS_WIDTH / 2, 370);

    this.ctx.textAlign = 'left';
  }

  drawGameOver(score, highScore, isNewHighScore, frameCount) {
    // Darken background
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    this.ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    this.ctx.textAlign = 'center';

    this.ctx.font = '28px "Press Start 2P", monospace';
    this.ctx.fillStyle = '#ff4444';
    this.ctx.fillText('GAME OVER', CANVAS_WIDTH / 2, 180);

    this.ctx.font = '12px "Press Start 2P", monospace';
    this.ctx.fillStyle = COLORS.text;
    this.ctx.fillText('SCORE: ' + score.toString().padStart(6, '0'), CANVAS_WIDTH / 2, 240);

    if (isNewHighScore) {
      const blink = Math.sin(frameCount * 0.15) > 0;
      if (blink) {
        this.ctx.fillStyle = '#ffcc00';
        this.ctx.fillText('NEW HIGH SCORE!!', CANVAS_WIDTH / 2, 280);
      }
    }

    this.ctx.textAlign = 'left';
  }

  drawPaused() {
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    this.ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    this.ctx.font = '20px "Press Start 2P", monospace';
    this.ctx.fillStyle = COLORS.text;
    this.ctx.textAlign = 'center';
    this.ctx.fillText('PAUSED', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2);
    this.ctx.font = '10px "Press Start 2P", monospace';
    this.ctx.fillText('Press P to resume', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 30);
    this.ctx.textAlign = 'left';
  }
}
