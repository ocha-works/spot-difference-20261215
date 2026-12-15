// Tiny WebAudio synth: every sound is generated, no audio files are loaded.

export class SoundSynth {
  constructor() {
    this.context = null;
    this.muted = false;
  }

  ensureStarted() {
    if (!this.context) {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (AudioCtor) this.context = new AudioCtor();
    }
    if (this.context && this.context.state === 'suspended') {
      this.context.resume();
    }
  }

  toggleMuted() {
    this.muted = !this.muted;
    return this.muted;
  }

  playTone(frequency, seconds, type = 'sine', volume = 0.16, delay = 0) {
    if (this.muted) return;
    this.ensureStarted();
    if (!this.context) return;
    const start = this.context.currentTime + delay;
    const oscillator = this.context.createOscillator();
    const gain = this.context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
    oscillator.connect(gain).connect(this.context.destination);
    oscillator.start(start);
    oscillator.stop(start + seconds + 0.05);
  }

  playFind(streak) {
    const base = 660 + Math.min(streak, 6) * 55;
    this.playTone(base, 0.16, 'sine', 0.18);
    this.playTone(base * 1.335, 0.2, 'sine', 0.16, 0.07);
    this.playTone(base * 2, 0.28, 'triangle', 0.12, 0.14);
  }

  playWrong() {
    this.playTone(196, 0.22, 'sawtooth', 0.07);
    this.playTone(147, 0.3, 'sawtooth', 0.06, 0.08);
  }

  playHint() {
    this.playTone(880, 0.14, 'triangle', 0.13);
    this.playTone(1174, 0.22, 'triangle', 0.11, 0.1);
  }

  playClick() {
    this.playTone(523, 0.07, 'triangle', 0.1);
  }

  playTick() {
    this.playTone(1046, 0.06, 'square', 0.045);
  }

  playSceneClear() {
    [523, 659, 784, 1046].forEach((note, i) => {
      this.playTone(note, 0.32, 'triangle', 0.15, i * 0.11);
    });
  }

  playGameClear() {
    [523, 659, 784, 1046, 784, 1046, 1318].forEach((note, i) => {
      this.playTone(note, 0.4, 'triangle', 0.15, i * 0.13);
    });
  }

  playTimeUp() {
    [392, 330, 262].forEach((note, i) => {
      this.playTone(note, 0.34, 'triangle', 0.13, i * 0.16);
    });
  }
}
