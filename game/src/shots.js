// shots.js — deterministic staged scenes for the screenshots.
// Each named shot freezes the world in one readable moment so the maker
// can capture the exact same frame every time: ?shot=cover, play, storm
// or over, with an optional &seed=. Nothing here runs during normal play.
import { GAME_CONFIG } from './config.js';
import { createSeededRandom, randomRange } from './random.js';

function scatterEmbers(world, random, count, kinds) {
  world.state.embers = [];
  for (let i = 0; i < count; i++) {
    const kind = kinds[i % kinds.length];
    world.state.embers.push({
      kind,
      x: randomRange(random, 50, GAME_CONFIG.width - 50),
      y: randomRange(random, 90, 420),
      vx: randomRange(random, -40, 40),
      vy: randomRange(random, 120, 220),
      radius: kind === 'gold' ? 15 : kind === 'bomb' ? 17 : 13,
      wobble: randomRange(random, 0, Math.PI * 2),
      wobbleSpeed: 2,
      spin: 0,
      caught: false,
      grazed: false,
      power: null,
    });
  }
}

function baseScene(world, score, wave, lives, combo, waveCaught, waveQuota) {
  const s = world.state;
  s.phase = 'playing';
  s.score = score;
  s.wave = wave;
  s.lives = lives;
  s.combo = combo;
  s.bestCombo = Math.max(combo, 6);
  s.waveCaught = waveCaught;
  s.waveQuota = waveQuota;
  s.caughtTotal = waveCaught + (wave - 1) * 12;
  s.grazes = 7;
  s.time = 12.4;
  s.shake = 0;
  s.dashCooldown = 0;
  s.bannerTime = 0;
  s.banner = '';
  s.playerX = 480;
  s.particles = [];
  s.floats = [];
}

export function applyShot(world, name, seed) {
  const random = createSeededRandom(seed || 20261201);
  if (name === 'cover') {
    baseScene(world, 1840, 3, 3, 7, 9, 18);
    world.state.banner = 'WAVE 3 — STREAMS';
    world.state.bannerTime = 99;
    world.state.playerX = 430;
    scatterEmbers(world, random, 14, ['amber', 'rose', 'gold', 'amber', 'bomb']);
    world.state.floats.push({ x: 430, y: 470, text: '+25', color: '#ffd166', life: 0.9 });
    world.state.floats.push({ x: 560, y: 300, text: 'GRAZE +5', color: '#9fd8ff', life: 0.9 });
  } else if (name === 'play') {
    baseScene(world, 4730, 5, 2, 11, 14, 27);
    world.state.banner = 'WAVE 5 — BURST';
    world.state.bannerTime = 99;
    world.state.playerX = 610;
    world.state.wideNetTime = 6;
    scatterEmbers(world, random, 18, ['amber', 'amber', 'rose', 'gold', 'bomb', 'amber']);
    world.state.floats.push({ x: 610, y: 470, text: '+50', color: '#fff3b0', life: 0.9 });
  } else if (name === 'storm') {
    baseScene(world, 12980, 8, 1, 12, 22, 36);
    world.state.banner = 'WAVE 8 — SPIRAL';
    world.state.bannerTime = 99;
    world.state.playerX = 300;
    world.state.slowFallTime = 4;
    scatterEmbers(world, random, 24, ['amber', 'rose', 'gold', 'bomb', 'rose', 'amber', 'bomb']);
    world.state.floats.push({ x: 300, y: 470, text: '+62', color: '#ff6b9d', life: 0.9 });
    world.state.floats.push({ x: 700, y: 200, text: 'COMBO x12!', color: '#ff6b9d', life: 0.9 });
  } else if (name === 'over') {
    baseScene(world, 15840, 9, 0, 0, 24, 39);
    world.state.phase = 'gameover';
    world.state.bestCombo = 14;
    world.state.caughtTotal = 128;
    world.state.grazes = 23;
    scatterEmbers(world, random, 6, ['amber', 'rose']);
  } else {
    return false;
  }
  return true;
}
