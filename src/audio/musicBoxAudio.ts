export type MelodyId = 'silentNight' | 'winterLullaby' | 'merryChristmas' | 'jingleBells';

export interface MelodyNote {
  /** Frequency in Hz (0 for rest) */
  freq: number;
  /** Duration in beats */
  beats: number;
  /** Optional warm bass root pad in Hz */
  bass?: number;
}

export interface MelodyTrack {
  id: MelodyId;
  label: string;
  bpm: number;
  notes: MelodyNote[];
}

export const MELODY_ORDER: MelodyId[] = ['silentNight', 'winterLullaby', 'merryChristmas', 'jingleBells'];

/** 24-note warm pentatonic chime scale from C4 to G6 so brushing tree ornaments always sounds harmonious */
export const PENTATONIC_CHIMES: readonly number[] = [
  261.63, 293.66, 329.63, 392.0, 440.0,
  523.25, 587.33, 659.25, 783.99, 880.0,
  1046.5, 1174.66, 1318.51, 1567.98, 1760.0,
  1567.98, 1318.51, 1174.66, 1046.5, 880.0,
  783.99, 659.25, 587.33, 523.25,
];

const N = {
  C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.0, A3: 220.0,
  C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0, A4: 440.0, B4: 493.88,
  C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99,
};

