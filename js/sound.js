// ============================================
// Space Invaders — Web Audio API サウンドマネージャー
// ============================================

export class SoundManager {
  constructor() {
    this.ctx = null;
    this.initialized = false;
    this.marchIndex = 0;

    // BGM tracks
    this.bgmTracks = {};
    this.currentBgm = null;
    this.currentBgmName = null;
    this.bgmGain = null;
    this.bgmVolume = 0.4;

    // Preload BGM file paths
    this.bgmPaths = {
      title: 'bgm/title.mp3',
      gameplay: 'bgm/gameplay.mp3',
      gameover: 'bgm/gameover.mp3',
      stageclear: 'bgm/stageclear.mp3',
      highscore: 'bgm/highscore.mp3',
    };

    // Track which BGMs should loop
    this.bgmLoop = {
      title: true,
      gameplay: true,
      gameover: false,
      stageclear: false,
      highscore: false,
    };
  }

  init() {
    if (this.initialized) return;
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.bgmGain = this.ctx.createGain();
      this.bgmGain.gain.setValueAtTime(this.bgmVolume, this.ctx.currentTime);
      this.bgmGain.connect(this.ctx.destination);
      this.initialized = true;
      this._preloadAllBgm();
    } catch (e) {
      console.warn('Web Audio API not available');
    }
  }

  async _preloadAllBgm() {
    const entries = Object.entries(this.bgmPaths);
    for (const [name, path] of entries) {
      try {
        const response = await fetch(path);
        const arrayBuffer = await response.arrayBuffer();
        const audioBuffer = await this.ctx.decodeAudioData(arrayBuffer);
        this.bgmTracks[name] = audioBuffer;
        console.log(`BGM loaded: ${name}`);
      } catch (e) {
        console.warn(`Failed to load BGM: ${name}`, e);
      }
    }
  }

  playBgm(name) {
    if (!this.ctx || !this.bgmTracks[name]) return;

    // Don't restart if already playing the same track
    if (this.currentBgmName === name && this.currentBgm) return;

    this.stopBgm();

    const source = this.ctx.createBufferSource();
    source.buffer = this.bgmTracks[name];
    source.loop = !!this.bgmLoop[name];
    source.connect(this.bgmGain);
    source.start(0);

    this.currentBgm = source;
    this.currentBgmName = name;

    // For non-looping tracks, clean up when done
    if (!source.loop) {
      source.onended = () => {
        if (this.currentBgm === source) {
          this.currentBgm = null;
          this.currentBgmName = null;
        }
      };
    }
  }

  stopBgm() {
    if (this.currentBgm) {
      try {
        this.currentBgm.stop();
      } catch (e) {
        // Already stopped
      }
      this.currentBgm = null;
      this.currentBgmName = null;
    }
  }

  // Fade out BGM over duration (seconds)
  fadeOutBgm(duration = 0.5) {
    if (!this.ctx || !this.currentBgm) return;
    const now = this.ctx.currentTime;
    this.bgmGain.gain.setValueAtTime(this.bgmVolume, now);
    this.bgmGain.gain.linearRampToValueAtTime(0, now + duration);
    const bgmRef = this.currentBgm;
    setTimeout(() => {
      try { bgmRef.stop(); } catch(e) {}
      if (this.currentBgm === bgmRef) {
        this.currentBgm = null;
        this.currentBgmName = null;
      }
      // Reset gain for next play
      this.bgmGain.gain.setValueAtTime(this.bgmVolume, this.ctx.currentTime);
    }, duration * 1000);
  }

  setBgmVolume(vol) {
    this.bgmVolume = vol;
    if (this.bgmGain && this.ctx) {
      this.bgmGain.gain.setValueAtTime(vol, this.ctx.currentTime);
    }
  }

  // Pause all audio (BGM + SFX) — suspends the entire AudioContext
  pauseAll() {
    if (this.ctx && this.ctx.state === 'running') {
      this.ctx.suspend();
    }
  }

  // Resume all audio
  resumeAll() {
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  // ---- SFX (合成音) ----

  _playTone(freq, duration, type = 'square', volume = 0.15, ramp = null) {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
    if (ramp) {
      osc.frequency.linearRampToValueAtTime(ramp, this.ctx.currentTime + duration);
    }
    gain.gain.setValueAtTime(volume, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(this.ctx.currentTime);
    osc.stop(this.ctx.currentTime + duration);
  }

  _playNoise(duration, volume = 0.1) {
    if (!this.ctx) return;
    const bufferSize = this.ctx.sampleRate * duration;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const source = this.ctx.createBufferSource();
    source.buffer = buffer;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(volume, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
    source.connect(gain);
    gain.connect(this.ctx.destination);
    source.start(this.ctx.currentTime);
  }

  coinInsert() {
    this.init();
    // Metallic coin sound: high pitched ping
    this._playTone(1800, 0.08, 'sine', 0.2);
    setTimeout(() => {
      this._playTone(2400, 0.1, 'sine', 0.15);
    }, 60);
    setTimeout(() => {
      this._playTone(3200, 0.15, 'sine', 0.1);
    }, 120);
  }

  shoot() {
    if (!this.ctx) return;
    this._playTone(880, 0.1, 'square', 0.08, 220);
  }

  invaderHit() {
    if (!this.ctx) return;
    this._playNoise(0.12, 0.12);
    this._playTone(200, 0.12, 'square', 0.08, 80);
  }

  ufoSound() {
    if (!this.ctx) return;
    this._playTone(480, 0.15, 'sine', 0.06, 520);
    setTimeout(() => {
      this._playTone(520, 0.15, 'sine', 0.06, 480);
    }, 150);
  }

  ufoHit() {
    if (!this.ctx) return;
    this._playTone(600, 0.2, 'sawtooth', 0.1, 1200);
    this._playNoise(0.2, 0.1);
  }

  playerHit() {
    if (!this.ctx) return;
    this._playTone(150, 0.4, 'sawtooth', 0.15, 40);
    this._playNoise(0.4, 0.15);
  }

  march() {
    if (!this.ctx) return;
    const freqs = [80, 70, 60, 50];
    const f = freqs[this.marchIndex % 4];
    this._playTone(f, 0.08, 'square', 0.1);
    this.marchIndex++;
  }

  gameOver() {
    if (!this.ctx) return;
    const notes = [440, 370, 311, 261, 220, 185, 155, 130];
    notes.forEach((f, i) => {
      setTimeout(() => {
        this._playTone(f, 0.2, 'square', 0.1);
      }, i * 150);
    });
  }
}
