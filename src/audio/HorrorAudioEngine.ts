/**
 * Web Audio API Sound Synthesizer for "Shadows of the Pagoda"
 * Generates authentic Cambodian horror atmospheric soundscapes,
 * Buddhist temple bells, Khmer Tro Sau drone, dynamic heartbeat,
 * binaural footsteps, radio static, and jumpscare stingers.
 */

class HorrorAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private ambientGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private isInitialized = false;
  private isMuted = false;

  // Continuous sound loops
  private ambientOscillators: OscillatorNode[] = [];
  private cricketTimer: number | null = null;
  private windNode: AudioBufferSourceNode | null = null;
  private droneGain: GainNode | null = null;

  // Dynamic Heartbeat loop
  private heartbeatInterval: number | null = null;
  private currentBpm = 65;
  private isHeartbeatRunning = false;

  // Radio Audio
  private radioStaticNode: AudioBufferSourceNode | null = null;
  private radioGain: GainNode | null = null;

  public init() {
    if (this.isInitialized && this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
      return;
    }

    try {
      const AudioCtxClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtxClass();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.85, this.ctx.currentTime);

      this.ambientGain = this.ctx.createGain();
      this.ambientGain.gain.setValueAtTime(0.6, this.ctx.currentTime);
      this.ambientGain.connect(this.masterGain);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.setValueAtTime(0.5, this.ctx.currentTime);
      this.musicGain.connect(this.masterGain);

      this.masterGain.connect(this.ctx.destination);

      this.isInitialized = true;
      this.startNightAmbience();
    } catch (e) {
      console.warn('AudioContext failed to start:', e);
    }
  }

  public setMasterVolume(vol: number) {
    if (!this.ctx || !this.masterGain) return;
    this.masterGain.gain.setValueAtTime(Math.max(0, Math.min(1, vol)), this.ctx.currentTime);
  }

  public toggleMute(): boolean {
    if (!this.masterGain || !this.ctx) return false;
    this.isMuted = !this.isMuted;
    this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : 0.85, this.ctx.currentTime);
    return this.isMuted;
  }

  // --- AMBIENCE GENERATION ---
  public startNightAmbience() {
    if (!this.ctx || !this.ambientGain) return;

    // 1. Low jungle wind noise
    const bufferSize = this.ctx.sampleRate * 4;
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = (Math.random() * 2 - 1) * 0.2;
    }

    const whiteNoise = this.ctx.createBufferSource();
    whiteNoise.buffer = noiseBuffer;
    whiteNoise.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(180, this.ctx.currentTime);
    filter.Q.setValueAtTime(1.2, this.ctx.currentTime);

    const windGain = this.ctx.createGain();
    windGain.gain.setValueAtTime(0.18, this.ctx.currentTime);

    whiteNoise.connect(filter);
    filter.connect(windGain);
    windGain.connect(this.ambientGain);

    whiteNoise.start();
    this.windNode = whiteNoise;

    // 2. Continuous eerie low drone (dark pagoda atmosphere)
    const droneOsc = this.ctx.createOscillator();
    droneOsc.type = 'sawtooth';
    droneOsc.frequency.setValueAtTime(55, this.ctx.currentTime); // A1 note

    const droneFilter = this.ctx.createBiquadFilter();
    droneFilter.type = 'lowpass';
    droneFilter.frequency.setValueAtTime(120, this.ctx.currentTime);

    this.droneGain = this.ctx.createGain();
    this.droneGain.gain.setValueAtTime(0.12, this.ctx.currentTime);

    droneOsc.connect(droneFilter);
    droneFilter.connect(this.droneGain);
    this.droneGain.connect(this.ambientGain);
    droneOsc.start();
    this.ambientOscillators.push(droneOsc);

    // 3. Periodic night crickets and bamboo creaks
    this.startCricketChirps();
  }

  private startCricketChirps() {
    if (this.cricketTimer) clearInterval(this.cricketTimer);
    this.cricketTimer = window.setInterval(() => {
      if (!this.ctx || !this.ambientGain) return;
      if (Math.random() > 0.4) {
        this.playCricketChirp();
      }
      if (Math.random() > 0.8) {
        this.playBambooCreak();
      }
    }, 2800);
  }

  private playCricketChirp() {
    if (!this.ctx || !this.ambientGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    const baseFreq = 4200 + Math.random() * 800;
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq + 300, now + 0.08);

    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.04, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

    osc.connect(gain);
    gain.connect(this.ambientGain);

    osc.start(now);
    osc.stop(now + 0.15);
  }

  private playBambooCreak() {
    if (!this.ctx || !this.ambientGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(90, now + 0.6);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(320, now);
    filter.Q.setValueAtTime(4.0, now);

    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(0.07, now + 0.2);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.7);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.ambientGain);

    osc.start(now);
    osc.stop(now + 0.75);
  }

  // --- TRADITIONAL BUDDHIST TEMPLE BELLS ---
  public playTempleBell(tone: 'HIGH' | 'MED' | 'LOW' = 'MED') {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;

    const baseFrequencies = {
      HIGH: 587.33, // D5
      MED: 440.0,   // A4
      LOW: 220.0,   // A3
    };

    const freq = baseFrequencies[tone];
    // Create rich harmonic overtone series for resonant brass temple bell
    const harmonics = [1, 1.52, 2.01, 2.76, 3.82];
    const amplitudes = [0.45, 0.25, 0.18, 0.1, 0.05];

    harmonics.forEach((h, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq * h, now);

      const decayTime = 4.5 - idx * 0.6;
      gain.gain.setValueAtTime(amplitudes[idx], now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + decayTime);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(now);
      osc.stop(now + decayTime + 0.1);
    });

    // Sub-bass thump of the wooden striker
    const strikeOsc = this.ctx.createOscillator();
    const strikeGain = this.ctx.createGain();
    strikeOsc.type = 'triangle';
    strikeOsc.frequency.setValueAtTime(80, now);
    strikeOsc.frequency.exponentialRampToValueAtTime(30, now + 0.18);
    strikeGain.gain.setValueAtTime(0.3, now);
    strikeGain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

    strikeOsc.connect(strikeGain);
    strikeGain.connect(this.masterGain);
    strikeOsc.start(now);
    strikeOsc.stop(now + 0.25);
  }

  // --- KHMER TRO SAU (Bowed Fiddle Dissonant Horror Wail) ---
  public playTroSauWail(duration = 2.5) {
    if (!this.ctx || !this.musicGain) return;
    const now = this.ctx.currentTime;

    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    osc1.type = 'sawtooth';
    osc2.type = 'sawtooth';

    // Khmer microtonal tension pitch glide
    osc1.frequency.setValueAtTime(370, now);
    osc1.frequency.linearRampToValueAtTime(362, now + duration * 0.5);
    osc1.frequency.linearRampToValueAtTime(385, now + duration);

    osc2.frequency.setValueAtTime(372, now); // Detuned for beating dissonance
    osc2.frequency.linearRampToValueAtTime(365, now + duration * 0.5);
    osc2.frequency.linearRampToValueAtTime(387, now + duration);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(800, now);
    filter.Q.setValueAtTime(6.0, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.18, now + 0.4);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + duration + 0.1);
    osc2.stop(now + duration + 0.1);
  }

  // --- DYNAMIC HEARTBEAT SYSTEM ---
  public updateHeartbeat(bpm: number, isTense: boolean) {
    this.currentBpm = Math.max(50, Math.min(170, bpm));
    if (isTense && !this.isHeartbeatRunning) {
      this.startHeartbeatLoop();
    } else if (!isTense && this.isHeartbeatRunning) {
      this.stopHeartbeatLoop();
    }
  }

  private startHeartbeatLoop() {
    this.isHeartbeatRunning = true;
    const playBeat = () => {
      if (!this.isHeartbeatRunning) return;
      this.playSingleHeartbeat();
      const intervalMs = (60 / this.currentBpm) * 1000;
      this.heartbeatInterval = window.setTimeout(playBeat, intervalMs);
    };
    playBeat();
  }

  private stopHeartbeatLoop() {
    this.isHeartbeatRunning = false;
    if (this.heartbeatInterval) {
      clearTimeout(this.heartbeatInterval);
      this.heartbeatInterval = null;
    }
  }

  public playSingleHeartbeat() {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;

    // Lub (first pulse)
    const osc1 = this.ctx.createOscillator();
    const gain1 = this.ctx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(75, now);
    osc1.frequency.exponentialRampToValueAtTime(38, now + 0.12);
    gain1.gain.setValueAtTime(0.4, now);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    osc1.connect(gain1);
    gain1.connect(this.masterGain);
    osc1.start(now);
    osc1.stop(now + 0.18);

    // Dub (second pulse slightly delayed)
    const osc2 = this.ctx.createOscillator();
    const gain2 = this.ctx.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(65, now + 0.12);
    osc2.frequency.exponentialRampToValueAtTime(32, now + 0.22);
    gain2.gain.setValueAtTime(0.3, now + 0.12);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
    osc2.connect(gain2);
    gain2.connect(this.masterGain);
    osc2.start(now + 0.12);
    osc2.stop(now + 0.28);
  }

  // --- FOOTSTEPS SOUNDS ---
  public playFootstep(surface: 'WOOD' | 'DIRT' | 'STONE' = 'WOOD', isRunning = false) {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;

    const noiseBuffer = this.ctx.createBuffer(1, this.ctx.sampleRate * 0.12, this.ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < noiseBuffer.length; i++) {
      output[i] = (Math.random() * 2 - 1) * (1 - i / noiseBuffer.length);
    }

    const noiseNode = this.ctx.createBufferSource();
    noiseNode.buffer = noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    if (surface === 'WOOD') {
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(260, now);
      filter.Q.setValueAtTime(2.5, now);
    } else if (surface === 'DIRT') {
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(180, now);
    } else {
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(650, now);
      filter.Q.setValueAtTime(1.8, now);
    }

    const gain = this.ctx.createGain();
    const volume = isRunning ? 0.25 : 0.14;
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);

    noiseNode.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    noiseNode.start(now);
  }

  // --- FLASHLIGHT CLICK ---
  public playFlashlightClick(turnOn: boolean) {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'square';
    osc.frequency.setValueAtTime(turnOn ? 900 : 750, now);
    osc.frequency.exponentialRampToValueAtTime(turnOn ? 1400 : 400, now + 0.04);

    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  // --- ITEM PICKUP SOUND ---
  public playItemPickup() {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const notes = [523.25, 659.25, 783.99]; // C5, E5, G5 chime

    notes.forEach((note, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(note, now + idx * 0.06);
      gain.gain.setValueAtTime(0.18, now + idx * 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.06 + 0.25);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now + idx * 0.06);
      osc.stop(now + idx * 0.06 + 0.3);
    });
  }

  public playDoorCreak(opening: boolean) {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(opening ? 118 : 92, now);
    osc.frequency.exponentialRampToValueAtTime(opening ? 63 : 54, now + 0.72);
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(410, now);
    filter.Q.setValueAtTime(5.5, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.1, now + 0.1);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.78);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.8);
  }

  // --- GHOST JUMPSCARE STINGER ---
  public playJumpscareStinger() {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;

    // 1. Violent screeching dissonant cluster
    const freqs = [310, 445, 620, 890, 1260];
    freqs.forEach((f) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, now);
      osc.frequency.linearRampToValueAtTime(f * 1.6, now + 0.4);
      gain.gain.setValueAtTime(0.35, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 1.2);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 1.3);
    });

    // 2. Heavy bass impact
    const subOsc = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(110, now);
    subOsc.frequency.exponentialRampToValueAtTime(25, now + 0.5);
    subGain.gain.setValueAtTime(0.8, now);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
    subOsc.connect(subGain);
    subGain.connect(this.masterGain);
    subOsc.start(now);
    subOsc.stop(now + 0.65);
  }

  // --- GHOST WHISPER / SIGH ---
  public playGhostWhisper() {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;

    const noiseBuffer = this.ctx.createBuffer(1, this.ctx.sampleRate * 1.5, this.ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.sin((i / data.length) * Math.PI);
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1400, now);
    filter.frequency.linearRampToValueAtTime(950, now + 1.5);
    filter.Q.setValueAtTime(5.0, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.16, now + 0.5);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.5);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    noise.start(now);
  }

  // --- RADIO STATIC & TUNING SWEEP ---
  public startRadioStatic(intensity = 0.5) {
    if (!this.ctx || !this.masterGain) return;
    this.stopRadioStatic();

    const bufferSize = this.ctx.sampleRate * 2;
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    noise.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1200, this.ctx.currentTime);
    filter.Q.setValueAtTime(1.5, this.ctx.currentTime);

    this.radioGain = this.ctx.createGain();
    this.radioGain.gain.setValueAtTime(intensity * 0.25, this.ctx.currentTime);

    noise.connect(filter);
    filter.connect(this.radioGain);
    this.radioGain.connect(this.masterGain);

    noise.start();
    this.radioStaticNode = noise;
  }

  public setRadioStaticFrequency(freqNormalized: number) {
    if (!this.radioGain || !this.ctx) return;
    // Modulate noise based on tuning proximity
    const gainVal = Math.max(0.05, Math.min(0.4, 0.4 - Math.abs(freqNormalized - 0.5) * 0.4));
    this.radioGain.gain.setValueAtTime(gainVal, this.ctx.currentTime);
  }

  public stopRadioStatic() {
    if (this.radioStaticNode) {
      try {
        this.radioStaticNode.stop();
        this.radioStaticNode.disconnect();
      } catch {
        // already stopped
      }
      this.radioStaticNode = null;
    }
  }

  // --- SACRED PUZZLE CHIME ---
  public playPuzzleSuccess() {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const notes = [440, 554.37, 659.25, 880]; // A major arpeggio
    notes.forEach((n, i) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(n, now + i * 0.1);
      gain.gain.setValueAtTime(0.2, now + i * 0.1);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.1 + 0.8);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now + i * 0.1);
      osc.stop(now + i * 0.1 + 0.9);
    });
  }
}

export const horrorAudio = new HorrorAudioEngine();
