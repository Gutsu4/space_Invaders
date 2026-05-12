// ============================================
// Space Invaders — ゲーム状態管理
// ============================================

import { STATE, PLAYER_LIVES, CANVAS_HEIGHT } from './constants.js';
import { Player } from './player.js';
import { InvaderGroup } from './invaderGroup.js';
import { UFO } from './ufo.js';
import { createBarriers } from './barrier.js';
import { ParticleSystem } from './particle.js';

export class Game {
  constructor(renderer, input, sound) {
    this.renderer = renderer;
    this.input = input;
    this.sound = sound;
    this.particles = new ParticleSystem();

    this.state = STATE.TITLE;
    this.score = 0;
    this.highScore = parseInt(localStorage.getItem('spaceInvaders_highScore')) || 0;
    this.lives = PLAYER_LIVES;
    this.stage = 1;
    this.frameCount = 0;
    this.stageClearTimer = 0;
    this.isNewHighScore = false;
    this.titleBgmStarted = false;

    // Callbacks for cabinet animations
    this.onCoinInsert = null;
    this.onHighScoreUpdate = null;
    this.onGameOver = null;

    this.player = null;
    this.invaders = null;
    this.ufo = null;
    this.barriers = null;

    // UFO sound interval
    this.ufoSoundTimer = 0;
  }

  update() {
    this.frameCount++;

    switch (this.state) {
      case STATE.TITLE:
        this._updateTitle();
        break;
      case STATE.PLAYING:
        this._updatePlaying();
        break;
      case STATE.PAUSED:
        this._updatePaused();
        break;
      case STATE.STAGE_CLEAR:
        this._updateStageClear();
        break;
      case STATE.GAME_OVER:
        this._updateGameOver();
        break;
      case STATE.RESPAWN:
        this._updateRespawn();
        break;
    }
  }

  draw() {
    const r = this.renderer;
    const ctx = r.ctx;

    switch (this.state) {
      case STATE.TITLE:
        r.drawTitleScreen(this.highScore, this.frameCount);
        break;

      case STATE.PLAYING:
      case STATE.RESPAWN:
        r.clear();
        r.drawHUD(this.score, this.highScore, this.stage, this.lives);
        this.barriers.forEach(b => b.draw(ctx));
        this.invaders.draw(ctx);
        this.ufo.draw(ctx);
        this.player.draw(ctx);
        this.particles.draw(ctx);
        r.drawFlash();
        break;

      case STATE.PAUSED:
        r.clear();
        r.drawHUD(this.score, this.highScore, this.stage, this.lives);
        this.barriers.forEach(b => b.draw(ctx));
        this.invaders.draw(ctx);
        this.ufo.draw(ctx);
        this.player.draw(ctx);
        r.drawPaused();
        break;

      case STATE.STAGE_CLEAR:
        r.clear();
        r.drawHUD(this.score, this.highScore, this.stage, this.lives);
        this.barriers.forEach(b => b.draw(ctx));
        this.player.draw(ctx);
        this.particles.draw(ctx);
        r.drawFlash();
        break;

      case STATE.GAME_OVER:
        r.clear();
        r.drawHUD(this.score, this.highScore, this.stage, this.lives);
        this.barriers.forEach(b => b.draw(ctx));
        this.invaders.draw(ctx);
        this.particles.draw(ctx);
        r.drawGameOver(this.score, this.highScore, this.isNewHighScore, this.frameCount);
        break;
    }
  }

  // ---- State handlers ----

  _updateTitle() {
    // Start title BGM on first frame (after user interaction initializes audio)
    if (!this.titleBgmStarted && this.sound.initialized) {
      this.sound.playBgm('title');
      this.titleBgmStarted = true;
    }

    if (this.input.isEnter()) {
      this.sound.coinInsert();
      if (this.onCoinInsert) this.onCoinInsert();
      this._startNewGame();
    }
  }

  _startNewGame() {
    this.score = 0;
    this.lives = PLAYER_LIVES;
    this.stage = 1;
    this.isNewHighScore = false;
    this._initStage();
    this.state = STATE.PLAYING;
    // Switch to gameplay BGM
    this.sound.stopBgm();
    setTimeout(() => this.sound.playBgm('gameplay'), 300);
  }

  _initStage() {
    this.player = new Player();
    this.invaders = new InvaderGroup(this.stage);
    this.invaders.marchCallback = () => this.sound.march();
    this.ufo = new UFO();
    this.barriers = createBarriers();
    this.particles.clear();
  }

  _updatePlaying() {
    // Pause
    if (this.input.isPause()) {
      this.state = STATE.PAUSED;
      this.sound.pauseAll();
      return;
    }

    // Player
    this.player.update(this.input);
    if (this.input.isFire() && this.player.fire()) {
      this.sound.shoot();
    }

    // Invaders
    this.invaders.update();

    // UFO
    this.ufo.update();
    if (this.ufo.alive) {
      this.ufoSoundTimer++;
      if (this.ufoSoundTimer % 20 === 0) {
        this.sound.ufoSound();
      }
    } else {
      this.ufoSoundTimer = 0;
    }

    // Particles
    this.particles.update();

    // --- Collision detection ---
    this._checkCollisions();

    // Check stage clear
    if (this.invaders.allDead) {
      this.renderer.flash('#ffffff', 12);
      this.stageClearTimer = 90; // 1.5 sec
      this.state = STATE.STAGE_CLEAR;
      // Play stage clear jingle
      this.sound.stopBgm();
      this.sound.playBgm('stageclear');
      return;
    }

    // Check invaders reached bottom
    if (this.invaders.reachedBottom()) {
      this._triggerGameOver();
    }
  }

