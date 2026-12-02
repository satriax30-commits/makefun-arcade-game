// config.js — every tuning number for Emberfall Harvest lives here.
// Nothing in this file touches the DOM or the canvas; it only describes
// how the game should feel. Change a number here, the whole game retunes.
export const GAME_CONFIG = {
  width: 960,
  height: 640,
  groundY: 592,
  playerStartX: 480,
  playerY: 556,
  playerSpeed: 460,
  playerDashSpeed: 900,
  playerDashTime: 0.32,
  playerDashCooldown: 1.15,
  playerRadius: 34,
  netWidth: 92,
  netWidthWide: 140,
  maxLives: 3,
  emberQuotaBase: 12,
  emberQuotaPerWave: 3,
  emberBaseSpeed: 118,
  emberSpeedPerWave: 14,
  emberMaxSpeed: 330,
  spawnIntervalBase: 0.82,
  spawnIntervalMin: 0.30,
  bombChanceBase: 0.10,
  bombChancePerWave: 0.022,
  bombChanceMax: 0.30,
  goldChance: 0.07,
  roseChance: 0.22,
  powerupChance: 0.05,
  comboCap: 12,
  grazeRadius: 30,
  grazePoints: 5,
  wideNetSeconds: 9,
  slowFallSeconds: 6,
  waveClearBonus: 100,
  points: { amber: 10, rose: 20, gold: 50 },
};

export const EMBER_COLORS = {
  amber: { core: '#ffd166', glow: '#ff9f1c', trail: '#ffb703' },
  rose: { core: '#ff6b9d', glow: '#e5484d', trail: '#ff8fa3' },
  gold: { core: '#fff3b0', glow: '#ffd60a', trail: '#ffe66d' },
  bomb: { core: '#3a3f4a', glow: '#ff4d2e', trail: '#6c757d' },
};

export const WAVE_PATTERNS = ['rain', 'zigzag', 'streams', 'burst', 'spiral'];
