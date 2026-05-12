// ============================================
// Space Invaders — エントリーポイント & ゲームループ
// ============================================

import { InputManager } from './input.js';
import { SoundManager } from './sound.js';
import { Renderer } from './renderer.js';
import { Game } from './game.js';
import { STATE } from './constants.js';

// --- DOM Elements ---
const canvas = document.getElementById('game-canvas');
const joystick = document.getElementById('joystick-stick');
const fireBtn = document.getElementById('btn-fire');
const startBtn = document.getElementById('btn-start');
const coinSlot = document.getElementById('coin-slot');
const insertCoinText = document.getElementById('insert-coin-text');
const cabinetHeader = document.getElementById('cabinet-header');

// --- Setup ---
const renderer = new Renderer(canvas);
const input = new InputManager();
const sound = new SoundManager();
const game = new Game(renderer, input, sound);

// --- Cabinet Animation Hooks ---

// Joystick movement
input.onKeyDownCallback = (key) => {
  if (key === 'ArrowLeft' || key === 'a' || key === 'A') {
    joystick.classList.add('tilt-left');
    joystick.classList.remove('tilt-right');
  } else if (key === 'ArrowRight' || key === 'd' || key === 'D') {
    joystick.classList.add('tilt-right');
    joystick.classList.remove('tilt-left');
  } else if (key === ' ') {
    fireBtn.classList.add('pressed');
  } else if (key === 'Enter') {
    startBtn.classList.add('pressed');
  }
};

input.onKeyUpCallback = (key) => {
  if (key === 'ArrowLeft' || key === 'a' || key === 'A') {
    joystick.classList.remove('tilt-left');
  } else if (key === 'ArrowRight' || key === 'd' || key === 'D') {
    joystick.classList.remove('tilt-right');
  } else if (key === ' ') {
    fireBtn.classList.remove('pressed');
  } else if (key === 'Enter') {
    setTimeout(() => startBtn.classList.remove('pressed'), 150);
  }
};

// Coin insert animation
game.onCoinInsert = () => {
  coinSlot.classList.add('coin-flash');
  insertCoinText.classList.add('hidden');
  setTimeout(() => {
    coinSlot.classList.remove('coin-flash');
  }, 500);
};

// High score celebration — header neon rainbow
game.onHighScoreUpdate = () => {
  cabinetHeader.classList.add('rainbow');
  setTimeout(() => {
    cabinetHeader.classList.remove('rainbow');
  }, 3000);
};

// Game over — show INSERT COIN again
game.onGameOver = () => {
  setTimeout(() => {
    insertCoinText.classList.remove('hidden');
  }, 1500);
};

// Title state: show INSERT COIN
function updateCabinetUI() {
  if (game.state === STATE.TITLE) {
    insertCoinText.classList.remove('hidden');
  }
}

// --- Game Loop ---
let lastTime = 0;

function gameLoop(timestamp) {
  // Delta time (not used for movement currently, but available)
  const dt = timestamp - lastTime;
  lastTime = timestamp;

  game.update();
  game.draw();
  updateCabinetUI();

  input.clearFrame();
  requestAnimationFrame(gameLoop);
}

// Start
requestAnimationFrame(gameLoop);
