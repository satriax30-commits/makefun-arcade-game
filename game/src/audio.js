// audio.js — all sound is synthesized live with WebAudio: no audio files,
// no network, just short oscillator blips shaped by tiny envelopes.
// The synth stays silent until the player first interacts (browser rule),
// then every game event gets its own little voice.
export function createSoundBank() {
  let audioContext = null;
  let muted = false;

  function ensureContext() {
    if (audioContext) return audioContext;
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    audioContext = new AudioCtor();
    return audioContext;
  }

  function playTone(startFreq, endFreq, duration, wave, volume) {
    if (muted) return;
    const ctx = ensureContext();
    if (!ctx || ctx.state === 'suspended') return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(1, endFreq), now + duration);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playCatch(combo) {
    const step = Math.min(combo, 12);
    playTone(520 + step * 28, 780 + step * 28, 0.09, 'sine', 0.16);
  }

  function playGold() {
    playTone(880, 1760, 0.22, 'triangle', 0.18);
    playTone(1320, 1980, 0.18, 'sine', 0.10);
  }

  function playBomb() {
    playTone(220, 42, 0.35, 'sawtooth', 0.22);
  }

  function playGraze() {
    playTone(1400, 1900, 0.05, 'sine', 0.07);
  }

  function playDash() {
    playTone(300, 900, 0.12, 'square', 0.06);
  }

  function playWaveClear() {
    [523, 659, 784, 1046].forEach((freq, i) => {
      setTimeout(() => playTone(freq, freq, 0.14, 'triangle', 0.14), i * 90);
    });
  }

  function playGameOver() {
    [392, 330, 262, 196].forEach((freq, i) => {
      setTimeout(() => playTone(freq, freq * 0.94, 0.28, 'triangle', 0.16), i * 160);
    });
  }

  function playPowerup() {
    playTone(660, 990, 0.12, 'sine', 0.14);
    setTimeout(() => playTone(990, 1320, 0.12, 'sine', 0.12), 90);
  }

  return {
    unlock() { ensureContext(); },
    toggleMute() { muted = !muted; return muted; },
    isMuted() { return muted; },
    playCatch,
    playGold,
    playBomb,
    playGraze,
    playDash,
    playWaveClear,
    playGameOver,
    playPowerup,
  };
}
