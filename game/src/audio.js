// Procedural sound for Petalfall: every blip is a small oscillator
// envelope, no audio files at all. The context is created lazily on the
// first gesture (browsers block sound before one), and every call is
// guarded so a missing AudioContext can never break the game.
export class Sfx {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  ensure() {
    if (this.muted) return;
    try {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        this.ctx = new AC();
      }
      if (this.ctx.state === 'suspended') void this.ctx.resume();
    } catch {
      this.ctx = null;
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  // One note: an oscillator that slides from `from` to `to` and fades out.
  tone(from, to, dur, type, vol, delay = 0) {
    if (!this.ctx || this.muted) return;
    try {
      const t0 = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(from, t0);
      osc.frequency.exponentialRampToValueAtTime(Math.max(1, to), t0 + dur);
      gain.gain.setValueAtTime(vol, t0);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.02);
    } catch {
      // Sound is decoration; never let it stop the game.
    }
  }

  // A catch rings higher the longer the combo runs.
  catchNote(combo) {
    const step = Math.min(combo, 8);
    const base = 520 * Math.pow(1.059463, step);
    this.tone(base, base * 1.5, 0.12, 'sine', 0.16);
    this.tone(base * 2, base * 2, 0.07, 'triangle', 0.05);
  }

  bloomNote() {
    this.tone(660, 990, 0.16, 'sine', 0.16);
    this.tone(880, 1320, 0.16, 'sine', 0.12, 0.07);
    this.tone(1320, 1760, 0.22, 'triangle', 0.08, 0.14);
  }

  thornHit() {
    this.tone(150, 55, 0.28, 'sawtooth', 0.2);
    this.tone(90, 40, 0.3, 'square', 0.1, 0.02);
  }

  waveClear() {
    [523, 659, 784, 1046].forEach((f, i) => this.tone(f, f, 0.16, 'triangle', 0.12, i * 0.09));
  }

  startJingle() {
    [392, 523, 659].forEach((f, i) => this.tone(f, f * 1.01, 0.12, 'sine', 0.12, i * 0.08));
  }

  gameOver() {
    [392, 330, 262, 196].forEach((f, i) => this.tone(f, f * 0.97, 0.3, 'triangle', 0.12, i * 0.16));
  }
}
