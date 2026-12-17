// Tiny sound effects made with the Web Audio API: no audio files needed.
import { getState, save } from "./state.js";

let ctx = null;
function ac() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, start, dur, type = "square", vol = 0.08, slideTo = null) {
  const a = ac();
  if (!a) return;
  const t0 = a.currentTime + start;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t0);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(vol, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(a.destination);
  o.start(t0);
  o.stop(t0 + dur + 0.02);
}

const SOUNDS = {
  click: () => tone(660, 0, 0.05, "square", 0.04),
  run: () => { tone(440, 0, 0.06); tone(550, 0.06, 0.06); },
  success: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.09, 0.16, "square", 0.07)),
  fail: () => { tone(220, 0, 0.18, "sawtooth", 0.06, 140); },
  hint: () => { tone(880, 0, 0.08, "triangle", 0.08); tone(1175, 0.08, 0.12, "triangle", 0.08); },
  levelup: () => [392, 523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.08, 0.2, "triangle", 0.09)),
  hit: () => { tone(160, 0, 0.12, "sawtooth", 0.1, 60); tone(90, 0.05, 0.2, "square", 0.06, 40); },
  badge: () => [784, 988, 1319].forEach((f, i) => tone(f, i * 0.1, 0.25, "sine", 0.1)),
  victory: () => [523, 523, 523, 659, 784, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.13, 0.22, "square", 0.07)),
};

export function play(name) {
  const s = getState();
  if (s && s.muted) return;
  try { SOUNDS[name]?.(); } catch { /* audio not available */ }
}

export function isMuted() { return !!getState()?.muted; }
export function toggleMute() {
  const s = getState();
  if (!s) return false;
  s.muted = !s.muted;
  save();
  return s.muted;
}
