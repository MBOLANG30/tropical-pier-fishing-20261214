// Tiny WebAudio synth: every sound is generated, nothing is loaded.
// A master gain with a mute toggle; the context starts on the first user gesture.

let ctx = null;
let master = null;
let muted = false;

export function audioReady() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.5;
  master.connect(ctx.destination);
}

export function toggleMute() {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.5;
  return muted;
}
export function isMuted() { return muted; }

function tone(freq, dur, type = 'sine', vol = 0.3, slideTo = null, delay = 0) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(gain).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noiseBurst(dur, vol, filterFreq, delay = 0) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = filterFreq;
  const gain = ctx.createGain();
  gain.gain.value = vol;
  src.connect(filter).connect(gain).connect(master);
  src.start(t0);
}

export const sfx = {
  cast()   { noiseBurst(0.35, 0.25, 1800); tone(700, 0.3, 'sine', 0.08, 240); },
  splash() { noiseBurst(0.28, 0.4, 900); tone(320, 0.18, 'sine', 0.12, 120); },
  bite()   { tone(1180, 0.12, 'square', 0.16); tone(1560, 0.16, 'square', 0.16, null, 0.1); noiseBurst(0.2, 0.3, 1200); },
  strike() { noiseBurst(0.18, 0.35, 2400); tone(500, 0.2, 'triangle', 0.2, 900); },
  reelTick() { tone(1900 + Math.random() * 500, 0.03, 'square', 0.05); },
  jump()   { noiseBurst(0.3, 0.35, 700); tone(280, 0.25, 'sine', 0.14, 640); },
  snap()   { tone(1400, 0.25, 'sawtooth', 0.2, 180); noiseBurst(0.2, 0.3, 3000); },
  escape() { tone(600, 0.4, 'triangle', 0.18, 220); },
  catchFanfare() {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.28, 'triangle', 0.24, null, i * 0.11));
    noiseBurst(0.4, 0.25, 1000, 0.05);
  },
  coin()   { tone(1568, 0.1, 'square', 0.14); tone(2093, 0.22, 'square', 0.14, null, 0.08); },
  buy()    { tone(880, 0.12, 'triangle', 0.22); tone(1318, 0.2, 'triangle', 0.22, null, 0.09); },
  denied() { tone(220, 0.2, 'square', 0.14, 160); },
  click()  { tone(900, 0.05, 'triangle', 0.12); },
};
