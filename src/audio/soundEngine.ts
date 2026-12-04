import { ElementType, StageId } from '../types/game';

export type MusicTheme = 'menu' | StageId;

class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private muted = false;
  private musicEnabled = true;
  private masterVolume = 0.72;
  private currentTheme: MusicTheme | null = null;
  private stepTimer: number | null = null;
  private stepIndex = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : this.masterVolume;
      this.masterGain.connect(this.ctx.destination);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = this.musicEnabled ? 0.28 : 0;
      this.musicGain.connect(this.masterGain);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.85;
      this.sfxGain.connect(this.masterGain);

      // Create reusable noise buffer
      const bufferSize = this.ctx.sampleRate * 1.0;
      this.noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public unlock() {
    this.ensureContext();
  }

  public setMuted(m: boolean) {
    this.muted = m;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(m ? 0 : this.masterVolume, this.ctx.currentTime, 0.03);
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMusicEnabled(enabled: boolean) {
    this.musicEnabled = enabled;
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setTargetAtTime(enabled ? 0.28 : 0, this.ctx.currentTime, 0.05);
    }
  }

  public isMusicEnabled(): boolean {
    return this.musicEnabled;
  }

  private playTone(
    freq: number,
    endFreq: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    dest: AudioNode,
    delay = 0
  ) {
    const ctx = this.ctx;
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(20, freq), now);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + Math.min(0.012, duration * 0.2));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  private playNoise(
    duration: number,
    filterType: BiquadFilterType,
    filterFreq: number,
    endFilterFreq: number,
    volume: number,
    dest: AudioNode,
    delay = 0
  ) {
    const ctx = this.ctx;
    if (!ctx || !this.noiseBuffer) return;
    const now = ctx.currentTime + delay;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(filterFreq, now);
    if (endFilterFreq !== filterFreq) {
      filter.frequency.exponentialRampToValueAtTime(Math.max(40, endFilterFreq), now + duration);
    }

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    src.start(now);
    src.stop(now + duration + 0.02);
  }

  // ---- SFX ----
  public playMenuMove() {
    if (!this.ensureContext() || !this.sfxGain) return;
    this.playTone(620, 880, 0.06, 'triangle', 0.16, this.sfxGain);
  }

  public playMenuConfirm() {
    if (!this.ensureContext() || !this.sfxGain) return;
    this.playTone(320, 640, 0.09, 'sawtooth', 0.18, this.sfxGain);
    this.playTone(640, 960, 0.12, 'triangle', 0.22, this.sfxGain, 0.05);
  }

  public playMenuBack() {
    if (!this.ensureContext() || !this.sfxGain) return;
    this.playTone(420, 210, 0.1, 'triangle', 0.16, this.sfxGain);
  }

  public playCharLock() {
    if (!this.ensureContext() || !this.sfxGain) return;
    this.playTone(130, 55, 0.28, 'sawtooth', 0.35, this.sfxGain);
    this.playTone(520, 780, 0.18, 'square', 0.18, this.sfxGain, 0.03);
    this.playNoise(0.15, 'bandpass', 1800, 500, 0.22, this.sfxGain);
  }

  public playWhoosh(heavy = false) {
    if (!this.ensureContext() || !this.sfxGain) return;
    if (heavy) {
      this.playNoise(0.22, 'bandpass', 950, 240, 0.28, this.sfxGain);
      this.playTone(190, 95, 0.16, 'sine', 0.16, this.sfxGain);
    } else {
      this.playNoise(0.12, 'bandpass', 1500, 500, 0.18, this.sfxGain);
    }
  }

  public playHit(intensity: 'light' | 'medium' | 'heavy' | 'launcher' = 'medium') {
    if (!this.ensureContext() || !this.sfxGain) return;
    if (intensity === 'light') {
      this.playTone(170, 55, 0.11, 'sine', 0.42, this.sfxGain);
      this.playNoise(0.08, 'highpass', 1100, 2200, 0.25, this.sfxGain);
    } else if (intensity === 'medium') {
      this.playTone(150, 42, 0.16, 'triangle', 0.52, this.sfxGain);
      this.playNoise(0.13, 'bandpass', 1400, 450, 0.36, this.sfxGain);
    } else if (intensity === 'heavy') {
      this.playTone(140, 32, 0.28, 'sawtooth', 0.5, this.sfxGain);
      this.playTone(95, 28, 0.32, 'sine', 0.65, this.sfxGain);
      this.playNoise(0.22, 'lowpass', 3200, 350, 0.48, this.sfxGain);
    } else {
      this.playTone(180, 38, 0.3, 'sawtooth', 0.48, this.sfxGain);
      this.playTone(220, 580, 0.22, 'triangle', 0.24, this.sfxGain);
      this.playNoise(0.24, 'bandpass', 2200, 600, 0.45, this.sfxGain);
    }
  }

  public playBlock() {
    if (!this.ensureContext() || !this.sfxGain) return;
    this.playTone(540, 220, 0.14, 'square', 0.22, this.sfxGain);
    this.playTone(890, 740, 0.11, 'triangle', 0.24, this.sfxGain);
    this.playNoise(0.09, 'highpass', 2400, 1200, 0.22, this.sfxGain);
  }

  public playDodge() {
    if (!this.ensureContext() || !this.sfxGain) return;
    this.playNoise(0.16, 'bandpass', 800, 2400, 0.22, this.sfxGain);
    this.playTone(320, 580, 0.12, 'sine', 0.14, this.sfxGain);
  }

  public playSpecial(element: ElementType) {
    if (!this.ensureContext() || !this.sfxGain) return;
    if (element === 'lightning' || element === 'plasma') {
      this.playTone(880, 180, 0.36, 'sawtooth', 0.28, this.sfxGain);
      this.playTone(1320, 440, 0.28, 'square', 0.16, this.sfxGain, 0.04);
      this.playNoise(0.28, 'highpass', 2200, 900, 0.3, this.sfxGain);
    } else if (element === 'ice' || element === 'wind') {
      this.playTone(980, 1480, 0.32, 'sine', 0.24, this.sfxGain);
      this.playNoise(0.35, 'bandpass', 3000, 900, 0.28, this.sfxGain);
    } else if (element === 'fire' || element === 'magma' || element === 'solar') {
      this.playTone(160, 55, 0.42, 'sawtooth', 0.42, this.sfxGain);
      this.playNoise(0.38, 'lowpass', 1800, 320, 0.42, this.sfxGain);
    } else {
      this.playTone(260, 85, 0.38, 'sawtooth', 0.36, this.sfxGain);
      this.playNoise(0.3, 'bandpass', 1400, 400, 0.32, this.sfxGain);
    }
  }

  public playRageActivate() {
    if (!this.ensureContext() || !this.sfxGain) return;
    this.playTone(110, 36, 0.7, 'sawtooth', 0.55, this.sfxGain);
    this.playTone(220, 440, 0.55, 'triangle', 0.32, this.sfxGain);
    this.playTone(330, 660, 0.55, 'sawtooth', 0.22, this.sfxGain, 0.05);
    this.playNoise(0.5, 'bandpass', 2400, 380, 0.38, this.sfxGain);
  }

  public playAnnouncerCue(cue: 'round' | 'fight' | 'ko' | 'victory') {
    if (!this.ensureContext() || !this.sfxGain) return;
    if (cue === 'round') {
      this.playTone(220, 220, 0.22, 'sawtooth', 0.2, this.sfxGain);
      this.playTone(330, 330, 0.28, 'triangle', 0.22, this.sfxGain, 0.08);
    } else if (cue === 'fight') {
      this.playTone(440, 880, 0.24, 'sawtooth', 0.3, this.sfxGain);
      this.playTone(110, 55, 0.32, 'sine', 0.48, this.sfxGain);
      this.playNoise(0.18, 'bandpass', 1800, 600, 0.3, this.sfxGain);
    } else if (cue === 'ko') {
      this.playTone(130, 28, 0.85, 'sawtooth', 0.58, this.sfxGain);
      this.playTone(90, 25, 0.9, 'sine', 0.65, this.sfxGain);
      this.playNoise(0.55, 'lowpass', 2200, 180, 0.5, this.sfxGain);
    } else {
      this.playTone(440, 440, 0.16, 'triangle', 0.24, this.sfxGain);
      this.playTone(554, 554, 0.18, 'triangle', 0.24, this.sfxGain, 0.12);
      this.playTone(659, 659, 0.38, 'triangle', 0.28, this.sfxGain, 0.24);
    }
  }

  // ---- BACKGROUND MUSIC SEQUENCER ----
  public startMusic(theme: MusicTheme) {
    if (this.currentTheme === theme && this.stepTimer !== null) return;
    this.stopMusic();
    this.currentTheme = theme;
    this.stepIndex = 0;

    if (!this.ensureContext()) return;

    const tempoByTheme: Record<MusicTheme, number> = {
      menu: 124,
      tokyo: 132,
      temple: 116,
      desert: 122,
      ice: 118,
      volcano: 140,
    };

    const bpm = tempoByTheme[theme];
    const stepMs = (60 / bpm / 4) * 1000; // 16th notes

    this.stepTimer = window.setInterval(() => {
      this.tickMusicStep(theme);
    }, stepMs);
  }

  public stopMusic() {
    if (this.stepTimer !== null) {
      clearInterval(this.stepTimer);
      this.stepTimer = null;
    }
    this.currentTheme = null;
  }

  private midiToFreq(midi: number): number {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  private tickMusicStep(theme: MusicTheme) {
    if (!this.ctx || !this.musicGain || !this.musicEnabled || this.muted) return;
    if (this.ctx.state !== 'running') return;

    const step = this.stepIndex % 16;
    const bar = Math.floor(this.stepIndex / 16) % 4;
    this.stepIndex++;

    const dest = this.musicGain;

    // Kick & Snare patterns
    if (theme === 'volcano') {
      // Heavy industrial double-kick metal beat
      if (step % 2 === 0 && (step < 8 || step === 10 || step === 12 || step === 14)) {
        this.playTone(110, 38, 0.14, 'sine', 0.55, dest);
      }
      if (step === 4 || step === 12) {
        this.playNoise(0.16, 'bandpass', 1400, 450, 0.42, dest);
      }
      if (step % 2 === 1) {
        this.playNoise(0.04, 'highpass', 5000, 6000, 0.12, dest);
      }
      // Chugging distorted root riff (Drop D / Phrygian)
      const roots = [38, 38, 41, 39];
      const root = roots[bar];
      if (step % 2 === 0 || step === 7 || step === 15) {
        const note = step === 14 ? root + 3 : step === 15 ? root + 1 : root;
        this.playTone(this.midiToFreq(note), this.midiToFreq(note), 0.15, 'sawtooth', 0.25, dest);
      }
    } else if (theme === 'temple') {
      // Taiko drum groove + Japanese Hirajoshi pentatonic shamisen
      if (step === 0 || step === 6 || step === 10) {
        this.playTone(92, 42, 0.25, 'sine', 0.6, dest);
        this.playNoise(0.08, 'lowpass', 450, 180, 0.25, dest);
      }
      if (step === 4 || step === 12) {
        this.playNoise(0.09, 'bandpass', 1900, 900, 0.28, dest);
      }
      // Shamisen pluck (D Hirajoshi: D, E, F, A, Bb)
      const scale = [62, 64, 65, 69, 70, 74, 77];
      const pattern = [0, -1, 3, 2, 4, -1, 3, 1, 0, -1, 5, 4, 3, 2, 1, -1];
      const idx = pattern[step];
      if (idx >= 0) {
        const transpose = bar === 2 ? 5 : bar === 3 ? 3 : 0;
        const f = this.midiToFreq(scale[idx] + transpose);
        this.playTone(f, f * 0.996, 0.18, 'triangle', 0.24, dest);
      }
      if (step === 0) {
        this.playTone(this.midiToFreq(38 + (bar === 2 ? 5 : 0)), this.midiToFreq(38), 0.7, 'sine', 0.28, dest);
      }
    } else if (theme === 'desert') {
      // Darbuka rhythm + Phrygian Dominant Oud
      if (step === 0 || step === 6 || step === 8 || step === 14) {
        this.playTone(115, 52, 0.14, 'sine', 0.5, dest);
      }
      if (step === 2 || step === 4 || step === 10 || step === 12) {
        this.playNoise(0.07, 'bandpass', 2400, 1200, 0.26, dest);
      }
      // E Phrygian Dominant (E, F, G#, A, B, C, D)
      const scale = [64, 65, 68, 69, 71, 72, 74, 76];
      const melody = [0, 2, 3, 2, 1, 0, -1, 4, 5, 4, 3, 2, 1, 2, 0, -1];
      const idx = melody[step];
      if (idx >= 0) {
        const shift = bar === 3 ? 2 : 0;
        const f = this.midiToFreq(scale[idx] + shift);
        this.playTone(f, f, 0.15, 'sawtooth', 0.16, dest);
      }
      if (step % 4 === 0) {
        this.playTone(this.midiToFreq(40), this.midiToFreq(40), 0.22, 'triangle', 0.22, dest);
      }
    } else if (theme === 'ice') {
      // Atmospheric sub-beat + Crystalline Arctic Bells
      if (step === 0 || step === 8) {
        this.playTone(95, 36, 0.22, 'sine', 0.45, dest);
      }
      if (step === 4 || step === 12) {
        this.playNoise(0.11, 'highpass', 1800, 3200, 0.2, dest);
      }
      if (step % 2 === 1) {
        this.playNoise(0.03, 'highpass', 6500, 7000, 0.08, dest);
      }
      const chords = [
        [69, 72, 76, 81],
        [65, 69, 72, 77],
        [67, 71, 74, 79],
        [64, 67, 71, 76],
      ];
      const chord = chords[bar];
      if (step % 2 === 0) {
        const f = this.midiToFreq(chord[(step / 2) % 4]);
        this.playTone(f, f, 0.34, 'sine', 0.22, dest);
      }
      if (step === 0) {
        this.playTone(this.midiToFreq(chord[0] - 24), this.midiToFreq(chord[0] - 24), 0.8, 'triangle', 0.24, dest);
      }
    } else if (theme === 'tokyo') {
      // Driving Cyber Synthwave Rock
      if (step === 0 || step === 4 || step === 8 || step === 12) {
        this.playTone(118, 38, 0.16, 'sine', 0.55, dest);
      }
      if (step === 4 || step === 12) {
        this.playNoise(0.18, 'bandpass', 1500, 600, 0.36, dest);
      }
      if (step % 2 === 1) {
        this.playNoise(0.04, 'highpass', 5500, 7500, 0.14, dest);
      }
      // Rolling 16th synth bass
      const bassNotes = [33, 33, 41, 38]; // A1, A1, F2, D2
      const root = bassNotes[bar];
      const bassNote = step % 4 === 3 ? root + 12 : root;
      this.playTone(this.midiToFreq(bassNote), this.midiToFreq(bassNote), 0.11, 'sawtooth', 0.22, dest);

      // Lead synth hook
      const lead = [69, -1, 72, -1, 76, 74, 72, -1, 69, -1, 71, 72, 74, -1, 76, -1];
      if (lead[step] > 0) {
        const f = this.midiToFreq(lead[step]);
        this.playTone(f, f, 0.18, 'square', 0.12, dest);
      }
    } else {
      // Main Menu Theme (sleek futuristic tournament groove)
      if (step === 0 || step === 8 || step === 10) {
        this.playTone(105, 38, 0.18, 'sine', 0.48, dest);
      }
      if (step === 4 || step === 12) {
        this.playNoise(0.14, 'bandpass', 1600, 700, 0.28, dest);
      }
      if (step % 2 === 1) {
        this.playNoise(0.03, 'highpass', 6000, 7000, 0.1, dest);
      }
      const bassProg = [36, 36, 39, 43];
      const root = bassProg[bar];
      if (step % 2 === 0) {
        this.playTone(this.midiToFreq(root), this.midiToFreq(root), 0.15, 'sawtooth', 0.2, dest);
      }
      const arp = [60, 63, 67, 72, 67, 63, 60, 67];
      if (step % 2 === 0) {
        const f = this.midiToFreq(arp[(step / 2) % arp.length] + (bar === 2 ? 3 : 0));
        this.playTone(f, f, 0.22, 'triangle', 0.16, dest);
      }
    }
  }
}

export const soundEngine = new SoundEngine();
