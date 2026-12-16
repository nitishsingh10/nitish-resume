/**
 * Procedural Web Audio synthesizer for workstation interactions.
 * Produces tactile mechanical switches, lamp toggles, boot chimes,
 * servo pulses, and a gentle lo-fi ambient pad without external audio assets.
 */
class WorkstationSoundEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.muted = false;
    this.volume = 0.45;
    this.lofiActive = false;
    this.lofiNodes = null;
    this.lofiTimer = null;
  }

  ensureContext() {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : this.volume;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : this.volume, this.ctx.currentTime, 0.03);
    }
  }

  setVolume(vol) {
    this.volume = Math.max(0, Math.min(1, Number(vol) || 0));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : this.volume, this.ctx.currentTime, 0.03);
    }
  }

  playTone({ freq = 440, endFreq = null, type = 'sine', duration = 0.14, gain = 0.18, delay = 0 } = {}) {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (endFreq && endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), start + duration);
    }

    env.gain.setValueAtTime(0.0001, start);
    env.gain.exponentialRampToValueAtTime(gain, start + Math.min(0.015, duration * 0.25));
    env.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    osc.connect(env);
    env.connect(this.masterGain);
    osc.start(start);
    osc.stop(start + duration + 0.02);
  }

  playBootChime() {
    this.playTone({ freq: 261.63, type: 'triangle', duration: 0.42, gain: 0.14, delay: 0 });
    this.playTone({ freq: 392.0, type: 'sine', duration: 0.48, gain: 0.13, delay: 0.06 });
    this.playTone({ freq: 523.25, type: 'sine', duration: 0.62, gain: 0.12, delay: 0.12 });
    this.playTone({ freq: 659.25, type: 'triangle', duration: 0.72, gain: 0.08, delay: 0.18 });
  }

  playSleepWhoosh() {
    this.playTone({ freq: 480, endFreq: 130, type: 'sine', duration: 0.34, gain: 0.14 });
    this.playTone({ freq: 240, endFreq: 95, type: 'triangle', duration: 0.3, gain: 0.1, delay: 0.05 });
  }

  playLampSwitch(isOn) {
    this.playTone({ freq: isOn ? 920 : 640, endFreq: isOn ? 1420 : 410, type: 'square', duration: 0.045, gain: 0.1 });
    this.playTone({ freq: isOn ? 520 : 320, type: 'triangle', duration: 0.07, gain: 0.09, delay: 0.015 });
  }

  playKeyClick(pitchShift = 0) {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const base = 175 + (pitchShift % 9) * 14;
    this.playTone({ freq: base, endFreq: 72, type: 'triangle', duration: 0.045, gain: 0.16 });
    this.playTone({ freq: 1180 + (pitchShift % 5) * 90, endFreq: 420, type: 'sine', duration: 0.02, gain: 0.07 });
  }

  playServoPulse() {
    this.playTone({ freq: 210, endFreq: 340, type: 'sawtooth', duration: 0.14, gain: 0.06 });
    this.playTone({ freq: 440, endFreq: 560, type: 'triangle', duration: 0.1, gain: 0.06, delay: 0.09 });
  }

  playAiPulse() {
    this.playTone({ freq: 523.25, type: 'sine', duration: 0.24, gain: 0.1 });
    this.playTone({ freq: 783.99, type: 'sine', duration: 0.32, gain: 0.09, delay: 0.08 });
  }

  playSoftPop() {
    this.playTone({ freq: 380, endFreq: 660, type: 'sine', duration: 0.09, gain: 0.11 });
  }

  toggleLofiAmbience(nextState) {
    const shouldPlay = typeof nextState === 'boolean' ? nextState : !this.lofiActive;
    if (!shouldPlay) {
      this.stopLofi();
      return false;
    }

    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return false;
    this.stopLofi();
    this.lofiActive = true;

    const padGain = ctx.createGain();
    padGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    padGain.gain.linearRampToValueAtTime(0.085, ctx.currentTime + 1.1);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 620;
    filter.Q.value = 0.7;

    padGain.connect(filter);
    filter.connect(this.masterGain);

    // Warm subtle vinyl noise layer
    const bufferSize = ctx.sampleRate * 2;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i += 1) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.03 * white) / 1.03;
      data[i] = lastOut * 0.45;
    }
    const noiseSrc = ctx.createBufferSource();
    noiseSrc.buffer = noiseBuffer;
    noiseSrc.loop = true;

    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = 'bandpass';
    noiseFilter.frequency.value = 900;
    noiseFilter.Q.value = 0.8;

    const noiseGain = ctx.createGain();
    noiseGain.gain.value = 0.035;
    noiseSrc.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(this.masterGain);
    noiseSrc.start();

    const chords = [
      [220.0, 261.63, 329.63, 392.0], // Am7
      [174.61, 220.0, 261.63, 329.63], // Fmaj7
      [196.0, 246.94, 293.66, 349.23], // G6
      [164.81, 196.0, 246.94, 293.66], // Em7
    ];
    let chordIndex = 0;

    const triggerChord = () => {
      if (!this.lofiActive || !this.ctx) return;
      const now = this.ctx.currentTime;
      const notes = chords[chordIndex % chords.length];
      chordIndex += 1;

      notes.forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const voiceGain = this.ctx.createGain();
        osc.type = idx === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, now);
        voiceGain.gain.setValueAtTime(0.0001, now);
        voiceGain.gain.linearRampToValueAtTime(0.18 / notes.length, now + 0.45);
        voiceGain.gain.exponentialRampToValueAtTime(0.0001, now + 3.4);
        osc.connect(voiceGain);
        voiceGain.connect(padGain);
        osc.start(now);
        osc.stop(now + 3.5);
      });
    };

    triggerChord();
    this.lofiTimer = window.setInterval(triggerChord, 3200);
    this.lofiNodes = { padGain, noiseSrc };
    return true;
  }

  stopLofi() {
    this.lofiActive = false;
    if (this.lofiTimer) {
      window.clearInterval(this.lofiTimer);
      this.lofiTimer = null;
    }
    if (this.lofiNodes) {
      try {
        this.lofiNodes.noiseSrc.stop();
      } catch {
        // Ignore already stopped source
      }
      try {
        this.lofiNodes.padGain.disconnect();
      } catch {
        // Ignore disconnected gain
      }
      this.lofiNodes = null;
    }
  }
}

export const soundEngine = new WorkstationSoundEngine();
