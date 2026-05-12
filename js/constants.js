// ============================================
// Space Invaders — 定数・設定値
// ============================================

export const CANVAS_WIDTH = 640;
export const CANVAS_HEIGHT = 480;

// Player
export const PLAYER_WIDTH = 40;
export const PLAYER_HEIGHT = 28;
export const PLAYER_SPEED = 4;
export const PLAYER_LIVES = 3;
export const PLAYER_Y = CANVAS_HEIGHT - 50;
export const PLAYER_BULLET_SPEED = 7;

// Invaders
export const INVADER_ROWS = 5;
export const INVADER_COLS = 11;
export const INVADER_PADDING = 16;
export const INVADER_TOP_MARGIN = 60;
export const INVADER_SIZES = {
  A: { w: 24, h: 24 },
  B: { w: 28, h: 24 },
  C: { w: 32, h: 24 },
};
export const INVADER_SCORES = { A: 30, B: 20, C: 10 };
export const INVADER_BASE_SPEED = 1;
export const INVADER_DROP = 16;
export const INVADER_BULLET_SPEED_MIN = 3;
export const INVADER_BULLET_SPEED_MAX = 4;
export const INVADER_MAX_BULLETS = 3;

// UFO
export const UFO_WIDTH = 40;
export const UFO_HEIGHT = 18;
export const UFO_SPEED = 2.5;
export const UFO_SCORES = [50, 100, 150, 300];
export const UFO_MIN_INTERVAL = 15000; // ms
export const UFO_MAX_INTERVAL = 25000;

// Barriers
export const BARRIER_COUNT = 4;
export const BARRIER_WIDTH = 56;
export const BARRIER_HEIGHT = 40;
export const BARRIER_Y = CANVAS_HEIGHT - 110;
export const BARRIER_BLOCK_SIZE = 4; // each block is 4x4 px

// Stage difficulty
export const STAGE_CONFIG = [
  null, // index 0 unused
  { speedMul: 1.0, bulletSpeed: 3, fireInterval: 2000, startRowOffset: 0 },
  { speedMul: 1.2, bulletSpeed: 3, fireInterval: 1800, startRowOffset: 1 },
  { speedMul: 1.4, bulletSpeed: 3.5, fireInterval: 1500, startRowOffset: 1 },
  { speedMul: 1.6, bulletSpeed: 4, fireInterval: 1200, startRowOffset: 2 },
  { speedMul: 1.8, bulletSpeed: 4.5, fireInterval: 1000, startRowOffset: 2 },
];

// Colors
export const COLORS = {
  bg: '#000000',
  player: '#00ff66',
  invaderA: '#ff4466',
  invaderB: '#44ff88',
  invaderC: '#4488ff',
  ufo: '#ff2244',
  playerBullet: '#ffffff',
  enemyBullet: '#ff8844',
  barrier: '#00cc88',
  text: '#ffffff',
  score: '#ffcc00',
  ground: '#00ff66',
};

// Game states
export const STATE = {
  TITLE: 'title',
  PLAYING: 'playing',
  PAUSED: 'paused',
  STAGE_CLEAR: 'stageClear',
  GAME_OVER: 'gameOver',
  RESPAWN: 'respawn',
};
