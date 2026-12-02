// main.js — boot and the game loop. It wires the modules together:
// input feeds the world, the spawner feeds the world, the world reports
// events, the sound bank plays them, the renderer draws the frame.
// A ?shot= name in the URL freezes a staged scene instead of playing,
// so screenshots are reproducible.
import { GAME_CONFIG } from './config.js';
import { createSoundBank } from './audio.js';
import { createInput } from './input.js';
import { createSpawner } from './spawner.js';
import { createWorld, WORLD_PHASES } from './world.js';
import { renderGame } from './render.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const statusLine = document.getElementById('status');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seed = Number(params.get('seed') || '20261201') >>> 0;

canvas.width = GAME_CONFIG.width;
canvas.height = GAME_CONFIG.height;

const sound = createSoundBank();
const input = createInput(canvas);
const spawner = createSpawner(seed);
const world = createWorld(seed);
const state = world.state;

// Small read-only hook for automated play-testing: the game itself never
// reads this, it only lets a test driver inspect the live state.
window.__emberfall = { state, world };

let frozenShot = false;
if (shotName) {
  frozenShot = applyShot(world, shotName, seed);
  if (frozenShot) {
    spawner.pickPatternForWave(state.wave);
    renderGame(ctx, world);
  }
}

function announceStatus() {
  if (!statusLine) return;
  if (state.phase === WORLD_PHASES.playing) {
    statusLine.textContent = `Score ${state.score}, wave ${state.wave}, ${state.lives} lives, combo ${state.combo}.`;
  } else if (state.phase === WORLD_PHASES.gameover) {
    statusLine.textContent = `Game over. Final score ${state.score}, reached wave ${state.wave}.`;
  }
}

function handleEvents(events) {
  for (const event of events) {
    if (event === 'catch') sound.playCatch(state.combo);
    else if (event === 'gold') sound.playGold();
    else if (event === 'bomb') sound.playBomb();
    else if (event === 'graze') sound.playGraze();
    else if (event === 'powerup') sound.playPowerup();
    else if (event === 'waveclear') {
      sound.playWaveClear();
      spawner.pickPatternForWave(state.wave);
      state.banner = `WAVE ${state.wave} — ${spawner.patternName().toUpperCase()}`;
      state.bannerTime = 2.2;
    } else if (event === 'gameover') sound.playGameOver();
  }
  if (events.length > 0) announceStatus();
}

function startRun() {
  sound.unlock();
  spawner.pickPatternForWave(1);
  world.resetRun();
  announceStatus();
}

function step(dt) {
  if (state.phase === WORLD_PHASES.title) {
    if (input.consumeClick() || input.consumeAnyKey()) startRun();
    return;
  }
  if (state.phase === WORLD_PHASES.gameover) {
    if (input.consumeRestart() || input.consumeClick()) startRun();
    return;
  }
  if (input.isPressed('p')) return;
  const spawned = spawner.update(state.wave, dt);
  const events = world.update(input, spawned, dt);
  handleEvents(events);
}

let lastTime = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  if (!frozenShot) step(dt);
  renderGame(ctx, world);
  requestAnimationFrame(frame);
}

spawner.pickPatternForWave(1);
announceStatus();
requestAnimationFrame(frame);

// Keep the canvas crisp on any window: the page CSS stretches it, the
// logical resolution stays 960x640, and the input maps pointer positions
// back through the same scale.
window.addEventListener('resize', () => {
  canvas.width = GAME_CONFIG.width;
  canvas.height = GAME_CONFIG.height;
});