  _updatePaused() {
    if (this.input.isPause()) {
      this.state = STATE.PLAYING;
      this.sound.resumeAll();
    }
  }

  _updateStageClear() {
    this.particles.update();
    this.stageClearTimer--;
    if (this.stageClearTimer <= 0) {
      this.stage++;
      this._initStage();
      this.state = STATE.PLAYING;
      // Resume gameplay BGM
      this.sound.playBgm('gameplay');
    }
  }

  _updateGameOver() {
    this.particles.update();
    if (this.input.isEnter()) {
      this.sound.coinInsert();
      if (this.onCoinInsert) this.onCoinInsert();
      this.state = STATE.TITLE;
      this.titleBgmStarted = false; // Reset so title BGM plays again
    }
  }

  _updateRespawn() {
    this.player.update(this.input);
    this.particles.update();
    if (this.player.respawnTimer <= 0) {
      this.player.respawn();
      this.state = STATE.PLAYING;
    }
  }

  _checkCollisions() {
    const player = this.player;
    const invaders = this.invaders;
    const barriers = this.barriers;

    // Player bullet vs invaders
    if (player.bullet) {
      for (const inv of invaders.invaders) {
        if (!inv.alive) continue;
        if (this._aabb(player.bullet.getBounds(), inv.getBounds())) {
          inv.alive = false;
          player.bullet = null;
          this.score += inv.score;
          this._checkHighScore();
          this.sound.invaderHit();
          this.particles.emit(inv.x + inv.w / 2, inv.y + inv.h / 2, inv.color, 10);
          break;
        }
      }
    }

    // Player bullet vs UFO
    if (player.bullet && this.ufo.alive) {
      if (this._aabb(player.bullet.getBounds(), this.ufo.getBounds())) {
        const ufoScore = this.ufo.hit();
        player.bullet = null;
        this.score += ufoScore;
        this._checkHighScore();
        this.sound.ufoHit();
        this.particles.emit(this.ufo.x + this.ufo.w / 2, this.ufo.y + this.ufo.h / 2, '#ff2244', 15);
      }
    }

    // Player bullet vs barriers
    if (player.bullet) {
      for (const barrier of barriers) {
        if (barrier.checkBulletCollision(player.bullet)) {
          player.bullet.alive = false;
          player.bullet = null;
          break;
        }
      }
    }

    // Enemy bullets vs player
    if (player.alive && !player.isInvincible) {
      for (const bullet of invaders.bullets) {
        if (this._aabb(bullet.getBounds(), player.getBounds())) {
          bullet.alive = false;
          this._playerHit();
          break;
        }
      }
    }

    // Enemy bullets vs barriers
    for (const bullet of invaders.bullets) {
      for (const barrier of barriers) {
        if (barrier.checkBulletCollision(bullet)) {
          bullet.alive = false;
          break;
        }
      }
    }

    // Invaders vs barriers (when dropping)
    for (const inv of invaders.invaders) {
      if (!inv.alive) continue;
      for (const barrier of barriers) {
        barrier.checkInvaderCollision(inv);
      }
    }
  }

  _playerHit() {
    this.sound.playerHit();
    this.renderer.flash('#ff0000', 10);
    this.particles.emit(
      this.player.x + this.player.w / 2,
      this.player.y + this.player.h / 2,
      '#00ff66',
      20
    );
    this.player.hit();
    this.lives--;

    if (this.lives <= 0) {
      this._triggerGameOver();
    } else {
      this.state = STATE.RESPAWN;
    }
  }

  _triggerGameOver() {
    this.state = STATE.GAME_OVER;
    this.sound.stopBgm();
    this.sound.gameOver();
    // Play game over BGM after SFX
    setTimeout(() => this.sound.playBgm('gameover'), 1200);
    if (this.onGameOver) this.onGameOver();
  }

  _checkHighScore() {
    if (this.score > this.highScore) {
      const wasAlreadyNew = this.isNewHighScore;
      this.highScore = this.score;
      this.isNewHighScore = true;
      localStorage.setItem('spaceInvaders_highScore', this.highScore.toString());
      if (!wasAlreadyNew) {
        // First time beating high score this game — play jingle
        this.sound.playBgm('highscore');
        // Resume gameplay BGM after jingle
        setTimeout(() => {
          if (this.state === STATE.PLAYING) {
            this.sound.playBgm('gameplay');
          }
        }, 5000);
      }
      if (this.onHighScoreUpdate) this.onHighScoreUpdate();
    }
  }

  _aabb(a, b) {
    return (
      a.x < b.x + b.w &&
      a.x + a.w > b.x &&
      a.y < b.y + b.h &&
      a.y + a.h > b.y
    );
  }
}
