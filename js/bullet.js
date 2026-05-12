// ============================================
// Space Invaders — 弾クラス
// ============================================

export class Bullet {
  constructor(x, y, speed, isPlayerBullet = true) {
    this.x = x;
    this.y = y;
    this.w = isPlayerBullet ? 3 : 3;
    this.h = isPlayerBullet ? 12 : 10;
    this.speed = speed;
    this.isPlayerBullet = isPlayerBullet;
    this.alive = true;
  }

  update() {
    if (this.isPlayerBullet) {
      this.y -= this.speed;
    } else {
      this.y += this.speed;
    }
    // Off screen
    if (this.y < -this.h || this.y > 500) {
      this.alive = false;
    }
  }

  getBounds() {
    return { x: this.x, y: this.y, w: this.w, h: this.h };
  }
}
