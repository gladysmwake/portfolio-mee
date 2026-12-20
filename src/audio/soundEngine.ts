// Pure Web Audio API sound synthesizer — zero external MP3 dependencies, instant load.
class SoundEngine {
  private ctx: AudioContext | null = null;
  private typingTimer: number | null = null;
  private ambienceGain: GainNode | null = null;
  private ambienceStarted = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  public unlock() {
    this.ensureContext();
  }

  public playDoorbell() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Warm two-tone marimba-like ding-dong (E5 -> C5)
    const tones = [
      { freq: 659.25, time: 0, dur: 0.9 },
      { freq: 523.25, time: 0.34, dur: 1.25 },
    ];

    tones.forEach(({ freq, time, dur }) => {
      const osc = ctx.createOscillator();
      const overtone = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + time);

      overtone.type = 'triangle';
      overtone.frequency.setValueAtTime(freq * 2, now + time);

      const overtoneGain = ctx.createGain();
      overtoneGain.gain.setValueAtTime(0.14, now + time);

      gain.gain.setValueAtTime(0.0001, now + time);
      gain.gain.exponentialRampToValueAtTime(0.22, now + time + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + time + dur);

      osc.connect(gain);
      overtone.connect(overtoneGain);
      overtoneGain.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now + time);
      overtone.start(now + time);
      osc.stop(now + time + dur + 0.05);
      overtone.stop(now + time + dur + 0.05);
    });
  }

  public playKeyClick() {
    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = 'triangle';
    const pitch = 210 + Math.random() * 90;
    osc.frequency.setValueAtTime(pitch, now);
    osc.frequency.exponentialRampToValueAtTime(85, now + 0.032);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1400 + Math.random() * 500, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.032 + Math.random() * 0.016, now + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.038);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.045);
  }

  public playPop(pitch = 440) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(pitch, now);
    osc.frequency.exponentialRampToValueAtTime(pitch * 1.35, now + 0.09);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.08, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.15);
  }

  public playWhoosh() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const bufferSize = ctx.sampleRate * 0.35;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.sin((i / bufferSize) * Math.PI);
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(360, now);
    filter.frequency.exponentialRampToValueAtTime(860, now + 0.28);
    filter.Q.setValueAtTime(2.0, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.045, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
  }

  public playFootstep() {
    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const base = 115 + Math.random() * 28;
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.065);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.055, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.085);
  }

  public playDoorOpen() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Crisp brass latch click
    const click = ctx.createOscillator();
    const cGain = ctx.createGain();
    click.type = 'triangle';
    click.frequency.setValueAtTime(520, now);
    click.frequency.exponentialRampToValueAtTime(190, now + 0.045);
    cGain.gain.setValueAtTime(0.0001, now);
    cGain.gain.exponentialRampToValueAtTime(0.11, now + 0.005);
    cGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);
    click.connect(cGain);
    cGain.connect(ctx.destination);
    click.start(now);
    click.stop(now + 0.06);

    // Subtle soft wooden creak
    const creak = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const crGain = ctx.createGain();
    creak.type = 'sawtooth';
    creak.frequency.setValueAtTime(175, now + 0.09);
    creak.frequency.linearRampToValueAtTime(215, now + 0.28);
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(620, now + 0.09);
    filter.Q.setValueAtTime(5, now + 0.09);
    crGain.gain.setValueAtTime(0.0001, now + 0.09);
    crGain.gain.exponentialRampToValueAtTime(0.022, now + 0.14);
    crGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);
    creak.connect(filter);
    filter.connect(crGain);
    crGain.connect(ctx.destination);
    creak.start(now + 0.09);
    creak.stop(now + 0.36);
  }

  public playChairSlide() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const bufferSize = Math.floor(ctx.sampleRate * 0.28);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.sin((i / bufferSize) * Math.PI);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(240, now);
    filter.frequency.linearRampToValueAtTime(185, now + 0.26);
    filter.Q.setValueAtTime(3.2, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.04, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
  }

  public playWinChime() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t0 = now + i * 0.085;
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(0.11, t0 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.42);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.45);
    });
  }

  public playErrorBump() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.exponentialRampToValueAtTime(125, now + 0.16);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.06, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.22);
  }

  public startTypingLoop() {
    this.stopTypingLoop();
    const tick = () => {
      this.playKeyClick();
      const burst = Math.random() < 0.18 ? 420 + Math.random() * 380 : 95 + Math.random() * 145;
      this.typingTimer = window.setTimeout(tick, burst);
    };
    this.typingTimer = window.setTimeout(tick, 180);
  }

  public stopTypingLoop() {
    if (this.typingTimer !== null) {
      window.clearTimeout(this.typingTimer);
      this.typingTimer = null;
    }
  }

  public setAmbience(enabled: boolean) {
    if (!enabled) {
      if (this.ambienceGain && this.ctx) {
        this.ambienceGain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.3);
      }
      return;
    }

    const ctx = this.ensureContext();
    if (!ctx) return;

    if (!this.ambienceStarted) {
      // Soft cozy warm chord drone (low volume room hum)
      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(420, ctx.currentTime);

      const freqs = [130.81, 196.0, 246.94]; // C3, G3, B3 warm lofi pad
      freqs.forEach((f) => {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, ctx.currentTime);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.012, ctx.currentTime);
        osc.connect(g);
        g.connect(filter);
        osc.start();
      });

      filter.connect(masterGain);
      masterGain.connect(ctx.destination);
      this.ambienceGain = masterGain;
      this.ambienceStarted = true;
    }

    if (this.ambienceGain) {
      this.ambienceGain.gain.cancelScheduledValues(ctx.currentTime);
      this.ambienceGain.gain.setValueAtTime(0.001, ctx.currentTime);
      this.ambienceGain.gain.exponentialRampToValueAtTime(0.45, ctx.currentTime + 0.6);
    }
  }
}

export const soundEngine = new SoundEngine();
