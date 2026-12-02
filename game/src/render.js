// render.js — everything the player ever sees, drawn on one canvas.
// Night sky, moon, hills, the lantern-keeper with his woven net, glowing
// embers, cinder-bombs, particles, and the HUD: score on top, lantern
// lives in the corner, wave number, combo meter, banners, title screen
// and the game-over screen with the final score.
import { EMBER_COLORS, GAME_CONFIG } from './config.js';

const STARS = [];
for (let i = 0; i < 90; i++) {
  const x = ((i * 137.5) % 960 + 960) % 960;
  const y = ((i * 89.3) % 300 + 300) % 300;
  STARS.push({ x, y, r: 0.6 + (i % 3) * 0.5, tw: (i % 5) * 0.7 });
}

function drawSky(ctx, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, GAME_CONFIG.height);
  sky.addColorStop(0, '#0b1026');
  sky.addColorStop(0.55, '#1b2a4a');
  sky.addColorStop(0.85, '#3a2b4d');
  sky.addColorStop(1, '#241a33');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, GAME_CONFIG.width, GAME_CONFIG.height);
  for (const star of STARS) {
    const alpha = 0.35 + 0.4 * Math.abs(Math.sin(time * 0.8 + star.tw));
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#e8f0ff';
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#f5e9c8';
  ctx.beginPath();
  ctx.arc(822, 92, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8d9a8';
  ctx.beginPath();
  ctx.arc(808, 82, 9, 0, Math.PI * 2);
  ctx.arc(836, 104, 6, 0, Math.PI * 2);
  ctx.arc(828, 76, 5, 0, Math.PI * 2);
  ctx.fill();
}

function drawHills(ctx) {
  ctx.fillStyle = '#16243a';
  ctx.beginPath();
  ctx.moveTo(0, 520);
  ctx.quadraticCurveTo(240, 452, 480, 512);
  ctx.quadraticCurveTo(720, 566, 960, 500);
  ctx.lineTo(960, GAME_CONFIG.height);
  ctx.lineTo(0, GAME_CONFIG.height);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#101a2c';
  ctx.beginPath();
  ctx.moveTo(0, 560);
  ctx.quadraticCurveTo(300, 516, 620, 556);
  ctx.quadraticCurveTo(820, 580, 960, 548);
  ctx.lineTo(960, GAME_CONFIG.height);
  ctx.lineTo(0, GAME_CONFIG.height);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#0c1424';
  ctx.fillRect(0, GAME_CONFIG.groundY, GAME_CONFIG.width, GAME_CONFIG.height - GAME_CONFIG.groundY);
  ctx.fillStyle = '#2c3a55';
  ctx.fillRect(0, GAME_CONFIG.groundY, GAME_CONFIG.width, 3);
}

function drawLanternKeeper(ctx, world, time) {
  const x = world.state.playerX;
  const y = GAME_CONFIG.playerY;
  const bob = Math.sin(time * 6) * 2;
  const dashing = world.state.dashTime > 0;
  ctx.save();
  if (dashing) {
    ctx.globalAlpha = 0.85;
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.ellipse(x - Math.sign(world.state.playerVX || 1) * 52, y - 18, 34, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  // Cloak body
  ctx.fillStyle = '#2e6f5e';
  ctx.beginPath();
  ctx.moveTo(x - 20, y + 36);
  ctx.quadraticCurveTo(x - 24, y - 6, x - 10, y - 14);
  ctx.lineTo(x + 10, y - 14);
  ctx.quadraticCurveTo(x + 24, y - 6, x + 20, y + 36);
  ctx.closePath();
  ctx.fill();
  // Hooded head with warm face glow
  ctx.fillStyle = '#1d4a3f';
  ctx.beginPath();
  ctx.arc(x, y - 26, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffe9b0';
  ctx.beginPath();
  ctx.arc(x, y - 24, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1d4a3f';
  ctx.beginPath();
  ctx.arc(x - 3, y - 26, 3, 0, Math.PI * 2);
  ctx.arc(x + 4, y - 26, 3, 0, Math.PI * 2);
  ctx.fill();
  // Woven net held overhead
  const netW = world.netWidth();
  ctx.strokeStyle = '#d9a05b';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x - netW / 2, y - 52);
  ctx.quadraticCurveTo(x, y - 78, x + netW / 2, y - 52);
  ctx.stroke();
  ctx.strokeStyle = '#f2c078';
  ctx.lineWidth = 2;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(x + (i * netW) / 5, y - 52 - Math.abs(i) * 2);
    ctx.quadraticCurveTo(x + (i * netW) / 6, y - 66, x, y - 40);
    ctx.stroke();
  }
  // Little lantern swinging at the belt
  const swing = Math.sin(time * 3.2) * 5;
  ctx.strokeStyle = '#8a6d3b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 16, y + 8);
  ctx.lineTo(x + 20 + swing, y + 22);
  ctx.stroke();
  ctx.fillStyle = '#ffb703';
  ctx.beginPath();
  ctx.arc(x + 20 + swing, y + 30 + bob * 0.3, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff3b0';
  ctx.beginPath();
  ctx.arc(x + 20 + swing, y + 30 + bob * 0.3, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawEmber(ctx, ember, time) {
  const colors = EMBER_COLORS[ember.kind] || EMBER_COLORS.amber;
  const flicker = 0.75 + 0.25 * Math.sin(time * 9 + ember.wobble * 3);
  ctx.save();
  ctx.globalAlpha = 0.35 * flicker;
  ctx.fillStyle = colors.glow;
  ctx.beginPath();
  ctx.arc(ember.x, ember.y, ember.radius * 2.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  if (ember.kind === 'bomb') {
    ctx.fillStyle = colors.core;
    ctx.beginPath();
    ctx.arc(ember.x, ember.y, ember.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = colors.glow;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(ember.x, ember.y, ember.radius - 4, 0, Math.PI * 2);
    ctx.stroke();
    const spark = time * 12 + ember.wobble;
    ctx.fillStyle = '#ffd60a';
    ctx.beginPath();
    ctx.arc(ember.x + Math.cos(spark) * (ember.radius + 3), ember.y - ember.radius - 4 + Math.sin(spark) * 3, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('!', ember.x, ember.y + 1);
  } else if (ember.kind === 'powerup') {
    ctx.fillStyle = '#7cf2c7';
    ctx.beginPath();
    ctx.arc(ember.x, ember.y, ember.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0b1026';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(ember.power === 'wide' ? 'W' : 'S', ember.x, ember.y + 1);
  } else {
    ctx.fillStyle = colors.core;
    ctx.beginPath();
    ctx.ellipse(ember.x, ember.y, ember.radius * 0.8, ember.radius * 1.15, Math.sin(ember.wobble) * 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(ember.x - 3, ember.y - 4, 3, 0, Math.PI * 2);
    ctx.fill();
    if (ember.kind === 'gold') {
      ctx.strokeStyle = colors.glow;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(ember.x, ember.y, ember.radius + 5, time * 2, time * 2 + Math.PI * 1.4);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawHud(ctx, world) {
  const s = world.state;
  ctx.save();
  ctx.textBaseline = 'alphabetic';
  // Score, dead centre on top
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(11,16,38,0.55)';
  ctx.fillRect(360, 8, 240, 46);
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('S C O R E', 480, 26);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText(String(s.score).padStart(6, '0'), 480, 50);
  // Lives as lanterns, top-left corner
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('LIVES', 20, 26);
  for (let i = 0; i < GAME_CONFIG.maxLives; i++) {
    const lx = 28 + i * 30;
    const lit = i < s.lives;
    ctx.fillStyle = lit ? '#ffb703' : '#3a4358';
    ctx.beginPath();
    ctx.arc(lx, 44, 9, 0, Math.PI * 2);
    ctx.fill();
    if (lit) {
      ctx.fillStyle = '#fff3b0';
      ctx.beginPath();
      ctx.arc(lx, 44, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Wave number, top-right corner
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('WAVE', 940, 26);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText(String(s.wave), 940, 50);
  ctx.fillStyle = '#9aa3b2';
  ctx.font = '12px sans-serif';
  ctx.fillText(`caught ${s.waveCaught}/${s.waveQuota}`, 940, 68);
  // Combo meter under the score
  if (s.combo >= 2) {
    const mult = (1 + Math.min(s.combo, GAME_CONFIG.comboCap) * 0.25).toFixed(2).replace(/\.?0+$/, '');
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ff6b9d';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText(`COMBO x${s.combo}  (${mult}x)`, 480, 78);
  }
  // Dash cooldown + powerup timers, bottom-left
  ctx.textAlign = 'left';
  ctx.fillStyle = '#9aa3b2';
  ctx.font = '12px sans-serif';
  const dashReady = s.dashCooldown <= 0;
  ctx.fillText(dashReady ? 'DASH ready  [SPACE / CLICK]' : 'DASH recharging...', 20, GAME_CONFIG.height - 14);
  if (s.wideNetTime > 0) {
    ctx.fillStyle = '#7cf2c7';
    ctx.fillText(`WIDE NET ${Math.ceil(s.wideNetTime)}s`, 20, GAME_CONFIG.height - 32);
  }
  if (s.slowFallTime > 0) {
    ctx.fillStyle = '#7cf2c7';
    ctx.fillText(`SLOW FALL ${Math.ceil(s.slowFallTime)}s`, 150, GAME_CONFIG.height - 32);
  }
  // Wave banner
  if (s.bannerTime > 0 && s.banner) {
    ctx.globalAlpha = Math.min(1, s.bannerTime);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff3b0';
    ctx.font = 'bold 34px sans-serif';
    ctx.fillText(s.banner, 480, 190);
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

function drawParticles(ctx, world) {
  for (const p of world.state.particles) {
    ctx.globalAlpha = Math.max(0, p.life / 0.55);
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = 'center';
  ctx.font = 'bold 15px sans-serif';
  for (const f of world.state.floats) {
    ctx.globalAlpha = Math.max(0, f.life / 0.9);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;
}

function drawTitle(ctx, world) {
  ctx.save();
  ctx.fillStyle = 'rgba(8,12,30,0.62)';
  ctx.fillRect(0, 0, GAME_CONFIG.width, GAME_CONFIG.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 58px sans-serif';
  ctx.fillText('EMBERFALL', 480, 190);
  ctx.fillStyle = '#ff6b9d';
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText('H A R V E S T', 480, 234);
  ctx.fillStyle = '#e8f0ff';
  ctx.font = '18px sans-serif';
  ctx.fillText('Catch the falling star-embers in your net. Dodge the cinder-bombs.', 480, 292);
  ctx.fillText('Golden embers pay 50 — but they fall wild. Near misses pay GRAZE points.', 480, 320);
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 17px sans-serif';
  ctx.fillText('MOVE  ← →  or  A / D  or  MOUSE      DASH  SPACE / CLICK', 480, 372);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('Press ENTER or CLICK to begin', 480, 424);
  ctx.fillStyle = '#9aa3b2';
  ctx.font = '14px sans-serif';
  ctx.fillText('3 lanterns stand between you and the dark. Chain catches to grow your combo.', 480, 462);
  ctx.restore();
}

function drawGameOver(ctx, world) {
  const s = world.state;
  ctx.save();
  ctx.fillStyle = 'rgba(8,12,30,0.72)';
  ctx.fillRect(0, 0, GAME_CONFIG.width, GAME_CONFIG.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ff6b5e';
  ctx.font = 'bold 52px sans-serif';
  ctx.fillText('GAME OVER', 480, 180);
  ctx.fillStyle = '#e8f0ff';
  ctx.font = '18px sans-serif';
  ctx.fillText('The last lantern has gone out. The embers drift on without you.', 480, 222);
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText('FINAL SCORE', 480, 282);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 56px sans-serif';
  ctx.fillText(String(s.score).padStart(6, '0'), 480, 342);
  ctx.fillStyle = '#e8f0ff';
  ctx.font = '19px sans-serif';
  ctx.fillText(`Wave reached: ${s.wave}    Embers caught: ${s.caughtTotal}    Best combo: x${s.bestCombo}    Grazes: ${s.grazes}`, 480, 392);
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('Press R or CLICK to play again', 480, 448);
  ctx.restore();
}

export function renderGame(ctx, world) {
  const s = world.state;
  ctx.save();
  if (s.shake > 0) {
    ctx.translate((Math.random() - 0.5) * s.shake, (Math.random() - 0.5) * s.shake);
  }
  drawSky(ctx, s.time);
  drawHills(ctx);
  for (const ember of s.embers) drawEmber(ctx, ember, s.time);
  drawLanternKeeper(ctx, world, s.time);
  drawParticles(ctx, world);
  drawHud(ctx, world);
  if (s.phase === 'title') drawTitle(ctx, world);
  if (s.phase === 'gameover') drawGameOver(ctx, world);
  ctx.restore();
}
