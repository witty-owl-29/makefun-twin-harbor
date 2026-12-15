// Tiny WebAudio chimes, created on the first click so browsers allow them.

let context = null;

function ensureContext() {
  if (!context) {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (AudioCtor) context = new AudioCtor();
  }
  if (context && context.state === "suspended") context.resume();
  return context;
}

function tone(freq, start, length, type, gainValue) {
  const ctx = ensureContext();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(gainValue, ctx.currentTime + start);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + length);
  osc.connect(gain).connect(ctx.destination);
  osc.start(ctx.currentTime + start);
  osc.stop(ctx.currentTime + start + length);
}

export function playFound(streak) {
  const base = 660 + Math.min(streak, 8) * 45;
  tone(base, 0, 0.16, "sine", 0.16);
  tone(base * 1.5, 0.07, 0.22, "sine", 0.14);
}

export function playMiss() {
  tone(190, 0, 0.18, "triangle", 0.12);
}

export function playHint() {
  tone(880, 0, 0.14, "sine", 0.1);
  tone(1174, 0.1, 0.18, "sine", 0.1);
}

export function playWin() {
  [523, 659, 784, 1046].forEach((freq, i) => tone(freq, i * 0.13, 0.34, "sine", 0.15));
}
