// Gentle synthesized romantic music-box melody using the Web Audio API.
// Zero external audio files required — works offline and unlocks cleanly on user tap.

const MELODY_INTERVAL_MS = 460;

// Soft romantic progression in F Major: Fmaj7 -> Dm7 -> Bbmaj7 -> C6
const MUSIC_BOX_NOTES: Array<number | null> = [
  // Fmaj7 dreamy arpeggio
  349.23, 440.0, 523.25, 659.25, 587.33, 523.25, 440.0, null,
  // Dm7 warm lift
  293.66, 440.0, 523.25, 659.25, 698.46, 659.25, 523.25, null,
  // Bbmaj7 sweet sway
  233.08, 349.23, 440.0, 587.33, 659.25, 587.33, 523.25, 440.0,
  // C9 -> resolve gentle
  261.63, 392.0, 440.0, 523.25, 587.33, 523.25, 392.0, null,
];

const BASS_NOTES: Record<number, number> = {
  0: 174.61, // F3
  8: 146.83, // D3
  16: 116.54, // Bb2
  24: 130.81, // C3
};

class RomanticMusicBox {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private timer: number | null = null;
  private step = 0;
  private playing = false;
  private muted = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.22;
      this.masterGain.connect(this.ctx.destination);
    }
    return this.ctx;
  }

  private playTone(freq: number, duration: number, volume: number, type: OscillatorType = 'sine') {
    const ctx = this.ctx;
    const master = this.masterGain;
    if (!ctx || !master) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const env = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    // Subtle music-box chime overtone
    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, now);

    const overtoneGain = ctx.createGain();
    overtoneGain.gain.setValueAtTime(0.08, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2200, now);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(volume, now + 0.025);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(filter);
    overtone.connect(overtoneGain);
    overtoneGain.connect(filter);
    filter.connect(env);
    env.connect(master);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + duration + 0.05);
    overtone.stop(now + duration + 0.05);
  }

  private tick = () => {
    if (!this.playing || !this.ctx || this.ctx.state !== 'running') return;
    const idx = this.step % MUSIC_BOX_NOTES.length;
    const note = MUSIC_BOX_NOTES[idx];
    const bass = BASS_NOTES[idx];

    if (bass) {
      this.playTone(bass, 3.2, 0.18, 'sine');
    }

    if (note) {
      this.playTone(note, 1.55, 0.24, 'sine');
      // Soft sparkling echo ping
      window.setTimeout(() => {
        if (this.playing && !this.muted && this.ctx?.state === 'running') {
          this.playTone(note, 1.15, 0.075, 'sine');
        }
      }, 230);
    }

    this.step += 1;
  };

  public start(): boolean {
    const ctx = this.ensureContext();
    if (!ctx) return false;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    this.muted = false;
    if (this.masterGain) {
      this.masterGain.gain.cancelScheduledValues(ctx.currentTime);
      this.masterGain.gain.linearRampToValueAtTime(0.22, ctx.currentTime + 0.35);
    }
    if (!this.playing) {
      this.playing = true;
      this.tick();
      this.timer = window.setInterval(this.tick, MELODY_INTERVAL_MS);
    }
    return true;
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    const ctx = this.ctx;
    if (ctx && this.masterGain) {
      this.masterGain.gain.cancelScheduledValues(ctx.currentTime);
      this.masterGain.gain.linearRampToValueAtTime(mute ? 0 : 0.22, ctx.currentTime + 0.2);
    }
    if (!mute && !this.playing) {
      this.start();
    } else if (!mute && ctx && ctx.state === 'suspended') {
      void ctx.resume();
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public isPlaying(): boolean {
    return this.playing;
  }

  public dispose(): void {
    this.playing = false;
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
      this.masterGain = null;
    }
  }
}

export const musicBox = new RomanticMusicBox();
