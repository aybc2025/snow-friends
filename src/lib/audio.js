// Sound effects synthesised with WebAudio: no audio files, no network. Soft, short, never harsh.
let ctx = null;

function context() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  try { ctx = new AC(); } catch (_) { ctx = null; }
  return ctx;
}

/** Browsers start audio suspended until a tap; call this from a pointer handler. */
export function unlockAudio() { const c = context(); if (c && c.state === 'suspended') c.resume().catch(() => {}); }

function note(c, freq, start, dur, { type = 'sine', gain = 0.16, slide = 0 } = {}) {
  const o = c.createOscillator(); const g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, start);
  if (slide) o.frequency.exponentialRampToValueAtTime(freq * slide, start + dur);
  g.gain.setValueAtTime(0.0001, start); g.gain.exponentialRampToValueAtTime(gain, start + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  o.connect(g).connect(c.destination); o.start(start); o.stop(start + dur + 0.05);
}

const SOUNDS = {
  tap: (c, t) => note(c, 660, t, 0.09, { gain: 0.1 }),
  place: (c, t) => { note(c, 523, t, 0.12); note(c, 784, t + 0.08, 0.2); },
  flip: (c, t) => note(c, 420, t, 0.12, { type: 'triangle', slide: 1.5, gain: 0.1 }),
  match: (c, t) => { note(c, 784, t, 0.16); note(c, 1047, t + 0.1, 0.3); },
  sparkle: (c, t) => [1319, 1568, 1976, 2349].forEach((f, i) => note(c, f, t + i * 0.06, 0.18, { gain: 0.07 })),
  win: (c, t) => [523, 659, 784, 1047, 1319].forEach((f, i) => note(c, f, t + i * 0.1, 0.34, { gain: 0.13 })),
  pop: (c, t) => note(c, 300, t, 0.1, { type: 'triangle', slide: 1.8, gain: 0.1 }),
};

export function playSound(name) {
  const c = context(); const s = SOUNDS[name];
  if (!c || !s) return;
  if (c.state === 'suspended') c.resume().catch(() => {});
  try { s(c, c.currentTime + 0.01); } catch (_) { /* audio is optional */ }
}
