// Procedural Web Audio API cosmic synth engine + real-time FFT analyzer

const MOODS = {
  nebula: {
    id: 'nebula',
    label: 'Nebula Drift',
    tempoMs: 560,
    chord: [146.83, 220.0, 261.63, 329.63, 392.0], // Dm9 atmospheric pad
    arp: [293.66, 349.23, 440.0, 523.25, 659.25, 587.33, 440.0, 392.0],
    bassHz: 73.42, // D2
    padWave: 'sawtooth',
    filterHz: 780,
    lfoRate: 0.14,
  },
  cyber: {
    id: 'cyber',
    label: 'Cyber Pulse',
    tempoMs: 280,
    chord: [130.81, 196.0, 233.08, 311.13], // Cm7
    arp: [261.63, 311.13, 392.0, 466.16, 523.25, 392.0, 311.13, 196.0],
    bassHz: 65.41, // C2
    padWave: 'triangle',
    filterHz: 1150,
    lfoRate: 0.35,
  },
  zen: {
    id: 'zen',
    label: 'Focus Drone',
    tempoMs: 920,
    chord: [110.0, 164.81, 220.0, 329.63], // A5 / sus
    arp: [440.0, 523.25, 659.25, 783.99, 659.25, 523.25],
    bassHz: 55.0, // A1
    padWave: 'sine',
    filterHz: 620,
    lfoRate: 0.08,
  },
};

class AmbientAudioEngine {
  constructor() {
    this.ctx = null;
    this.analyser = null;
    this.masterGain = null;
    this.musicGain = null;
    this.filter = null;
    this.padNodes = [];
    this.arpTimer = null;
    this.stepIndex = 0;

    this.state = {
      playing: false,
      muted: false,
      volume: 0.45,
      mood: 'nebula',
      hasInteracted: false,
    };

    this.listeners = new Set();
    this.freqData = null;
    this.metrics = {
      bass: 0,
      mid: 0,
      high: 0,
      overall: 0,
      bands: new Array(16).fill(0),
      playing: false,
    };
  }

  subscribe(listener) {
    this.listeners.add(listener);
    listener({ ...this.state });
    return () => this.listeners.delete(listener);
  }

  emit() {
    const snapshot = { ...this.state };
    this.listeners.forEach((fn) => fn(snapshot));
  }

  getState() {
    return { ...this.state };
  }

  getMoods() {
    return Object.values(MOODS);
  }

  ensureContext() {
    if (this.ctx) return true;
    if (typeof window === 'undefined') return false;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;

    this.ctx = new AudioCtx();

    this.analyser = this.ctx.createAnalyser();
    this.analyser.fftSize = 128;
    this.analyser.smoothingTimeConstant = 0.84;
    this.freqData = new Uint8Array(this.analyser.frequencyBinCount);

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0;

    this.musicGain = this.ctx.createGain();
    this.musicGain.gain.value = 0.85;

    this.filter = this.ctx.createBiquadFilter();
    this.filter.type = 'lowpass';
    this.filter.frequency.value = MOODS[this.state.mood].filterHz;
    this.filter.Q.value = 2.2;

    // Gentle stereo-style delay space
    const delay = this.ctx.createDelay(1.0);
    delay.delayTime.value = 0.34;
    const delayFeedback = this.ctx.createGain();
    delayFeedback.gain.value = 0.36;
    const delayWet = this.ctx.createGain();
    delayWet.gain.value = 0.28;

    delay.connect(delayFeedback);
    delayFeedback.connect(delay);
    delay.connect(delayWet);

    this.musicGain.connect(this.filter);
    this.filter.connect(this.masterGain);
    this.filter.connect(delay);
    delayWet.connect(this.masterGain);

    this.masterGain.connect(this.analyser);
    this.analyser.connect(this.ctx.destination);

    return true;
  }

