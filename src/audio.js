// Sintetizador Web Audio API (efeitos + trilha emocionante da viatura)
class SoundFX {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.musicTimer = null;
    this.musicStep = 0;
  }

  ensureContext() {
    if (!this.ctx && typeof window !== "undefined") {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume();
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.muted) this.stopChaseMusic();
    return this.muted;
  }

  playTone(freq, duration, type = "sine", volume = 0.08) {
    if (this.muted) return;
    this.ensureContext();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

    gain.gain.setValueAtTime(volume, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + duration);
  }

  beep(proximityRatio) {
    const freq = 420 + proximityRatio * 700;
    this.playTone(freq, 0.07, "square", 0.04);
  }

  hit() {
    this.playTone(150, 0.22, "sawtooth", 0.12);
    setTimeout(() => this.playTone(110, 0.25, "sawtooth", 0.1), 80);
  }

  repair() {
    this.playTone(523.25, 0.1, "triangle", 0.1);
    setTimeout(() => this.playTone(659.25, 0.1, "triangle", 0.1), 90);
    setTimeout(() => this.playTone(783.99, 0.2, "triangle", 0.12), 180);
  }

  victory() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      setTimeout(() => this.playTone(n, 0.22, "triangle", 0.12), idx * 130);
    });
  }

  gameOver() {
    const notes = [330, 293.66, 261.63, 196];
    notes.forEach((n, idx) => {
      setTimeout(() => this.playTone(n, 0.25, "sawtooth", 0.09), idx * 160);
    });
  }

  coffee() {
    this.playTone(440, 0.08, "sine", 0.07);
    setTimeout(() => this.playTone(554.37, 0.12, "sine", 0.08), 80);
  }

  alarm() {
    this.playTone(880, 0.14, "sawtooth", 0.09);
    setTimeout(() => this.playTone(660, 0.14, "sawtooth", 0.09), 160);
    setTimeout(() => this.playTone(880, 0.14, "sawtooth", 0.09), 320);
  }

  phonePing() {
    this.playTone(987.77, 0.07, "sine", 0.08);
    setTimeout(() => this.playTone(1318.5, 0.12, "sine", 0.08), 80);
  }

  voiceBlip(baseFreq = 340) {
    const jitter = (Math.random() - 0.5) * 70;
    this.playTone(baseFreq + jitter, 0.038, "triangle", 0.045);
  }

  startChaseMusic() {
    this.stopChaseMusic();
    if (this.muted) return;
    this.ensureContext();

    // Linha de baixo pulsante + melodia de ação 8-bit
    const bass = [110, 110, 130.81, 146.83, 110, 110, 164.81, 146.83];
    const lead = [440, 523.25, 587.33, 659.25, 587.33, 523.25, 659.25, 783.99];
    this.musicStep = 0;

    this.musicTimer = setInterval(() => {
      if (this.muted) return;
      const idx = this.musicStep % bass.length;
      this.playTone(bass[idx], 0.12, "sawtooth", 0.035);
      if (this.musicStep % 2 === 0) {
        this.playTone(lead[(this.musicStep / 2) % lead.length], 0.14, "square", 0.03);
      }
      this.musicStep += 1;
    }, 150);
  }

  stopChaseMusic() {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}

window.soundFX = new SoundFX();
