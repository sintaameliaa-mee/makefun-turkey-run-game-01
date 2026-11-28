// Turkey Escape — all sound is synthesized with WebAudio oscillators.
// No audio files, no network. Created lazily on the first user gesture.
export class SoundBank {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') void this.ctx.resume();
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  blip(freq, dur, type = 'sine', vol = 0.12, slideTo = null) {
    if (this.muted || !this.ctx) return;
    const t0 = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  jump() { this.blip(280, 0.16, 'square', 0.07, 620); }
  corn() { this.blip(880, 0.09, 'sine', 0.10); this.blip(1320, 0.12, 'sine', 0.08); }
  stumble() { this.blip(180, 0.25, 'sawtooth', 0.12, 70); }
  caught() {
    [392, 311, 262, 196].forEach((f, i) => {
      setTimeout(() => this.blip(f, 0.22, 'triangle', 0.12), i * 170);
    });
  }
  escaped() {
    [523, 659, 784, 1047, 1319].forEach((f, i) => {
      setTimeout(() => this.blip(f, 0.18, 'triangle', 0.11), i * 120);
    });
  }
  gobble() { this.blip(220, 0.09, 'square', 0.06, 160); }
}
