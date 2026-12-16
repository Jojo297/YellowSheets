// Feedback suara singkat setelah scan (tanpa file audio, pakai Web Audio API).
let ctx;

function tone(freq, duration, delay = 0) {
  try {
    ctx ??= new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const start = ctx.currentTime + delay;
    osc.type = "sine";
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.15, start + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain).connect(ctx.destination);
    osc.start(start);
    osc.stop(start + duration + 0.02);
  } catch {
    // browser tanpa audio / autoplay diblokir: abaikan
  }
}

export const playSuccess = () => tone(1320, 0.09);
export const playWarning = () => {
  tone(660, 0.08);
  tone(660, 0.08, 0.12);
};
export const playError = () => tone(220, 0.25);
