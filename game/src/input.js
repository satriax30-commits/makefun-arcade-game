// input.js — one place that knows about the keyboard and the mouse.
// The game loop only ever asks this module questions: which way is the
// player steering, did they just dash, did they just click? That keeps
// the world update free of event-listener plumbing.
export function createInput(canvas) {
  const keys = new Set();
  let mouseX = null;
  let mouseActive = false;
  let dashQueued = false;
  let clickQueued = false;
  let anyKeyQueued = false;
  let restartQueued = false;

  function keyName(event) {
    return event.key.length === 1 ? event.key.toLowerCase() : event.key;
  }

  window.addEventListener('keydown', (event) => {
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '].includes(event.key)) {
      event.preventDefault();
    }
    keys.add(keyName(event));
    anyKeyQueued = true;
    if (event.key === ' ' || keyName(event) === 'shift') dashQueued = true;
    if (keyName(event) === 'r') restartQueued = true;
  });
  window.addEventListener('keyup', (event) => {
    keys.delete(keyName(event));
  });
  canvas.addEventListener('pointermove', (event) => {
    const rect = canvas.getBoundingClientRect();
    mouseX = ((event.clientX - rect.left) / rect.width) * 960;
    mouseActive = true;
  });
  canvas.addEventListener('pointerdown', (event) => {
    const rect = canvas.getBoundingClientRect();
    mouseX = ((event.clientX - rect.left) / rect.width) * 960;
    mouseActive = true;
    clickQueued = true;
    dashQueued = true;
  });

  function steerDirection() {
    const left = keys.has('ArrowLeft') || keys.has('a');
    const right = keys.has('ArrowRight') || keys.has('d');
    if (left && !right) return -1;
    if (right && !left) return 1;
    return 0;
  }

  return {
    steerDirection,
    hasMouse() { return mouseActive && mouseX !== null; },
    mouseX() { return mouseX; },
    isPressed(name) { return keys.has(name); },
    consumeDash() {
      const queued = dashQueued;
      dashQueued = false;
      return queued;
    },
    consumeClick() {
      const queued = clickQueued;
      clickQueued = false;
      return queued;
    },
    consumeAnyKey() {
      const queued = anyKeyQueued;
      anyKeyQueued = false;
      return queued;
    },
    consumeRestart() {
      const queued = restartQueued;
      restartQueued = false;
      return queued;
    },
  };
}