  startSynthLayers() {
    if (!this.ctx || !this.musicGain) return;
    this.stopSynthLayers();

    const moodCfg = MOODS[this.state.mood] || MOODS.nebula;
    const now = this.ctx.currentTime;

    this.filter.frequency.setTargetAtTime(moodCfg.filterHz, now, 0.25);

    // Filter LFO breathing
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    lfo.type = 'sine';
    lfo.frequency.value = moodCfg.lfoRate;
    lfoGain.gain.value = 240;
    lfo.connect(lfoGain);
    lfoGain.connect(this.filter.frequency);
    lfo.start(now);
    this.padNodes.push(lfo, lfoGain);

    // Warm sub bass
    const subOsc = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    subOsc.type = 'sine';
    subOsc.frequency.value = moodCfg.bassHz;
    subGain.gain.value = 0.22;
    subOsc.connect(subGain);
    subGain.connect(this.musicGain);
    subOsc.start(now);
    this.padNodes.push(subOsc, subGain);

    // Lush chord pad voices with slight detune
    moodCfg.chord.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = moodCfg.padWave;
      osc.frequency.value = freq;
      osc.detune.value = (idx % 2 === 0 ? -1 : 1) * (5 + idx * 1.5);
      gain.gain.value = 0.055 / Math.sqrt(moodCfg.chord.length);
      osc.connect(gain);
      gain.connect(this.musicGain);
      osc.start(now);
      this.padNodes.push(osc, gain);
    });

    // Melodic crystalline arpeggio step sequencer
    this.stepIndex = 0;
    const triggerStep = () => {
      if (!this.ctx || !this.state.playing) return;
      const t = this.ctx.currentTime;
      const cfg = MOODS[this.state.mood] || MOODS.nebula;
      const note = cfg.arp[this.stepIndex % cfg.arp.length];
      this.stepIndex += 1;

      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();

      osc.type = this.state.mood === 'cyber' ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(note, t);

      const peak = this.state.mood === 'cyber' ? 0.085 : 0.065;
      env.gain.setValueAtTime(0.0001, t);
      env.gain.exponentialRampToValueAtTime(peak, t + 0.04);
      env.gain.exponentialRampToValueAtTime(0.0001, t + cfg.tempoMs / 1000 * 1.45);

      osc.connect(env);
      env.connect(this.musicGain);
      osc.start(t);
      osc.stop(t + cfg.tempoMs / 1000 * 1.55);
    };

    triggerStep();
    this.arpTimer = window.setInterval(triggerStep, moodCfg.tempoMs);
  }

  stopSynthLayers() {
    if (this.arpTimer) {
      window.clearInterval(this.arpTimer);
      this.arpTimer = null;
    }
    this.padNodes.forEach((node) => {
      try {
        if (typeof node.stop === 'function') node.stop();
        node.disconnect();
      } catch {
        // Ignore already-stopped nodes
      }
    });
    this.padNodes = [];
  }

  async play() {
    if (!this.ensureContext()) return;
    if (this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }

    this.state.playing = true;
    this.state.hasInteracted = true;
    this.startSynthLayers();
    this.applyGain();
    this.emit();
  }

  pause() {
    if (!this.ctx || !this.masterGain) return;
    this.state.playing = false;
    const now = this.ctx.currentTime;
    this.masterGain.gain.setTargetAtTime(0, now, 0.08);
    window.setTimeout(() => {
      if (!this.state.playing) this.stopSynthLayers();
    }, 220);
    this.emit();
  }

  togglePlay() {
    if (this.state.playing) {
      this.pause();
    } else {
      this.play();
    }
  }

  setMuted(muted) {
    this.state.muted = Boolean(muted);
    this.state.hasInteracted = true;
    this.applyGain();
    this.emit();
  }

  toggleMute() {
    this.setMuted(!this.state.muted);
  }

  setVolume(vol) {
    this.state.volume = Math.max(0, Math.min(1, Number(vol)));
    if (this.state.volume > 0 && this.state.muted) {
      this.state.muted = false;
    }
    this.applyGain();
    this.emit();
  }

  setMood(moodId) {
    if (!MOODS[moodId] || this.state.mood === moodId) return;
    this.state.mood = moodId;
    if (this.state.playing) {
      this.startSynthLayers();
    }
    this.emit();
  }

  applyGain() {
    if (!this.ctx || !this.masterGain) return;
    const target = this.state.playing && !this.state.muted ? this.state.volume * 0.55 : 0;
    this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.09);
  }

  getMetrics() {
    if (!this.analyser || !this.freqData || !this.state.playing || this.state.muted) {
      // Smooth decay back to zero when paused
      this.metrics.bass *= 0.9;
      this.metrics.mid *= 0.9;
      this.metrics.high *= 0.9;
      this.metrics.overall *= 0.9;
      for (let i = 0; i < 16; i++) {
        this.metrics.bands[i] *= 0.88;
      }
      this.metrics.playing = false;
      return this.metrics;
    }

    this.analyser.getByteFrequencyData(this.freqData);
    const len = this.freqData.length; // 64 bins

    let bassSum = 0;
    let midSum = 0;
    let highSum = 0;

    for (let i = 0; i < 8; i++) bassSum += this.freqData[i];
    for (let i = 8; i < 28; i++) midSum += this.freqData[i];
    for (let i = 28; i < len; i++) highSum += this.freqData[i];

    const bass = bassSum / (8 * 255);
    const mid = midSum / (20 * 255);
    const high = highSum / (Math.max(1, len - 28) * 255);
    const overall = bass * 0.48 + mid * 0.34 + high * 0.18;

    this.metrics.bass = bass;
    this.metrics.mid = mid;
    this.metrics.high = high;
    this.metrics.overall = overall;
    this.metrics.playing = true;

    const stride = Math.max(1, Math.floor(len / 16));
    for (let b = 0; b < 16; b++) {
      this.metrics.bands[b] = this.freqData[b * stride] / 255;
    }

    return this.metrics;
  }
}

export const audioEngine = new AmbientAudioEngine();
