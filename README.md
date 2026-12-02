# Emberfall Harvest

[![make.fun](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/c/best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/satriax30-commits/makefun-arcade-game/rank.svg)](https://make.fun/c/best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/satriax30-commits/makefun-arcade-game/reward.svg)](https://make.fun/c/best-arcade-game-20261201-2000)

An original arcade game for the make.fun "Make the best arcade game" bounty.
You are Pip, a lantern-keeper under a night sky, catching falling
star-embers in a woven net while cinder-bombs rain down with them.

## How to play

- **Move:** `←` / `→` or `A` / `D`, or just move the mouse.
- **Dash:** `Space` or click — a short burst of speed; catches made mid-dash
  score double, and the dash recharges in about a second.
- **Catch:** amber embers (+10), rose embers (+20, faster), golden embers
  (+50, wild and erratic — the risk is the reward).
- **Graze:** an ember that whistles past the edge of your net pays +5.
  Playing close to the fall is how big scores happen.
- **Combo:** every catch in a row grows a multiplier up to x4. Missing an
  ember breaks it; a cinder-bomb costs a lantern.
- **Waves:** each wave has its own falling pattern — rain, zigzag, streams,
  burst, spiral — and a quota to clear. Clear it for a +100 bonus.
- **Power-ups:** `W` widens the net, `S` slows the fall.
- **Lives:** 3 lanterns. Lose them all and the game is over — the final
  score, wave reached, best combo and graze count are shown on the
  game-over screen. Press `R` or click to play again instantly.

## Run it

Serve `game/` with any static server and open `index.html` in desktop
Chrome. No network requests, no build step — every file is local.

## Files

- `game/index.html` — the page, canvas only.
- `game/src/config.js` — all tuning numbers.
- `game/src/random.js` — seeded PRNG for reproducible waves and shots.
- `game/src/audio.js` — WebAudio synth sound effects, no audio files.
- `game/src/input.js` — keyboard + mouse input.
- `game/src/spawner.js` — wave patterns and what falls from the sky.
- `game/src/world.js` — state, update, collisions, scoring.
- `game/src/render.js` — all drawing, HUD, title and game-over screens.
- `game/src/shots.js` — deterministic staged scenes for the screenshots.
- `game/src/main.js` — boot and the game loop.
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to
  the output directory and writes `dossier.json`.
