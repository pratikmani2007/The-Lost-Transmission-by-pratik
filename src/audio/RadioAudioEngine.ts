import type {RegularChannelIndex} from '../types';

interface ActiveChannelHandle {
  stop: () => void;
}

/**
 * Procedural Web Audio API sound engine for THE LAST TRANSMISSION.
 *
 * Features:
 * - Respects browser autoplay restrictions (unlocks cleanly on user gesture)
 * - Master mute gain silences every audio layer including game SFX
 * - Subtle abandoned-station wind/drone ambience
 * - Five distinct continuous shortwave radio frequency identities
 * - Tuning click & brief static sweep between channel switches
 * - Controlled sixth chaotic forbidden transmission (auto-stops cleanly)
 * - Discovery chime, final recovered transmission chord, and runner jump/collision SFX
 * - Deterministic cleanup preventing duplicate overlapping loops
 */
export class RadioAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private ambientHandle: ActiveChannelHandle | null = null;
  private channelHandle: ActiveChannelHandle | null = null;
  private chaoticHandle: ActiveChannelHandle | null = null;

  private isMuted = false;
  private isUnlocked = false;
  private activeRegularChannel: RegularChannelIndex = 0;
  private isRadioActive = false;

  public getMuted(): boolean {
    return this.isMuted;
  }

  public getUnlocked(): boolean {
    return this.isUnlocked;
  }

  /**
   * Initializes or resumes the AudioContext following an explicit user gesture.
   */
  public async unlock(): Promise<boolean> {
    if (typeof window === 'undefined') return false;
    const AudioCtx = window.AudioContext || (window as unknown as {webkitAudioContext?: typeof AudioContext}).webkitAudioContext;
    if (!AudioCtx) return false;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.isMuted ? 0 : 0.72;
      this.masterGain.connect(this.ctx.destination);
      this.noiseBuffer = this.createNoiseBuffer(this.ctx, 3);
    }

    if (this.ctx.state === 'suspended') {
      try {
        await this.ctx.resume();
      } catch {
        return false;
      }
    }

    this.isUnlocked = this.ctx.state === 'running';
    if (this.isUnlocked && !this.ambientHandle) {
      this.startAmbience();
    }
    if (this.isUnlocked && this.isRadioActive && !this.channelHandle && !this.chaoticHandle) {
      this.startRegularChannel(this.activeRegularChannel);
    }
    return this.isUnlocked;
  }

  public setMuted(muted: boolean): void {
    this.isMuted = muted;
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.72, now, 0.04);
    }
  }

  public toggleMute(): boolean {
    const next = !this.isMuted;
    this.setMuted(next);
    return next;
  }

  public enableRadio(channel: RegularChannelIndex): void {
    this.isRadioActive = true;
    this.activeRegularChannel = channel;
    if (this.isUnlocked && !this.chaoticHandle) {
      this.startRegularChannel(channel);
    }
  }

  public switchChannel(channel: RegularChannelIndex): void {
    this.isRadioActive = true;
    this.activeRegularChannel = channel;
    if (!this.isUnlocked || !this.ctx || !this.masterGain) return;

    this.stopChaoticChannel();
    this.playTuningBurst();
    this.startRegularChannel(channel);
  }

  public startChaoticTransmission(): void {
    if (!this.isUnlocked || !this.ctx || !this.masterGain || !this.noiseBuffer) return;

    this.stopRegularChannel();
    this.stopChaoticChannel();

    const ctx = this.ctx;
    const now = ctx.currentTime;

    const bus = ctx.createGain();
    bus.gain.setValueAtTime(0.0001, now);
    bus.gain.exponentialRampToValueAtTime(0.24, now + 0.18);
    bus.connect(this.masterGain);

    // Bandpass + waveshaper for controlled vintage shortwave distortion
    const shaper = ctx.createWaveShaper();
    shaper.curve = this.makeSoftClipCurve(24);
    shaper.oversample = '2x';

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(920, now);
    bp.Q.setValueAtTime(2.6, now);

    shaper.connect(bp);
    bp.connect(bus);

    // Dissonant detuned carriers
    const oscA = ctx.createOscillator();
    oscA.type = 'sawtooth';
    oscA.frequency.setValueAtTime(118, now);

    const oscB = ctx.createOscillator();
    oscB.type = 'triangle';
    oscB.frequency.setValueAtTime(253, now);

    // LFO warping frequency unpredictably
    const lfo = ctx.createOscillator();
    lfo.type = 'sawtooth';
    lfo.frequency.setValueAtTime(4.7, now);
    const lfoGain = ctx.createGain();
    lfoGain.gain.setValueAtTime(75, now);
    lfo.connect(lfoGain);
    lfoGain.connect(oscB.frequency);
    lfoGain.connect(bp.frequency);

    const oscAGain = ctx.createGain();
    oscAGain.gain.value = 0.28;
    const oscBGain = ctx.createGain();
    oscBGain.gain.value = 0.24;

    oscA.connect(oscAGain);
    oscB.connect(oscBGain);
    oscAGain.connect(shaper);
    oscBGain.connect(shaper);

    // Heavy shortwave static crackle
    const noise = ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    noise.loop = true;
    const noiseGain = ctx.createGain();
    noiseGain.gain.value = 0.36;
    noise.connect(noiseGain);
    noiseGain.connect(bp);

    oscA.start(now);
    oscB.start(now);
    lfo.start(now);
    noise.start(now);

    // Periodic erratic signal dropouts & sweeps
    const timer = window.setInterval(() => {
      if (!this.ctx || this.ctx.state !== 'running') return;
      const t = this.ctx.currentTime;
      const targetFreq = 320 + Math.random() * 1400;
      bp.frequency.setTargetAtTime(targetFreq, t, 0.06);
      oscA.frequency.setTargetAtTime(84 + Math.random() * 110, t, 0.05);
      // Brief interference stutter
      const drop = Math.random() > 0.55 ? 0.07 : 0.24;
      bus.gain.setTargetAtTime(drop, t, 0.03);
    }, 240);

    this.chaoticHandle = {
      stop: () => {
        window.clearInterval(timer);
        if (this.ctx) {
          const stopAt = this.ctx.currentTime + 0.12;
          try {
            bus.gain.cancelScheduledValues(this.ctx.currentTime);
            bus.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.035);
            oscA.stop(stopAt);
            oscB.stop(stopAt);
            lfo.stop(stopAt);
            noise.stop(stopAt);
          } catch {
            // Node already stopped
          }
          window.setTimeout(() => {
            try {
              bus.disconnect();
            } catch {
              // Already disconnected
            }
          }, 180);
        }
      },
    };
  }

  public stopChaoticAndRestore(): void {
    this.stopChaoticChannel();
    if (this.isUnlocked && this.isRadioActive) {
      this.playTuningBurst();
      this.startRegularChannel(this.activeRegularChannel);
    }
  }

  public playDiscoverySound(): void {
    if (!this.isUnlocked || !this.ctx || !this.masterGain || this.isMuted) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    const notes = [392.0, 523.25, 659.25];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.085);

      gain.gain.setValueAtTime(0.0001, now + idx * 0.085);
      gain.gain.exponentialRampToValueAtTime(0.11, now + idx * 0.085 + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.085 + 0.52);

      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(now + idx * 0.085);
      osc.stop(now + idx * 0.085 + 0.55);
    });
  }

  public playFinalTransmissionSound(): void {
    if (!this.isUnlocked || !this.ctx || !this.masterGain || this.isMuted) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    // Haunting resonant minor ninth swell
    const chord = [130.81, 196.0, 233.08, 293.66];
    chord.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = i === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, now);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(900, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.085, now + 0.45);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain!);

      osc.start(now);
      osc.stop(now + 2.5);
    });
  }

  public playJumpSound(): void {
    if (!this.isUnlocked || !this.ctx || !this.masterGain || this.isMuted) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(210, now);
    osc.frequency.exponentialRampToValueAtTime(490, now + 0.11);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.12, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.16);
  }

  public playCollisionSound(): void {
    if (!this.isUnlocked || !this.ctx || !this.masterGain || this.isMuted) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    // Low analog thud + brief static snap
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(145, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.24);

    oscGain.gain.setValueAtTime(0.16, now);
    oscGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(420, now);

    osc.connect(lp);
    lp.connect(oscGain);
    oscGain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.3);

    if (this.noiseBuffer) {
      const snap = ctx.createBufferSource();
      snap.buffer = this.noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(750, now);
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.14, now);
      nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);

      snap.connect(bp);
      bp.connect(nGain);
      nGain.connect(this.masterGain);
      snap.start(now);
      snap.stop(now + 0.16);
    }
  }

  public dispose(): void {
    this.stopChaoticChannel();
    this.stopRegularChannel();
    if (this.ambientHandle) {
      this.ambientHandle.stop();
      this.ambientHandle = null;
    }
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
    this.masterGain = null;
    this.noiseBuffer = null;
    this.isUnlocked = false;
  }

  private startAmbience(): void {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    const bus = ctx.createGain();
    bus.gain.setValueAtTime(0.0001, now);
    bus.gain.exponentialRampToValueAtTime(0.075, now + 1.4);
    bus.connect(this.masterGain);

    // Distant night wind over the desolate hill
    const wind = ctx.createBufferSource();
    wind.buffer = this.noiseBuffer;
    wind.loop = true;

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(260, now);
    lp.Q.setValueAtTime(1.4, now);

    const windLfo = ctx.createOscillator();
    windLfo.type = 'sine';
    windLfo.frequency.setValueAtTime(0.09, now);
    const windLfoGain = ctx.createGain();
    windLfoGain.gain.setValueAtTime(110, now);
    windLfo.connect(windLfoGain);
    windLfoGain.connect(lp.frequency);

    wind.connect(lp);
    lp.connect(bus);

    wind.start(now);
    windLfo.start(now);

    this.ambientHandle = {
      stop: () => {
        try {
          wind.stop();
          windLfo.stop();
          bus.disconnect();
        } catch {
          // Ignore
        }
      },
    };
  }

  private playTuningBurst(): void {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer || this.isMuted) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    // Tactile analog switch click
    const click = ctx.createOscillator();
    const clickGain = ctx.createGain();
    click.type = 'square';
    click.frequency.setValueAtTime(1100, now);
    click.frequency.exponentialRampToValueAtTime(180, now + 0.025);
    clickGain.gain.setValueAtTime(0.09, now);
    clickGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.03);
    click.connect(clickGain);
    clickGain.connect(this.masterGain);
    click.start(now);
    click.stop(now + 0.035);

    // Brief sweeping static burst between bands
    const staticSrc = ctx.createBufferSource();
    staticSrc.buffer = this.noiseBuffer;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(600, now);
    bp.frequency.exponentialRampToValueAtTime(2400, now + 0.16);
    bp.Q.setValueAtTime(1.8, now);

    const sGain = ctx.createGain();
    sGain.gain.setValueAtTime(0.001, now);
    sGain.gain.exponentialRampToValueAtTime(0.14, now + 0.03);
    sGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.21);

    staticSrc.connect(bp);
    bp.connect(sGain);
    sGain.connect(this.masterGain);
    staticSrc.start(now);
    staticSrc.stop(now + 0.23);
  }

  private stopRegularChannel(): void {
    if (this.channelHandle) {
      this.channelHandle.stop();
      this.channelHandle = null;
    }
  }

  private stopChaoticChannel(): void {
    if (this.chaoticHandle) {
      this.chaoticHandle.stop();
      this.chaoticHandle = null;
    }
  }

  private startRegularChannel(channel: RegularChannelIndex): void {
    this.stopRegularChannel();
    if (!this.ctx || !this.masterGain || !this.noiseBuffer) return;

    const ctx = this.ctx;
    const now = ctx.currentTime;

    const bus = ctx.createGain();
    bus.gain.setValueAtTime(0.0001, now);
    bus.gain.exponentialRampToValueAtTime(0.22, now + 0.28);
    bus.connect(this.masterGain);

    // Subtle analog shortwave bed static common to every band
    const bedNoise = ctx.createBufferSource();
    bedNoise.buffer = this.noiseBuffer;
    bedNoise.loop = true;
    const bedFilter = ctx.createBiquadFilter();
    bedFilter.type = 'bandpass';
    bedFilter.frequency.setValueAtTime(1450, now);
    bedFilter.Q.setValueAtTime(0.85, now);
    const bedGain = ctx.createGain();
    bedGain.gain.value = 0.08;
    bedNoise.connect(bedFilter);
    bedFilter.connect(bedGain);
    bedGain.connect(bus);
    bedNoise.start(now);

    const stopCallbacks: Array<() => void> = [];
    const intervals: number[] = [];

    if (channel === 0) {
      // CH 1 (64.2 MHz): The Hollow Carrier — deep resonant sub-harmonic drone
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      osc1.type = 'sine';
      osc2.type = 'triangle';
      osc1.frequency.setValueAtTime(55, now);
      osc2.frequency.setValueAtTime(82.41, now);

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(220, now);

      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(0.18, now);
      const lfoGain = ctx.createGain();
      lfoGain.gain.setValueAtTime(55, now);
      lfo.connect(lfoGain);
      lfoGain.connect(lp.frequency);

      const g1 = ctx.createGain();
      g1.gain.value = 0.42;
      const g2 = ctx.createGain();
      g2.gain.value = 0.16;

      osc1.connect(g1);
      osc2.connect(g2);
      g1.connect(lp);
      g2.connect(lp);
      lp.connect(bus);

      osc1.start(now);
      osc2.start(now);
      lfo.start(now);

      stopCallbacks.push(() => {
        osc1.stop();
        osc2.stop();
        lfo.stop();
      });
    } else if (channel === 1) {
      // CH 2 (79.8 MHz): Ghost Beacon — muffled shortwave Morse pulses ("404")
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(528, now);

      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(528, now);
      bp.Q.setValueAtTime(4.5, now);

      const gate = ctx.createGain();
      gate.gain.setValueAtTime(0.0001, now);

      osc.connect(bp);
      bp.connect(gate);
      gate.connect(bus);
      osc.start(now);

      // Rhythmic short/long beacon steps (0 = silent, 1 = dot, 2 = dash)
      const pattern = [1, 1, 1, 1, 2, 0, 2, 2, 2, 0, 1, 1, 1, 1, 2, 0, 0, 0];
      let step = 0;

      const tick = () => {
        if (!this.ctx || this.ctx.state !== 'running') return;
        const symbol = pattern[step % pattern.length];
        step += 1;
        const t = this.ctx.currentTime;
        if (symbol > 0) {
          const dur = symbol === 2 ? 0.24 : 0.09;
          gate.gain.cancelScheduledValues(t);
          gate.gain.setValueAtTime(0.0001, t);
          gate.gain.linearRampToValueAtTime(0.26, t + 0.015);
          gate.gain.setValueAtTime(0.24, t + dur);
          gate.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.04);
        }
      };

      tick();
      intervals.push(window.setInterval(tick, 340));
      stopCallbacks.push(() => osc.stop());
    } else if (channel === 2) {
      // CH 3 (93.5 MHz): Numbers Broadcast — eerie lo-fi interval chimes
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(980, now);
      bp.Q.setValueAtTime(1.8, now);
      bp.connect(bus);

      // Haunting minor-key 4-note repeating station interval
      const sequence = [329.63, 311.13, 246.94, 293.66, 0, 220.0, 246.94, 0];
      let idx = 0;

      const chime = () => {
        if (!this.ctx || this.ctx.state !== 'running') return;
        const freq = sequence[idx % sequence.length];
        idx += 1;
        if (freq <= 0) return;

        const t = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const over = this.ctx.createOscillator();
        const env = this.ctx.createGain();

        osc.type = 'triangle';
        over.type = 'sine';
        osc.frequency.setValueAtTime(freq, t);
        over.frequency.setValueAtTime(freq * 2.005, t);

        env.gain.setValueAtTime(0.0001, t);
        env.gain.exponentialRampToValueAtTime(0.22, t + 0.03);
        env.gain.exponentialRampToValueAtTime(0.0001, t + 0.72);

        const overGain = this.ctx.createGain();
        overGain.gain.value = 0.25;

        osc.connect(env);
        over.connect(overGain);
        overGain.connect(env);
        env.connect(bp);

        osc.start(t);
        over.start(t);
        osc.stop(t + 0.76);
        over.stop(t + 0.76);
      };

      chime();
      intervals.push(window.setInterval(chime, 860));
    } else if (channel === 3) {
      // CH 4 (101.7 MHz): Night Ionosphere — sweeping whistler waves & static drift
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(640, now);

      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(0.23, now);
      const lfoGain = ctx.createGain();
      lfoGain.gain.setValueAtTime(240, now);
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);

      const wGain = ctx.createGain();
      wGain.gain.value = 0.14;
      osc.connect(wGain);
      wGain.connect(bus);

      // Extra high-band atmospheric hiss drift
      const hiss = ctx.createBufferSource();
      hiss.buffer = this.noiseBuffer;
      hiss.loop = true;
      const hp = ctx.createBiquadFilter();
      hp.type = 'bandpass';
      hp.frequency.setValueAtTime(2400, now);
      hp.Q.setValueAtTime(2.8, now);
      const hGain = ctx.createGain();
      hGain.gain.value = 0.18;

      const sweepLfo = ctx.createOscillator();
      sweepLfo.type = 'sine';
      sweepLfo.frequency.setValueAtTime(0.14, now);
      const sweepGain = ctx.createGain();
      sweepGain.gain.setValueAtTime(900, now);
      sweepLfo.connect(sweepGain);
      sweepGain.connect(hp.frequency);

      hiss.connect(hp);
      hp.connect(hGain);
      hGain.connect(bus);

      osc.start(now);
      lfo.start(now);
      hiss.start(now);
      sweepLfo.start(now);

      stopCallbacks.push(() => {
        osc.stop();
        lfo.stop();
        hiss.stop();
        sweepLfo.stop();
      });
    } else {
      // CH 5 (108.4 MHz): Empty Broadcast Room — analog mains hum & slow relay tick
      const hum60 = ctx.createOscillator();
      const hum120 = ctx.createOscillator();
      hum60.type = 'sine';
      hum120.type = 'triangle';
      hum60.frequency.setValueAtTime(60, now);
      hum120.frequency.setValueAtTime(120, now);

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(210, now);

      const g60 = ctx.createGain();
      g60.gain.value = 0.34;
      const g120 = ctx.createGain();
      g120.gain.value = 0.12;

      hum60.connect(g60);
      hum120.connect(g120);
      g60.connect(lp);
      g120.connect(lp);
      lp.connect(bus);

      hum60.start(now);
      hum120.start(now);

      let isTock = false;
      const relayTick = () => {
        if (!this.ctx || this.ctx.state !== 'running') return;
        const t = this.ctx.currentTime;
        const click = this.ctx.createOscillator();
        const env = this.ctx.createGain();
        click.type = 'triangle';
        click.frequency.setValueAtTime(isTock ? 740 : 960, t);
        click.frequency.exponentialRampToValueAtTime(160, t + 0.025);
        isTock = !isTock;

        env.gain.setValueAtTime(0.0001, t);
        env.gain.linearRampToValueAtTime(0.18, t + 0.004);
        env.gain.exponentialRampToValueAtTime(0.0001, t + 0.045);

        click.connect(env);
        env.connect(bus);
        click.start(t);
        click.stop(t + 0.05);
      };

      relayTick();
      intervals.push(window.setInterval(relayTick, 1150));

      stopCallbacks.push(() => {
        hum60.stop();
        hum120.stop();
      });
    }

    this.channelHandle = {
      stop: () => {
        intervals.forEach((id) => window.clearInterval(id));
        if (this.ctx) {
          const t = this.ctx.currentTime;
          bus.gain.cancelScheduledValues(t);
          bus.gain.setTargetAtTime(0.0001, t, 0.045);
          window.setTimeout(() => {
            try {
              bedNoise.stop();
            } catch {
              // Ignore
            }
            stopCallbacks.forEach((fn) => {
              try {
                fn();
              } catch {
                // Ignore
              }
            });
            try {
              bus.disconnect();
            } catch {
              // Ignore
            }
          }, 160);
        }
      },
    };
  }

  private createNoiseBuffer(ctx: AudioContext, seconds: number): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * seconds);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const output = buffer.getChannelData(0);
    // Warm pink-tinted noise so static never sounds harsh
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.95 * b2 + white * 0.048;
      output[i] = (b0 + b1 + b2 + white * 0.14) * 0.7;
    }
    return buffer;
  }

  private makeSoftClipCurve(amount: number): Float32Array<ArrayBuffer> {
    const samples = 256;
    const buffer = new ArrayBuffer(samples * 4);
    const curve = new Float32Array(buffer);
    for (let i = 0; i < samples; i++) {
      const x = (i * 2) / samples - 1;
      curve[i] = ((3 + amount) * x * 20 * (Math.PI / 180)) / (Math.PI + amount * Math.abs(x));
    }
    return curve;
  }
}

export const radioAudioEngine = new RadioAudioEngine();
