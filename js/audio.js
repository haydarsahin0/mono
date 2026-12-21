/**
 * MONO // GÖTTINGEN — Generative Web Audio Techno/Rave Engine
 * Zero external MP3 dependencies. Synthesizes punchy Berlin/Göttingen minimal techno
 * kick, rolling bass, filtered hi-hats, and tension drop risers in real time,
 * feeding live bass energy directly into the WebGL thermal-silk shader.
 */

(function () {
  'use strict';

  const PRESETS = {
    default: { bpm: 132, root: 55.0, pattern: [1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0, 0, 1, 0, 0], cutoff: 520 },
    kara:    { bpm: 134, root: 51.91, pattern: [1, 0, 1, 0, 0, 1, 0, 1, 1, 0, 0, 1, 0, 1, 1, 0], cutoff: 640 },
    vexl:    { bpm: 138, root: 49.0, pattern: [1, 1, 0, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 0, 1], cutoff: 780 },
    nora:    { bpm: 128, root: 65.41, pattern: [1, 0, 0, 0, 1, 0, 1, 0, 0, 0, 1, 0, 1, 0, 0, 1], cutoff: 480 },
    sonde:   { bpm: 142, root: 46.25, pattern: [1, 0, 1, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 1], cutoff: 920 }
  };

  class MonoAudioEngine {
    constructor() {
      this.ctx = null;
      this.master = null;
      this.analyser = null;
      this.freqData = null;
      this.noiseBuffer = null;

      this.isPlaying = false;
      this.presetKey = 'default';
      this.bpm = PRESETS.default.bpm;
      this.step = 0;
      this.nextNoteTime = 0;
      this.timerId = null;

      this.bassEnergy = 0;
      this.riserOsc = null;
      this.riserGain = null;
    }

    init() {
      if (this.ctx) return;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;

      this.ctx = new AudioCtx();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.42;

      // Soft club compressor so kick & bass stay tight on phone speakers
      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.value = -14;
      comp.knee.value = 18;
      comp.ratio.value = 6;
      comp.attack.value = 0.004;
      comp.release.value = 0.14;

      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 64;
      this.analyser.smoothingTimeConstant = 0.78;
      this.freqData = new Uint8Array(this.analyser.frequencyBinCount);

      this.master.connect(comp);
      comp.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);

      // Pre-generate crisp white noise buffer for hi-hats & claps
      const sr = this.ctx.sampleRate;
      const buf = this.ctx.createBuffer(1, sr * 0.5, sr);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buf;
    }

    toggle() {
      if (this.isPlaying) {
        this.stop();
        return false;
      } else {
        this.start();
        return true;
      }
    }

    start(presetKey) {
      this.init();
      if (!this.ctx) return;
      if (this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
      if (presetKey && PRESETS[presetKey]) {
        this.presetKey = presetKey;
        this.bpm = PRESETS[presetKey].bpm;
      }
      if (this.isPlaying) return;

      this.isPlaying = true;
      this.step = 0;
      this.nextNoteTime = this.ctx.currentTime + 0.04;
      this.scheduler();
    }

    setPreset(presetKey) {
      if (!PRESETS[presetKey]) return;
      this.presetKey = presetKey;
      this.bpm = PRESETS[presetKey].bpm;
      if (!this.isPlaying) {
        this.start(presetKey);
      }
    }

    stop() {
      this.isPlaying = false;
      if (this.timerId) {
        clearTimeout(this.timerId);
        this.timerId = null;
      }
    }

    scheduler() {
      if (!this.isPlaying || !this.ctx) return;
      while (this.nextNoteTime < this.ctx.currentTime + 0.12) {
        this.scheduleStep(this.step, this.nextNoteTime);
        const secondsPer16th = (60.0 / this.bpm) / 4.0;
        this.nextNoteTime += secondsPer16th;
        this.step = (this.step + 1) % 16;
      }
      this.timerId = setTimeout(() => this.scheduler(), 25);
    }

    scheduleStep(step, time) {
      const preset = PRESETS[this.presetKey] || PRESETS.default;

      // Four-on-the-floor warehouse kick (steps 0, 4, 8, 12)
      if (step % 4 === 0) {
        this.playKick(time);
        const delayMs = Math.max(0, (time - this.ctx.currentTime) * 1000);
        setTimeout(() => {
          this.bassEnergy = 1.0;
        }, delayMs);
      }

      // Crisp offbeat open/closed hi-hat
      if (step % 4 === 2) {
        this.playHat(time, 0.11, 0.14);
      } else if (step % 2 === 1) {
        this.playHat(time, 0.035, 0.05);
      }

      // Subtle industrial clap/rim on 4 and 12
      if (step === 4 || step === 12) {
        this.playClap(time);
      }

      // Rolling hypnotic minimal acid bassline
      if (preset.pattern[step]) {
        const octaveShift = (step === 10 || step === 14) ? 1.5 : (step === 6 ? 1.189 : 1.0);
        const filterMod = preset.cutoff + Math.sin(time * 0.8) * 260;
        this.playBass(time, preset.root * octaveShift, filterMod);
      }
    }

    playKick(time) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(148, time);
      osc.frequency.exponentialRampToValueAtTime(42, time + 0.085);
      osc.frequency.exponentialRampToValueAtTime(28, time + 0.28);

      gain.gain.setValueAtTime(0.95, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.3);

      osc.connect(gain);
      gain.connect(this.master);
      osc.start(time);
      osc.stop(time + 0.32);
    }

    playHat(time, dur, vol) {
      if (!this.noiseBuffer) return;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const hp = this.ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(7600, time);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(vol, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + dur);

      src.connect(hp);
      hp.connect(gain);
      gain.connect(this.master);
      src.start(time);
      src.stop(time + dur + 0.02);
    }

    playClap(time) {
      if (!this.noiseBuffer) return;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1450, time);
      bp.Q.value = 2.2;

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.11, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.13);

      src.connect(bp);
      bp.connect(gain);
      gain.connect(this.master);
      src.start(time);
      src.stop(time + 0.15);
    }

    playBass(time, freq, cutoff) {
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, time);

      filter.type = 'lowpass';
      filter.Q.value = 6.5;
      filter.frequency.setValueAtTime(cutoff * 1.45, time);
      filter.frequency.exponentialRampToValueAtTime(140, time + 0.13);

      gain.gain.setValueAtTime(0.24, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.15);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.master);
      osc.start(time);
      osc.stop(time + 0.16);
    }

    // Hold-for-drop tension riser
    startRiser() {
      this.init();
      if (!this.ctx) return;
      if (this.ctx.state === 'suspended') this.ctx.resume();
      this.stopRiser();

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(75, now);
      osc.frequency.exponentialRampToValueAtTime(520, now + 1.5);

      filter.type = 'bandpass';
      filter.Q.value = 4.0;
      filter.frequency.setValueAtTime(220, now);
      filter.frequency.exponentialRampToValueAtTime(2400, now + 1.5);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.22, now + 1.4);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.master);
      osc.start(now);

      this.riserOsc = osc;
      this.riserGain = gain;
    }

    stopRiser(triggerDrop = false) {
      if (this.riserOsc && this.ctx) {
        const now = this.ctx.currentTime;
        try {
          this.riserGain.gain.cancelScheduledValues(now);
          this.riserGain.gain.setValueAtTime(this.riserGain.gain.value || 0.1, now);
          this.riserGain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
          this.riserOsc.stop(now + 0.09);
        } catch (e) {}
        this.riserOsc = null;
        this.riserGain = null;
      }

      if (triggerDrop && this.ctx) {
        // Sub-bass impact boom!
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(160, now);
        osc.frequency.exponentialRampToValueAtTime(30, now + 0.55);
        gain.gain.setValueAtTime(0.85, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
        osc.connect(gain);
        gain.connect(this.master);
        osc.start(now);
        osc.stop(now + 0.7);
        this.bassEnergy = 1.4;
      }
    }

    tickBass() {
      this.bassEnergy *= 0.88;
      if (this.bassEnergy < 0.005) this.bassEnergy = 0;
      return this.bassEnergy;
    }

    getSpectrum(count = 16) {
      const out = new Array(count).fill(0.12);
      if (!this.isPlaying || !this.analyser || !this.freqData) return out;
      this.analyser.getByteFrequencyData(this.freqData);
      for (let i = 0; i < count; i++) {
        const idx = Math.floor((i / count) * (this.freqData.length * 0.7));
        out[i] = Math.max(0.12, (this.freqData[idx] || 0) / 255);
      }
      return out;
    }
  }

  window.MonoAudioEngine = MonoAudioEngine;
})();
