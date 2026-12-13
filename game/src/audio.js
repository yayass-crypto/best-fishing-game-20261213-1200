// Original WebAudio blips — no samples, no network. One job: sound.
let ctx = null, muted = false;
export function setMuted(m) { muted = m; }
export function isMuted() { return muted; }
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', gain = 0.12, slide = 0, delay = 0) {
  if (muted) return;
  const c = ac(); if (!c) return;
  const t = c.currentTime + delay;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + 0.02);
}
export const sfx = {
  cast:   () => tone(620, 0.28, 'sine', 0.07, -420),
  splash: () => { tone(240, 0.18, 'triangle', 0.1, -120); tone(480, 0.12, 'sine', 0.05, -260, 0.05); },
  bite:   () => { tone(880, 0.1, 'square', 0.06); tone(1174, 0.14, 'square', 0.06, 0, 0.1); },
  hook:   () => tone(392, 0.16, 'triangle', 0.12, 300),
  reel:   () => tone(180, 0.06, 'sawtooth', 0.025, 40),
  snap:   () => tone(1400, 0.2, 'sawtooth', 0.08, -1100),
  catch:  () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.22, 'triangle', 0.11, 0, i * 0.09)),
  coin:   () => { tone(1568, 0.1, 'square', 0.05); tone(2093, 0.18, 'square', 0.05, 0, 0.08); },
  buy:    () => [784, 988].forEach((f, i) => tone(f, 0.14, 'triangle', 0.09, 0, i * 0.08)),
  deny:   () => tone(196, 0.2, 'square', 0.06, -40),
  day:    () => [392, 523, 659].forEach((f, i) => tone(f, 0.3, 'sine', 0.1, 0, i * 0.13)),
};
