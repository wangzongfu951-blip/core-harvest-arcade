// Tiny WebAudio blips, no sound files. Audio starts on the first user gesture so the
// browser never blocks it; every cue is a short oscillator sweep.
export function makeAudio() {
  let context = null;

  function ensure() {
    if (!context) {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (Ctor) context = new Ctor();
    }
    if (context && context.state === 'suspended') context.resume();
    return context;
  }

  function tone(from, to, seconds, type, gainValue) {
    const ctx = ensure();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const now = ctx.currentTime;
    osc.type = type;
    osc.frequency.setValueAtTime(from, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(to, 1), now + seconds);
    gain.gain.setValueAtTime(gainValue, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + seconds);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + seconds);
  }

  return {
    shoot() { tone(720, 320, 0.08, 'square', 0.05); },
    collect(chain) { tone(520 + chain * 90, 980 + chain * 90, 0.14, 'sine', 0.12); },
    breakShard() { tone(220, 60, 0.18, 'sawtooth', 0.14); },
    hurt() { tone(160, 40, 0.35, 'sawtooth', 0.2); },
    wave() { tone(392, 784, 0.3, 'triangle', 0.14); },
    gameOver() { tone(330, 55, 0.7, 'triangle', 0.16); },
  };
}
