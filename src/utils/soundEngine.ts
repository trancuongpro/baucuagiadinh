import { STATIC_ASSETS } from '../assets/assets';

// Hybrid audio engine:
// 1) Continuous forever-looping nenbaucua.mp3 background music at 50% volume
// 2) Web Audio API procedural SFX & celebratory victory chimes overlaid cleanly on top of background music

const BG_MUSIC_VOLUME = 0.5; // Reduced 50% from original volume

class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private bgAudio: HTMLAudioElement | null = null;
  private muted = false;
  private shakeTimer: number | null = null;
  private shakeEndTimer: number | null = null;

  private ensureBgAudio(): HTMLAudioElement | null {
    if (typeof window === 'undefined') return null;
    if (!this.bgAudio) {
      const audio = new Audio(STATIC_ASSETS.nenBauCuaMusicUrl);
      audio.loop = true;
      audio.volume = this.muted ? 0 : BG_MUSIC_VOLUME;
      audio.preload = 'auto';
      this.bgAudio = audio;
    }
    return this.bgAudio;
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.85;
      this.masterGain.connect(this.ctx.destination);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.78;
      this.sfxGain.connect(this.masterGain);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public tryAutoPlayBg() {
    const audio = this.ensureBgAudio();
    if (audio) {
      audio.volume = this.muted ? 0 : BG_MUSIC_VOLUME;
      if (audio.paused) {
        void audio.play().catch(() => {
          // Browser blocked unprompted autoplay; gesture fallback will retry seamlessly
        });
      }
    }
  }

  public unlockAndPlayBg() {
    this.ensureContext();
    this.tryAutoPlayBg();
  }

  public unlock() {
    this.unlockAndPlayBg();
  }

  public isMuted() {
    return this.muted;
  }

  public setMuted(mute: boolean) {
    this.muted = mute;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(
        mute ? 0 : 0.85,
        this.ctx.currentTime,
        0.04,
      );
    }
    const audio = this.ensureBgAudio();
    if (audio) {
      audio.volume = mute ? 0 : BG_MUSIC_VOLUME;
      if (!mute && audio.paused) {
        void audio.play().catch(() => {});
      }
    }
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  // Gentle "ting" sound when tapping a cell in Family Mode
  public playTing(isSelected: boolean) {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const oscOver = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    oscOver.type = 'triangle';

    const baseFreq = isSelected ? 1046.5 : 740;
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(
      isSelected ? baseFreq * 1.12 : baseFreq * 0.86,
      now + 0.14,
    );

    oscOver.frequency.setValueAtTime(baseFreq * 2, now);
    oscOver.frequency.exponentialRampToValueAtTime(baseFreq * 2.05, now + 0.12);

    const overGain = ctx.createGain();
    overGain.gain.setValueAtTime(0.18, now);
    overGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.32, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);

    osc.connect(gain);
    oscOver.connect(overGain);
    overGain.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    oscOver.start(now);
    osc.stop(now + 0.26);
    oscOver.stop(now + 0.15);
  }

  // Gold coin clink when a bot places or adjusts a bet
  public playCoinPlace() {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;

    [2200, 3150].forEach((freq, idx) => {
      if (!this.sfxGain) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.028);
      gain.gain.setValueAtTime(0.001, now + idx * 0.028);
      gain.gain.linearRampToValueAtTime(0.14, now + idx * 0.028 + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.028 + 0.11);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now + idx * 0.028);
      osc.stop(now + idx * 0.028 + 0.13);
    });
  }

  public playCoinWithdraw() {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(640, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.09);
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.11);
  }

  private triggerSingleRattlePulse(intensity: number) {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;

    const bufferSize = Math.floor(ctx.sampleRate * 0.065);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.35));
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(900 + Math.random() * 1400, now);
    filter.Q.setValueAtTime(2.8, now);

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.28 * intensity, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);

    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(this.sfxGain);
    noise.start(now);

    const clack = ctx.createOscillator();
    const cGain = ctx.createGain();
    clack.type = 'triangle';
    const startFreq = 420 + Math.random() * 320;
    clack.frequency.setValueAtTime(startFreq, now);
    clack.frequency.exponentialRampToValueAtTime(140, now + 0.032);
    cGain.gain.setValueAtTime(0.18 * intensity, now);
    cGain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);

    clack.connect(cGain);
    cGain.connect(this.sfxGain);
    clack.start(now);
    clack.stop(now + 0.04);
  }

  public startShakeSound(durationMs = 2600) {
    this.stopShakeSound();
    this.ensureContext();
    const startTime = performance.now();

    const step = () => {
      const elapsed = performance.now() - startTime;
      if (elapsed >= durationMs) {
        this.stopShakeSound();
        return;
      }
      const progress = elapsed / durationMs;
      const intensity =
        progress < 0.78 ? 0.8 + Math.random() * 0.4 : (1 - progress) * 3.5;
      this.triggerSingleRattlePulse(Math.max(0.2, Math.min(1.2, intensity)));

      const nextInterval =
        progress < 0.75 ? 65 + Math.random() * 45 : 110 + Math.random() * 55;
      this.shakeTimer = window.setTimeout(step, nextInterval);
    };

    step();
    this.shakeEndTimer = window.setTimeout(() => {
      this.stopShakeSound();
    }, durationMs + 100);
  }

  public stopShakeSound() {
    if (this.shakeTimer !== null) {
      window.clearTimeout(this.shakeTimer);
      this.shakeTimer = null;
    }
    if (this.shakeEndTimer !== null) {
      window.clearTimeout(this.shakeEndTimer);
      this.shakeEndTimer = null;
    }
  }

  // Overlaid celebratory victory & suspense chime played ON TOP of looping nenbaucua.mp3 when "Khui" is pressed
  public playOpenSuspenseAndVictoryOverlay() {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;

    // 1. Suspenseful ascending chimes across the 3s slow box tilt
    const suspenseNotes = [392, 440, 523.25, 587.33, 659.25];
    suspenseNotes.forEach((freq, i) => {
      if (!this.sfxGain) return;
      const t = now + i * 0.52;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.14, t + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.46);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.5);
    });

    // 2. Cheerful festive pentatonic motif overlaid softly without stopping nenbaucua.mp3
    const festiveNotes = [
      523.25, 659.25, 783.99, 880, 1046.5, 880, 783.99, 659.25, 783.99, 1046.5,
    ];
    festiveNotes.forEach((freq, i) => {
      if (!this.sfxGain) return;
      const t = now + 0.15 + i * 0.27;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.11, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.34);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.38);
    });
  }

  // Celebratory gong + chimes when dice results finish revealing
  public playRevealFanfare(bigWin = true) {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;

    const chord = bigWin
      ? [523.25, 659.25, 783.99, 1046.5]
      : [440, 523.25, 659.25];

    chord.forEach((freq, i) => {
      if (!this.sfxGain) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = i === 0 ? 'triangle' : 'sine';
      const t = now + i * 0.075;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.24, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.65);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.7);
    });
  }
}

export const soundEngine = new SoundEngine();
