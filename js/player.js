// ============================================
// Space Invaders — 自機クラス
// ============================================

import { PLAYER_WIDTH, PLAYER_HEIGHT, PLAYER_SPEED, PLAYER_Y, PLAYER_BULLET_SPEED, CANVAS_WIDTH, COLORS } from './constants.js';
import { Bullet } from './bullet.js';

export class Player {
  constructor() {
    this.w = PLAYER_WIDTH;
    this.h = PLAYER_HEIGHT;
    this.x = CANVAS_WIDTH / 2 - this.w / 2;
    this.y = PLAYER_Y;
    this.speed = PLAYER_SPEED;
    this.bullet = null;
    this.alive = true;
    this.respawnTimer = 0;
    this.blinkTimer = 0;
    
    // Load player image
    this.image = new Image();
    this.image.src = 'png/player.png';
  }

  reset() {
    this.x = CANVAS_WIDTH / 2 - this.w / 2;
    this.y = PLAYER_Y;
    this.bullet = null;
    this.alive = true;
    this.respawnTimer = 0;
    this.blinkTimer = 0;
  }

  update(input) {
    if (!this.alive) {
      this.respawnTimer--;
      return;
    }

    if (this.blinkTimer > 0) {
      this.blinkTimer--;
    }

    if (input.isLeft()) {
      this.x -= this.speed;
    }
    if (input.isRight()) {
      this.x += this.speed;
    }

    // Clamp to screen
    if (this.x < 0) this.x = 0;
    if (this.x > CANVAS_WIDTH - this.w) this.x = CANVAS_WIDTH - this.w;

    // Update bullet
    if (this.bullet) {
      this.bullet.update();
      if (!this.bullet.alive) {
        this.bullet = null;
      }
    }
  }

  fire() {
    if (!this.alive) return false;
    if (this.bullet) return false; // Only 1 bullet at a time
    this.bullet = new Bullet(
      this.x + this.w / 2 - 1.5,
      this.y - 12,
      PLAYER_BULLET_SPEED,
      true
    );
    return true;
  }

  hit() {
    this.alive = false;
    this.respawnTimer = 120; // 2 seconds at 60fps
    this.bullet = null;
  }

  respawn() {
    this.alive = true;
    this.x = CANVAS_WIDTH / 2 - this.w / 2;
    this.blinkTimer = 90; // 1.5 sec invincibility blink
  }

  get isInvincible() {
    return this.blinkTimer > 0;
  }

  getBounds() {
    return { x: this.x, y: this.y, w: this.w, h: this.h };
  }

  draw(ctx) {
    if (!this.alive) return;

    // Blink effect during invincibility
    if (this.blinkTimer > 0 && Math.floor(this.blinkTimer / 4) % 2 === 0) {
      return;
    }

    if (this.image && this.image.complete) {
      // Create a temporary canvas to remove black background
      const tempCanvas = document.createElement('canvas');
      tempCanvas.width = this.w;
      tempCanvas.height = this.h;
      const tempCtx = tempCanvas.getContext('2d');
      tempCtx.drawImage(this.image, 0, 0, this.w, this.h);
      
      // Get image data
      const imgData = tempCtx.getImageData(0, 0, this.w, this.h);
      const data = imgData.data;
      
      // Loop through pixels and make dark pixels transparent
      for (let i = 0; i < data.length; i += 4) {
        // If the pixel is dark (close to black), make it transparent
        // Threshold is set to 50 (out of 255) for RGB values
        if (data[i] < 50 && data[i+1] < 50 && data[i+2] < 50) {
          data[i+3] = 0; // Alpha channel = 0 (transparent)
        }
      }
      
      // Put modified image data back
      tempCtx.putImageData(imgData, 0, 0);
      
      // Draw the transparent image to main canvas
      ctx.drawImage(tempCanvas, this.x, this.y, this.w, this.h);
    } else {
      ctx.fillStyle = COLORS.player;
      const cx = this.x + this.w / 2;

      // Draw spaceship shape
      // Cannon (top narrow part)
      ctx.fillRect(cx - 2, this.y, 4, 6);

      // Upper body
      ctx.fillRect(cx - 8, this.y + 6, 16, 6);

      // Main body
      ctx.fillRect(cx - 14, this.y + 12, 28, 8);

      // Base
      ctx.fillRect(cx - 18, this.y + 20, 36, 8);
    }

    // Draw bullet
    if (this.bullet) {
      ctx.fillStyle = COLORS.playerBullet;
      ctx.fillRect(this.bullet.x, this.bullet.y, this.bullet.w, this.bullet.h);
    }
  }
}