export const MELODIES: Record<MelodyId, MelodyTrack> = {
  silentNight: {
    id: 'silentNight',
    label: '平安夜',
    bpm: 82,
    notes: [
      { freq: N.G4, beats: 1.5, bass: N.C3 }, { freq: N.A4, beats: 0.5 }, { freq: N.G4, beats: 1 }, { freq: N.E4, beats: 3 },
      { freq: N.G4, beats: 1.5, bass: N.C3 }, { freq: N.A4, beats: 0.5 }, { freq: N.G4, beats: 1 }, { freq: N.E4, beats: 3 },
      { freq: N.D5, beats: 2, bass: N.G3 }, { freq: N.D5, beats: 1 }, { freq: N.B4, beats: 3 },
      { freq: N.C5, beats: 2, bass: N.C3 }, { freq: N.C5, beats: 1 }, { freq: N.G4, beats: 3 },
      { freq: N.A4, beats: 2, bass: N.F3 }, { freq: N.A4, beats: 1 }, { freq: N.C5, beats: 1.5 }, { freq: N.B4, beats: 0.5 }, { freq: N.A4, beats: 1 },
      { freq: N.G4, beats: 1.5, bass: N.C3 }, { freq: N.A4, beats: 0.5 }, { freq: N.G4, beats: 1 }, { freq: N.E4, beats: 3 },
      { freq: N.A4, beats: 2, bass: N.F3 }, { freq: N.A4, beats: 1 }, { freq: N.C5, beats: 1.5 }, { freq: N.B4, beats: 0.5 }, { freq: N.A4, beats: 1 },
      { freq: N.G4, beats: 1.5, bass: N.C3 }, { freq: N.A4, beats: 0.5 }, { freq: N.G4, beats: 1 }, { freq: N.E4, beats: 3 },
      { freq: N.D5, beats: 2, bass: N.G3 }, { freq: N.D5, beats: 1 }, { freq: N.F5, beats: 1.5 }, { freq: N.D5, beats: 0.5 }, { freq: N.B4, beats: 1 },
      { freq: N.C5, beats: 3, bass: N.C3 }, { freq: N.E5, beats: 3 },
      { freq: N.C5, beats: 1.5, bass: N.G3 }, { freq: N.G4, beats: 0.5 }, { freq: N.E4, beats: 1 },
      { freq: N.G4, beats: 1.5 }, { freq: N.F4, beats: 0.5 }, { freq: N.D4, beats: 1 }, { freq: N.C4, beats: 4, bass: N.C3 },
    ],
  },
  winterLullaby: {
    id: 'winterLullaby',
    label: '冬夜摇篮曲',
    bpm: 76,
    notes: [
      { freq: N.E5, beats: 1.5, bass: N.A3 }, { freq: N.C5, beats: 0.5 }, { freq: N.B4, beats: 1 }, { freq: N.A4, beats: 2 },
      { freq: N.G4, beats: 1, bass: N.F3 }, { freq: N.A4, beats: 1 }, { freq: N.C5, beats: 2 }, { freq: N.E5, beats: 2 },
      { freq: N.D5, beats: 1.5, bass: N.G3 }, { freq: N.B4, beats: 0.5 }, { freq: N.G4, beats: 1 }, { freq: N.A4, beats: 3 },
      { freq: N.E5, beats: 1.5, bass: N.C3 }, { freq: N.G5, beats: 0.5 }, { freq: N.E5, beats: 1 }, { freq: N.D5, beats: 1.5 }, { freq: N.C5, beats: 1.5 },
      { freq: N.A4, beats: 1.5, bass: N.F3 }, { freq: N.C5, beats: 0.5 }, { freq: N.D5, beats: 1 }, { freq: N.E5, beats: 2 },
      { freq: N.C5, beats: 1, bass: N.G3 }, { freq: N.B4, beats: 1 }, { freq: N.A4, beats: 4, bass: N.A3 },
    ],
  },
  merryChristmas: {
    id: 'merryChristmas',
    label: '圣诞快乐',
    bpm: 108,
    notes: [
      { freq: N.D4, beats: 1 },
      { freq: N.G4, beats: 1, bass: N.G3 }, { freq: N.G4, beats: 0.5 }, { freq: N.A4, beats: 0.5 }, { freq: N.G4, beats: 0.5 }, { freq: N.F4, beats: 0.5 },
      { freq: N.E4, beats: 1, bass: N.C3 }, { freq: N.E4, beats: 1 }, { freq: N.E4, beats: 1 },
      { freq: N.A4, beats: 1, bass: N.A3 }, { freq: N.A4, beats: 0.5 }, { freq: N.B4, beats: 0.5 }, { freq: N.A4, beats: 0.5 }, { freq: N.G4, beats: 0.5 },
      { freq: N.F4, beats: 1, bass: N.D3 }, { freq: N.D4, beats: 1 }, { freq: N.D4, beats: 1 },
      { freq: N.B4, beats: 1, bass: N.G3 }, { freq: N.B4, beats: 0.5 }, { freq: N.C5, beats: 0.5 }, { freq: N.B4, beats: 0.5 }, { freq: N.A4, beats: 0.5 },
      { freq: N.G4, beats: 1, bass: N.C3 }, { freq: N.E4, beats: 1 }, { freq: N.D4, beats: 0.5 }, { freq: N.D4, beats: 0.5 },
      { freq: N.E4, beats: 1, bass: N.D3 }, { freq: N.A4, beats: 1 }, { freq: N.F4, beats: 1 }, { freq: N.G4, beats: 2, bass: N.G3 },
    ],
  },
  jingleBells: {
    id: 'jingleBells',
    label: '铃儿响叮当',
    bpm: 102,
    notes: [
      { freq: N.E5, beats: 1, bass: N.C3 }, { freq: N.E5, beats: 1 }, { freq: N.E5, beats: 2 },
      { freq: N.E5, beats: 1, bass: N.C3 }, { freq: N.E5, beats: 1 }, { freq: N.E5, beats: 2 },
      { freq: N.E5, beats: 1, bass: N.C3 }, { freq: N.G5, beats: 1 }, { freq: N.C5, beats: 1.5 }, { freq: N.D5, beats: 0.5 }, { freq: N.E5, beats: 4 },
      { freq: N.F5, beats: 1, bass: N.F3 }, { freq: N.F5, beats: 1 }, { freq: N.F5, beats: 1.5 }, { freq: N.F5, beats: 0.5 },
      { freq: N.F5, beats: 1, bass: N.C3 }, { freq: N.E5, beats: 1 }, { freq: N.E5, beats: 1 }, { freq: N.E5, beats: 0.5 }, { freq: N.E5, beats: 0.5 },
      { freq: N.E5, beats: 1, bass: N.G3 }, { freq: N.D5, beats: 1 }, { freq: N.D5, beats: 1 }, { freq: N.E5, beats: 1 }, { freq: N.D5, beats: 2 }, { freq: N.G5, beats: 2 },
      { freq: N.E5, beats: 1, bass: N.C3 }, { freq: N.E5, beats: 1 }, { freq: N.E5, beats: 2 },
      { freq: N.E5, beats: 1, bass: N.C3 }, { freq: N.E5, beats: 1 }, { freq: N.E5, beats: 2 },
      { freq: N.E5, beats: 1, bass: N.C3 }, { freq: N.G5, beats: 1 }, { freq: N.C5, beats: 1.5 }, { freq: N.D5, beats: 0.5 }, { freq: N.E5, beats: 4 },
      { freq: N.F5, beats: 1, bass: N.F3 }, { freq: N.F5, beats: 1 }, { freq: N.F5, beats: 1.5 }, { freq: N.F5, beats: 0.5 },
      { freq: N.F5, beats: 1, bass: N.C3 }, { freq: N.E5, beats: 1 }, { freq: N.E5, beats: 1 }, { freq: N.E5, beats: 0.5 }, { freq: N.E5, beats: 0.5 },
      { freq: N.G5, beats: 1, bass: N.G3 }, { freq: N.G5, beats: 1 }, { freq: N.F5, beats: 1 }, { freq: N.D5, beats: 1 }, { freq: N.C5, beats: 4, bass: N.C3 },
    ],
  },
};

class MusicBoxAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicBus: GainNode | null = null;
  private reverbInput: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private windGain: GainNode | null = null;
  private windSource: AudioBufferSourceNode | null = null;

  private musicEnabled = true;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.value = -16;
      comp.ratio.value = 3;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.9;

      this.musicBus = this.ctx.createGain();
      this.musicBus.gain.value = this.musicEnabled ? 1 : 0;

      // Dual-tap damped stereo delay echo for warm music-box resonance
      this.reverbInput = this.ctx.createGain();
      this.reverbInput.gain.value = 0.32;
      const delayL = this.ctx.createDelay(1.0);
      delayL.delayTime.value = 0.25;
      const delayR = this.ctx.createDelay(1.0);
      delayR.delayTime.value = 0.38;
      const fbL = this.ctx.createGain();
      fbL.gain.value = 0.25;
      const fbR = this.ctx.createGain();
      fbR.gain.value = 0.22;
      const damp = this.ctx.createBiquadFilter();
      damp.type = 'lowpass';
      damp.frequency.value = 2500;

      const panL = this.ctx.createStereoPanner ? this.ctx.createStereoPanner() : null;
      const panR = this.ctx.createStereoPanner ? this.ctx.createStereoPanner() : null;
      if (panL) panL.pan.value = -0.55;
      if (panR) panR.pan.value = 0.55;

      this.musicBus.connect(this.masterGain);
      this.musicBus.connect(this.reverbInput);
      this.reverbInput.connect(delayL);
      delayL.connect(damp);
      damp.connect(delayR);
      delayR.connect(fbL);
      fbL.connect(delayL);
      delayR.connect(fbR);

      if (panL && panR) {
        damp.connect(panL);
        panL.connect(this.masterGain);
        fbR.connect(panR);
        panR.connect(this.masterGain);
      } else {
        damp.connect(this.masterGain);
        fbR.connect(this.masterGain);
      }

      this.masterGain.connect(comp);
      comp.connect(this.ctx.destination);

      this.noiseBuffer = this.createNoiseBuffer(this.ctx, 4);
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private createNoiseBuffer(ctx: AudioContext, seconds: number): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * seconds);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < length; i += 1) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.04 * white) / 1.04;
      data[i] = lastOut * 2.5 + white * 0.22;
    }
    return buffer;
  }

  unlock(): void {
    this.ensureContext();
    if (this.musicEnabled) {
      this.setWindBed(true);
    }
  }

  isMusicEnabled(): boolean {
    return this.musicEnabled;
  }

  setMusicEnabled(enabled: boolean): void {
    this.musicEnabled = enabled;
    const ctx = this.ensureContext();
    if (ctx && this.musicBus) {
      this.musicBus.gain.setTargetAtTime(enabled ? 1 : 0, ctx.currentTime, 0.1);
    }
    this.setWindBed(enabled);
  }

  private setWindBed(enabled: boolean): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || !this.noiseBuffer) return;

    if (enabled) {
      if (!this.windSource) {
        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        src.loop = true;

        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 420;
        bp.Q.value = 1.8;

        const lfo = ctx.createOscillator();
        lfo.type = 'sine';
        lfo.frequency.value = 0.12;
        const lfoGain = ctx.createGain();
        lfoGain.gain.value = 180;
        lfo.connect(lfoGain);
        lfoGain.connect(bp.frequency);

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.0001, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.045, ctx.currentTime + 1.0);

        src.connect(bp);
        bp.connect(gain);
        gain.connect(this.masterGain);
        src.start();
        lfo.start();

        this.windSource = src;
        this.windGain = gain;
      } else if (this.windGain) {
        this.windGain.gain.setTargetAtTime(0.045, ctx.currentTime, 0.35);
      }
    } else if (this.windGain) {
      this.windGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.2);
    }
  }

  /**
   * Play a stereo-panned celesta / steel-tine music box note.
   */
  playNote(freq: number, velocity = 0.55, duration = 2.2, pan = 0): void {
    if (freq <= 0 || !this.musicEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.musicBus) return;

    const now = ctx.currentTime;
    const noteGain = ctx.createGain();
    const peak = Math.min(0.28, Math.max(0.04, velocity * 0.24));
    noteGain.gain.setValueAtTime(0.0001, now);
    noteGain.gain.linearRampToValueAtTime(peak, now + 0.008);
    noteGain.gain.exponentialRampToValueAtTime(peak * 0.34, now + 0.24);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    const osc1 = ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, now);

    const osc2 = ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2, now);
    const g2 = ctx.createGain();
    g2.gain.setValueAtTime(0.18, now);
    g2.gain.exponentialRampToValueAtTime(0.001, now + duration * 0.45);

    const osc3 = ctx.createOscillator();
    osc3.type = 'sine';
    osc3.frequency.setValueAtTime(freq * 3, now);
    const g3 = ctx.createGain();
    g3.gain.setValueAtTime(0.055, now);
    g3.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

    osc1.connect(noteGain);
    osc2.connect(g2);
    g2.connect(noteGain);
    osc3.connect(g3);
    g3.connect(noteGain);

    if (ctx.createStereoPanner && Math.abs(pan) > 0.01) {
      const panner = ctx.createStereoPanner();
      panner.pan.setValueAtTime(Math.max(-0.8, Math.min(0.8, pan)), now);
      noteGain.connect(panner);
      panner.connect(this.musicBus);
    } else {
      noteGain.connect(this.musicBus);
    }

    osc1.start(now);
    osc2.start(now);
    osc3.start(now);
    osc1.stop(now + duration + 0.06);
    osc2.stop(now + duration + 0.06);
    osc3.stop(now + 0.18);
  }

  playBassPad(freq: number, duration = 2.4): void {
    if (freq <= 0 || !this.musicEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.musicBus) return;

    const now = ctx.currentTime;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(420, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.085, now + 0.09);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);

    osc.connect(lp);
    lp.connect(gain);
    gain.connect(this.musicBus);
    osc.start(now);
    osc.stop(now + duration + 0.08);
  }

  playSparkle(): void {
    if (!this.musicEnabled) return;
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    notes.forEach((f, i) => {
      window.setTimeout(() => {
        this.playNote(f, 0.34, 1.7, (i - 2) * 0.25);
      }, i * 68);
    });
  }
}

export const musicBoxAudio = new MusicBoxAudioEngine();
