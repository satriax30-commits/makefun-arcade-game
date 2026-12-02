// world.js — the game itself: state, update, collisions, scoring.
// It knows nothing about pixels or sound effects; it reports events
// (caught, grazed, bombed, wave cleared, game over) and the renderer and
// the sound bank turn those events into pictures and noise.
import { EMBER_COLORS, GAME_CONFIG } from './config.js';

export const WORLD_PHASES = {
  title: 'title',
  playing: 'playing',
  gameover: 'gameover',
};

export function createWorld(seed) {
  const state = {
    phase: WORLD_PHASES.title,
    score: 0,
    bestCombo: 0,
    combo: 0,
    lives: GAME_CONFIG.maxLives,
    wave: 1,
    waveCaught: 0,
    waveQuota: GAME_CONFIG.emberQuotaBase,
    caughtTotal: 0,
    missedTotal: 0,
    grazes: 0,
    playerX: GAME_CONFIG.playerStartX,
    playerVX: 0,
    dashTime: 0,
    dashCooldown: 0,
    wideNetTime: 0,
    slowFallTime: 0,
    shake: 0,
    banner: '',
    bannerTime: 0,
    time: 0,
    embers: [],
    particles: [],
    floats: [],
    seed,
  };

  function waveQuotaFor(wave) {
    return GAME_CONFIG.emberQuotaBase + (wave - 1) * GAME_CONFIG.emberQuotaPerWave;
  }

  function resetRun() {
    state.score = 0;
    state.combo = 0;
    state.bestCombo = 0;
    state.lives = GAME_CONFIG.maxLives;
    state.wave = 1;
    state.waveCaught = 0;
    state.waveQuota = waveQuotaFor(1);
    state.caughtTotal = 0;
    state.missedTotal = 0;
    state.grazes = 0;
    state.playerX = GAME_CONFIG.playerStartX;
    state.dashTime = 0;
    state.dashCooldown = 0;
    state.wideNetTime = 0;
    state.slowFallTime = 0;
    state.embers = [];
    state.particles = [];
    state.floats = [];
    state.banner = 'WAVE 1 — RAIN';
    state.bannerTime = 2.2;
    state.phase = WORLD_PHASES.playing;
  }

  function netWidth() {
    return state.wideNetTime > 0 ? GAME_CONFIG.netWidthWide : GAME_CONFIG.netWidth;
  }

  function addFloat(x, y, text, color) {
    state.floats.push({ x, y, text, color, life: 0.9 });
  }

  function burstParticles(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + state.time;
      const speed = 60 + (i % 5) * 26;
      state.particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 40,
        life: 0.55,
        color,
        size: 3 + (i % 3),
      });
    }
  }

  function scoreFor(kind) {
    const base = GAME_CONFIG.points[kind] || GAME_CONFIG.points.amber;
    const multiplier = 1 + Math.min(state.combo, GAME_CONFIG.comboCap) * 0.25;
    const dashBonus = state.dashTime > 0 ? 2 : 1;
    return Math.round(base * multiplier) * dashBonus;
  }

  function catchEmber(ember, events) {
    state.combo += 1;
    state.bestCombo = Math.max(state.bestCombo, state.combo);
    state.caughtTotal += 1;
    state.waveCaught += 1;
    const gained = scoreFor(ember.kind);
    state.score += gained;
    const color = EMBER_COLORS[ember.kind].core;
    burstParticles(ember.x, ember.y, color, ember.kind === 'gold' ? 18 : 10);
    addFloat(ember.x, ember.y - 14, `+${gained}`, color);
    if (ember.kind === 'gold') events.push('gold');
    else events.push('catch');
    if (ember.kind === 'powerup') {
      if (ember.power === 'wide') {
        state.wideNetTime = GAME_CONFIG.wideNetSeconds;
        addFloat(state.playerX, GAME_CONFIG.playerY - 70, 'WIDE NET!', '#7cf2c7');
      } else {
        state.slowFallTime = GAME_CONFIG.slowFallSeconds;
        addFloat(state.playerX, GAME_CONFIG.playerY - 70, 'SLOW FALL!', '#7cf2c7');
      }
      events.push('powerup');
    }
    if (state.waveCaught >= state.waveQuota) {
      state.score += GAME_CONFIG.waveClearBonus;
      state.wave += 1;
      state.waveCaught = 0;
      state.waveQuota = waveQuotaFor(state.wave);
      state.embers = state.embers.filter((e) => e.kind === 'bomb');
      state.banner = `WAVE ${state.wave} CLEAR  +${GAME_CONFIG.waveClearBonus}`;
      state.bannerTime = 2.4;
      events.push('waveclear');
    }
  }

  function hitBomb(ember, events) {
    state.lives -= 1;
    state.combo = 0;
    state.shake = 10;
    burstParticles(ember.x, ember.y, '#ff4d2e', 26);
    addFloat(ember.x, ember.y - 14, 'OUCH!', '#ff6b5e');
    events.push('bomb');
    if (state.lives <= 0) {
      state.lives = 0;
      state.phase = WORLD_PHASES.gameover;
      events.push('gameover');
    }
  }

  function missEmber(ember, events) {
    state.missedTotal += 1;
    if (ember.kind !== 'bomb') {
      if (state.combo >= 4) addFloat(ember.x, GAME_CONFIG.groundY - 8, 'COMBO LOST', '#9aa3b2');
      state.combo = 0;
      events.push('miss');
    }
  }

  function updatePlayer(input, dt) {
    const direction = input.steerDirection();
    state.dashCooldown = Math.max(0, state.dashCooldown - dt);
    if (input.consumeDash() && state.dashCooldown <= 0 && state.phase === WORLD_PHASES.playing) {
      state.dashTime = GAME_CONFIG.playerDashTime;
      state.dashCooldown = GAME_CONFIG.playerDashCooldown;
    }
    state.dashTime = Math.max(0, state.dashTime - dt);
    const speed = state.dashTime > 0 ? GAME_CONFIG.playerDashSpeed : GAME_CONFIG.playerSpeed;
    if (direction !== 0) {
      state.playerX += direction * speed * dt;
      state.playerVX = direction * speed;
    } else if (input.hasMouse()) {
      const target = input.mouseX();
      const diff = target - state.playerX;
      state.playerX += diff * Math.min(1, dt * 14);
      state.playerVX = diff * 10;
    } else {
      state.playerVX = 0;
    }
    const half = netWidth() / 2;
    state.playerX = Math.max(half, Math.min(GAME_CONFIG.width - half, state.playerX));
  }

  function updateEmbers(dt, events) {
    const slow = state.slowFallTime > 0 ? 0.55 : 1;
    const netTop = GAME_CONFIG.playerY - 26;
    const half = netWidth() / 2;
    for (const ember of state.embers) {
      ember.wobble += ember.wobbleSpeed * dt;
      ember.y += ember.vy * slow * dt;
      ember.x += ember.vx * dt + Math.sin(ember.wobble) * 14 * dt;
      if (ember.x < 16 || ember.x > GAME_CONFIG.width - 16) ember.vx *= -1;
      const inNetX = Math.abs(ember.x - state.playerX) <= half + ember.radius * 0.4;
      const atNetY = ember.y >= netTop - 6 && ember.y <= GAME_CONFIG.playerY + 30;
      if (atNetY && inNetX && !ember.caught) {
        ember.caught = true;
        if (ember.kind === 'bomb') hitBomb(ember, events);
        else catchEmber(ember, events);
        continue;
      }
      if (!ember.grazed && !ember.caught && ember.kind !== 'bomb'
        && ember.y > netTop - 40 && ember.y < netTop + 10
        && Math.abs(ember.x - state.playerX) > half
        && Math.abs(ember.x - state.playerX) <= half + GAME_CONFIG.grazeRadius) {
        ember.grazed = true;
        state.grazes += 1;
        state.score += GAME_CONFIG.grazePoints;
        addFloat(ember.x, ember.y - 10, `GRAZE +${GAME_CONFIG.grazePoints}`, '#9fd8ff');
        events.push('graze');
      }
      if (ember.y > GAME_CONFIG.groundY + 10 && !ember.caught) {
        ember.caught = true;
        missEmber(ember, events);
      }
    }
    state.embers = state.embers.filter((ember) => !ember.caught);
  }

  function updateParticles(dt) {
    for (const p of state.particles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 260 * dt;
      p.life -= dt;
    }
    state.particles = state.particles.filter((p) => p.life > 0);
    for (const f of state.floats) {
      f.y -= 44 * dt;
      f.life -= dt;
    }
    state.floats = state.floats.filter((f) => f.life > 0);
  }

  function update(input, spawned, dt) {
    if (state.phase !== WORLD_PHASES.playing) return [];
    const events = [];
    state.time += dt;
    state.wideNetTime = Math.max(0, state.wideNetTime - dt);
    state.slowFallTime = Math.max(0, state.slowFallTime - dt);
    state.bannerTime = Math.max(0, state.bannerTime - dt);
    state.shake = Math.max(0, state.shake - dt * 26);
    updatePlayer(input, dt);
    state.embers.push(...spawned);
    updateEmbers(dt, events);
    updateParticles(dt);
    return events;
  }

  return {
    state,
    resetRun,
    netWidth,
    update,
    waveQuotaFor,
  };
}
