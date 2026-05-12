// ============================================
// Space Invaders — キーボード入力管理
// ============================================

export class InputManager {
  constructor() {
    this.keys = {};
    this.justPressed = {};
    this._onKeyDown = this._onKeyDown.bind(this);
    this._onKeyUp = this._onKeyUp.bind(this);
    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);

    // Callback hooks for cabinet animation
    this.onKeyDownCallback = null;
    this.onKeyUpCallback = null;
  }

  _onKeyDown(e) {
    // Prevent default for game keys
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' ', 'Enter'].includes(e.key)) {
      e.preventDefault();
    }
    if (!this.keys[e.key]) {
      this.justPressed[e.key] = true;
    }
    this.keys[e.key] = true;

    if (this.onKeyDownCallback) this.onKeyDownCallback(e.key);
  }

  _onKeyUp(e) {
    this.keys[e.key] = false;

    if (this.onKeyUpCallback) this.onKeyUpCallback(e.key);
  }

  isDown(key) {
    return !!this.keys[key];
  }

  isLeft() {
    return this.isDown('ArrowLeft') || this.isDown('a') || this.isDown('A');
  }

  isRight() {
    return this.isDown('ArrowRight') || this.isDown('d') || this.isDown('D');
  }

  isFire() {
    return this.wasJustPressed(' ');
  }

  isEnter() {
    return this.wasJustPressed('Enter');
  }

  isPause() {
    return this.wasJustPressed('p') || this.wasJustPressed('P');
  }

  wasJustPressed(key) {
    if (this.justPressed[key]) {
      this.justPressed[key] = false;
      return true;
    }
    return false;
  }

  clearFrame() {
    // Clear justPressed at end of each frame
    this.justPressed = {};
  }

  destroy() {
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup', this._onKeyUp);
  }
}
