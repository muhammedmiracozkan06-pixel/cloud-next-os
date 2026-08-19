// Web Audio API Sound Engine for Cloud next OS

class SoundManager {
  private ctx: AudioContext | null = null;
  private isEnabled: boolean = true;
  private volume: number = 0.5;

  private initCtx() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  public setEnabled(enabled: boolean) {
    this.isEnabled = enabled;
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
  }

  /**
   * Renewed Modern OS Startup Chime
   * Warm ambient root + ascending crystalline harmonics + shimmering decay
   */
  public playStartup() {
    if (!this.isEnabled) return;
    try {
      this.initCtx();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;

      // 1. Deep warm pad bass (Eb3 -> 155.56 Hz)
      const bassOsc = this.ctx.createOscillator();
      const bassGain = this.ctx.createGain();
      bassOsc.type = 'sine';
      bassOsc.frequency.setValueAtTime(155.56, now);
      bassGain.gain.setValueAtTime(0, now);
      bassGain.gain.linearRampToValueAtTime(0.18 * this.volume, now + 0.3);
      bassGain.gain.exponentialRampToValueAtTime(0.0001, now + 3.2);
      bassOsc.connect(bassGain);
      bassGain.connect(this.ctx.destination);
      bassOsc.start(now);
      bassOsc.stop(now + 3.4);

      // 2. Ascending glass crystal chime notes (Eb4, G4, Bb4, Eb5, G5)
      const bellFrequencies = [
        { freq: 311.13, time: 0.05, duration: 2.2, gain: 0.12 }, // Eb4
        { freq: 392.00, time: 0.22, duration: 2.4, gain: 0.14 }, // G4
        { freq: 466.16, time: 0.38, duration: 2.6, gain: 0.14 }, // Bb4
        { freq: 622.25, time: 0.54, duration: 3.0, gain: 0.16 }, // Eb5
        { freq: 783.99, time: 0.72, duration: 3.4, gain: 0.15 }, // G5
        { freq: 932.33, time: 0.90, duration: 3.6, gain: 0.11 }  // Bb5 harmonic shimmer
      ];

      bellFrequencies.forEach(({ freq, time, duration, gain: noteGain }) => {
        if (!this.ctx) return;
        const noteTime = now + time;

        // Primary Sine
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, noteTime);

        gain.gain.setValueAtTime(0, noteTime);
        gain.gain.linearRampToValueAtTime(noteGain * this.volume, noteTime + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, noteTime + duration);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(noteTime);
        osc.stop(noteTime + duration + 0.1);

        // Subtle Glass OverTone (triangle harmonic)
        const harmOsc = this.ctx.createOscillator();
        const harmGain = this.ctx.createGain();
        harmOsc.type = 'triangle';
        harmOsc.frequency.setValueAtTime(freq * 2, noteTime);

        harmGain.gain.setValueAtTime(0, noteTime);
        harmGain.gain.linearRampToValueAtTime(noteGain * 0.3 * this.volume, noteTime + 0.03);
        harmGain.gain.exponentialRampToValueAtTime(0.0001, noteTime + duration * 0.6);

        harmOsc.connect(harmGain);
        harmGain.connect(this.ctx.destination);
        harmOsc.start(noteTime);
        harmOsc.stop(noteTime + duration + 0.1);
      });
    } catch {
      // Ignored if user hasn't interacted with document
    }
  }

  public playClick() {
    if (!this.isEnabled) return;
    try {
      this.initCtx();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(950, now);
      osc.frequency.exponentialRampToValueAtTime(450, now + 0.03);

      gain.gain.setValueAtTime(0.05 * this.volume, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.04);
    } catch {}
  }

  public playNotification() {
    if (!this.isEnabled) return;
    try {
      this.initCtx();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      
      [659.25, 880.00].forEach((freq, i) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const t = now + i * 0.08;

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t);

        gain.gain.setValueAtTime(0, t);
        gain.gain.linearRampToValueAtTime(0.09 * this.volume, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.4);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + 0.45);
      });
    } catch {}
  }

  public playError() {
    if (!this.isEnabled) return;
    try {
      this.initCtx();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.setValueAtTime(160, now + 0.09);

      gain.gain.setValueAtTime(0.08 * this.volume, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.25);
    } catch {}
  }

  public playTrash() {
    if (!this.isEnabled) return;
    try {
      this.initCtx();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(360, now);
      osc.frequency.exponentialRampToValueAtTime(120, now + 0.14);

      gain.gain.setValueAtTime(0.1 * this.volume, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.2);
    } catch {}
  }
}

export const sounds = new SoundManager();
