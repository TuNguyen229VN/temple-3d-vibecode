// Forma Studio - Procedural Winter Soundscape & SFX Engine
// Implements atmospheric winter tones, gentle wind, water ambience, and interactive SFX

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.isEnabled = false;
    this.masterGain = null;
    this.ambientGain = null;
    this.windNode = null;
    this.droneOsc = null;
    this.listeners = [];
    this.lastTransitionTime = 0;
    this.lastInspectTime = 0;
  }

  init() {
    if (this.ctx) return;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    this.ctx = new AudioContext();

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.setValueAtTime(0.0, this.ctx.currentTime);
    this.masterGain.connect(this.ctx.destination);

    this.ambientGain = this.ctx.createGain();
    this.ambientGain.gain.setValueAtTime(0.65, this.ctx.currentTime);
    this.ambientGain.connect(this.masterGain);

    this.setupWinterWind();
    this.setupAtmosphericDrone();
    this.setupWaterLapping();
  }

  setupWinterWind() {
    if (!this.ctx) return;
    // Buffer for pink noise
    const bufferSize = this.ctx.sampleRate * 3;
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;

    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.04;
      b6 = white * 0.115926;
    }

    const whiteNoiseSource = this.ctx.createBufferSource();
    whiteNoiseSource.buffer = noiseBuffer;
    whiteNoiseSource.loop = true;

    // Resonant bandpass filter sweeping slowly like arctic wind
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(320, this.ctx.currentTime);
    filter.Q.setValueAtTime(3.5, this.ctx.currentTime);

    // LFO to modulate wind frequency
    const lfo = this.ctx.createOscillator();
    lfo.frequency.setValueAtTime(0.12, this.ctx.currentTime);
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.setValueAtTime(140, this.ctx.currentTime);
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    const windGain = this.ctx.createGain();
    windGain.gain.setValueAtTime(0.45, this.ctx.currentTime);

    whiteNoiseSource.connect(filter);
    filter.connect(windGain);
    windGain.connect(this.ambientGain);

    whiteNoiseSource.start();
    lfo.start();
  }

  setupAtmosphericDrone() {
    if (!this.ctx) return;
    // Deep harmonic chord (F# / C# slate blue mood)
    const baseFreqs = [55, 110, 164.81, 277.18];
    baseFreqs.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

      // Subtle detune for shimmer
      osc.detune.setValueAtTime((Math.random() - 0.5) * 8, this.ctx.currentTime);

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(450, this.ctx.currentTime);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.08 / (idx + 1), this.ctx.currentTime);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.ambientGain);

      osc.start();
    });
  }

  setupWaterLapping() {
    if (!this.ctx) return;
    // Gentle periodic water lapping noise burst
    const interval = 4500;
    const lap = () => {
      if (!this.isEnabled || !this.ctx) {
        setTimeout(lap, interval);
        return;
      }
      try {
        const time = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(120 + Math.random() * 40, time);
        osc.frequency.exponentialRampToValueAtTime(60, time + 0.8);

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(300, time);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.001, time);
        gain.gain.linearRampToValueAtTime(0.05, time + 0.3);
        gain.gain.exponentialRampToValueAtTime(0.0001, time + 1.2);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.ambientGain);

        osc.start(time);
        osc.stop(time + 1.3);
      } catch (e) {}
      setTimeout(lap, 3500 + Math.random() * 2500);
    };
    setTimeout(lap, 2000);
  }

  toggle() {
    if (!this.ctx) {
      this.init();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    this.isEnabled = !this.isEnabled;
    const time = this.ctx.currentTime;
    if (this.isEnabled) {
      this.masterGain.gain.cancelScheduledValues(time);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, time);
      this.masterGain.gain.linearRampToValueAtTime(0.85, time + 1.2);
    } else {
      this.masterGain.gain.cancelScheduledValues(time);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, time);
      this.masterGain.gain.linearRampToValueAtTime(0.0001, time + 0.8);
    }

    this.notify();
    return this.isEnabled;
  }

  playTransitionWhoosh() {
    if (!this.isEnabled || !this.ctx) return;
    const now = performance.now();
    if (now - this.lastTransitionTime < 800) return; // Prevent spam
    this.lastTransitionTime = now;

    try {
      const time = this.ctx.currentTime;
      const bufferSize = this.ctx.sampleRate * 0.8;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
      }

      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.setValueAtTime(2.0, time);
      filter.frequency.setValueAtTime(450, time);
      filter.frequency.exponentialRampToValueAtTime(140, time + 0.7);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.001, time);
      gain.gain.linearRampToValueAtTime(0.18, time + 0.2);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.75);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);

      noise.start(time);
      noise.stop(time + 0.8);
    } catch (e) {}
  }

  playInspectionChime() {
    if (!this.isEnabled || !this.ctx) return;
    const now = performance.now();
    if (now - this.lastInspectTime < 600) return;
    this.lastInspectTime = now;

    try {
      const time = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1760, time); // A6 pure crystal chime
      osc.frequency.exponentialRampToValueAtTime(2637, time + 0.08); // E7 harmonic

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.001, time);
      gain.gain.linearRampToValueAtTime(0.09, time + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.5);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(time);
      osc.stop(time + 0.55);
    } catch (e) {}
  }

  playClick() {
    if (!this.isEnabled || !this.ctx) return;
    try {
      const time = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(880, time);
      osc.frequency.exponentialRampToValueAtTime(220, time + 0.05);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.06, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.05);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(time);
      osc.stop(time + 0.06);
    } catch (e) {}
  }

  onStateChange(cb) {
    this.listeners.push(cb);
  }

  notify() {
    this.listeners.forEach(cb => cb(this.isEnabled));
  }
}

export const soundEngine = new SoundEngine();
