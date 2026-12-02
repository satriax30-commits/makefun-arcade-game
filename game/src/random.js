// random.js — a tiny seeded PRNG (mulberry32) plus the helpers the game
// uses whenever it needs a number. Seeding makes the screenshot scenarios
// and the wave layouts reproducible: same seed, same sky.
export function createSeededRandom(seed) {
  let state = seed >>> 0;
  if (state === 0) state = 0x9e3779b9;
  return function nextRandom() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function randomRange(random, min, max) {
  return min + random() * (max - min);
}

export function randomPick(random, list) {
  return list[Math.floor(random() * list.length)];
}

export function randomChance(random, probability) {
  return random() < probability;
}
