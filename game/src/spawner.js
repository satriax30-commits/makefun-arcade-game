// spawner.js — decides WHAT falls from the sky and WHEN.
// Each wave picks one named pattern (rain, zigzag, streams, burst, spiral)
// and the pattern shapes the whole wave, so waves feel different instead
// of just faster. The spawner only emits ember descriptions; the world
// owns the live entities.
import { GAME_CONFIG, WAVE_PATTERNS } from './config.js';
import { createSeededRandom, randomChance, randomPick, randomRange } from './random.js';

export function createSpawner(seed) {
  const random = createSeededRandom(seed);
  let pattern = 'rain';
  let patternIndex = 0;
  let spawnTimer = 0;
  let burstLeft = 0;
  let spiralAngle = 0;

  function pickPatternForWave(wave) {
    patternIndex = (wave - 1) % WAVE_PATTERNS.length;
    pattern = WAVE_PATTERNS[patternIndex];
    spiralAngle = 0;
    burstLeft = 0;
    spawnTimer = 0.4;
  }

  function rollEmberKind(wave) {
    const bombChance = Math.min(
      GAME_CONFIG.bombChanceBase + (wave - 1) * GAME_CONFIG.bombChancePerWave,
      GAME_CONFIG.bombChanceMax,
    );
    if (randomChance(random, bombChance)) return 'bomb';
    if (randomChance(random, GAME_CONFIG.goldChance)) return 'gold';
    if (randomChance(random, GAME_CONFIG.roseChance)) return 'rose';
    if (randomChance(random, GAME_CONFIG.powerupChance)) return 'powerup';
    return 'amber';
  }

  function baseEmber(wave, x, kind) {
    const speed = Math.min(
      GAME_CONFIG.emberBaseSpeed + (wave - 1) * GAME_CONFIG.emberSpeedPerWave
        + randomRange(random, -12, 42),
      GAME_CONFIG.emberMaxSpeed,
    );
    return {
      kind,
      x,
      y: -24,
      vx: 0,
      vy: speed,
      radius: kind === 'gold' ? 15 : kind === 'bomb' ? 17 : 13,
      wobble: randomRange(random, 0, Math.PI * 2),
      wobbleSpeed: randomRange(random, 1.2, 3.2),
      spin: randomRange(random, -2.4, 2.4),
      caught: false,
      grazed: false,
      power: kind === 'powerup' ? randomPick(random, ['wide', 'slow']) : null,
    };
  }

  function spawnOne(wave) {
    const kind = rollEmberKind(wave);
    return baseEmber(wave, randomRange(random, 40, GAME_CONFIG.width - 40), kind);
  }

  function spawnPattern(wave) {
    const out = [];
    if (pattern === 'rain') {
      out.push(spawnOne(wave));
    } else if (pattern === 'zigzag') {
      const ember = spawnOne(wave);
      ember.vx = randomPick(random, [-70, 70]);
      out.push(ember);
    } else if (pattern === 'streams') {
      const lane = randomPick(random, [180, 480, 780]);
      for (let i = 0; i < 3; i++) {
        const ember = spawnOne(wave);
        ember.x = lane + (i - 1) * 46;
        ember.y = -24 - i * 44;
        out.push(ember);
      }
    } else if (pattern === 'burst') {
      burstLeft = 6;
      for (let i = 0; i < 6; i++) {
        const ember = spawnOne(wave);
        ember.x = 120 + i * 144 + randomRange(random, -20, 20);
        ember.y = -24 - i * 30;
        out.push(ember);
      }
    } else if (pattern === 'spiral') {
      spiralAngle += 0.9;
      const ember = spawnOne(wave);
      ember.x = GAME_CONFIG.width / 2 + Math.sin(spiralAngle) * 320;
      ember.vx = Math.cos(spiralAngle) * 46;
      out.push(ember);
    }
    return out;
  }

  function update(wave, dt) {
    spawnTimer -= dt;
    if (spawnTimer > 0) return [];
    const interval = Math.max(
      GAME_CONFIG.spawnIntervalBase - (wave - 1) * 0.07,
      GAME_CONFIG.spawnIntervalMin,
    );
    spawnTimer = interval * randomRange(random, 0.75, 1.25);
    return spawnPattern(wave);
  }

  return {
    pickPatternForWave,
    update,
    patternName() { return pattern; },
    burstRemaining() { return burstLeft; },
  };
}
