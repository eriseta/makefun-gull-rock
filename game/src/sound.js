// sound.js — tiny synthesized sounds, made with WebAudio at the moment they are needed: a soft
// click for the mouse, a pop when an object is taken, a low thunk for the cabinet, and a warm
// chime when the lamp catches. No audio files, nothing to load, and silence until the player's
// first click (browsers will not start an AudioContext before one).

let context = null;

function ac() {
  if (typeof window === 'undefined' || !window.AudioContext) return null;
  if (!context) {
    try { context = new window.AudioContext(); } catch { return null; }
  }
  if (context.state === 'suspended') context.resume().catch(() => {});
  return context;
}

function tone(freq, seconds, type = 'sine', gainPeak = 0.08, when = 0) {
  const a = ac();
  if (!a) return;
  const t0 = a.currentTime + when;
  const osc = a.createOscillator();
  const gain = a.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(gainPeak, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + seconds);
  osc.connect(gain).connect(a.destination);
  osc.start(t0);
  osc.stop(t0 + seconds + 0.05);
}

export const sfx = {
  click() { tone(660, 0.06, 'triangle', 0.05); },
  take() { tone(520, 0.09, 'sine', 0.09); tone(780, 0.12, 'sine', 0.08, 0.06); },
  thunk() { tone(140, 0.16, 'sine', 0.14); tone(90, 0.2, 'sine', 0.1, 0.02); },
  pour() { tone(300, 0.3, 'sawtooth', 0.02); tone(340, 0.3, 'sawtooth', 0.02, 0.12); },
  strike() { tone(1800, 0.05, 'square', 0.05); tone(240, 0.4, 'sine', 0.1, 0.05); },
  chime() { tone(523, 0.7, 'sine', 0.08); tone(784, 0.9, 'sine', 0.07, 0.1); tone(1046, 1.1, 'sine', 0.06, 0.2); },
  purr() { tone(70, 0.35, 'sawtooth', 0.03); tone(72, 0.35, 'sawtooth', 0.03, 0.3); },
};
