/**
 * Centralized audio system for the Driftwell prototype.
 *
 * Generates all placeholder sounds procedurally via the Web Audio API
 * so no external audio files are required. Provides a clean API for
 * BGM (looping music) and SFX (one-shot sound effects) with:
 *   - Master volume and per-category (BGM / SFX) volume controls
 *   - Mute toggle
 *   - Overlap-safe SFX playback (rapid events don't glitch)
 *
 * Usage:
 *   const audio = new AudioManager();
 *   audio.init();                    // call once after user gesture
 *   audio.playBgm();                 // start background music
 *   audio.playSfx("dash");           // trigger a one-shot effect
 *   audio.toggleMute();              // mute / unmute
 */

// ── Public types ──────────────────────────────────────────────

export type SfxName = "dash" | "hurt" | "gameOver" | "xpPickup" | "shoot";

export const SFX_NAMES: readonly SfxName[] = [
  "dash",
  "hurt",
  "gameOver",
  "xpPickup",
  "shoot",
] as const;

// ── Internal helpers ──────────────────────────────────────────

/** Cooldown tracker to prevent the same SFX from firing more than
 *  once per `minIntervalMs`. Rapid-fire events (shoot, xpPickup)
 *  need this to avoid audio glitching. */
class SfxCooldown {
  private lastPlayed: Map<string, number> = new Map();

  constructor(private minIntervalMs: number = 50) {}

  /** Returns true if enough time has passed since the last play of `name`. */
  canPlay(name: string, now: number): boolean {
    const last = this.lastPlayed.get(name) ?? 0;
    return now - last >= this.minIntervalMs;
  }

  /** Record that `name` was played at `now`. */
  record(name: string, now: number): void {
    this.lastPlayed.set(name, now);
  }
}

// ── Procedural sound generators ───────────────────────────────
// Each returns an AudioBuffer with a short synthesized sound.

function generateDash(ctx: BaseAudioContext): AudioBuffer {
  const sr = ctx.sampleRate;
  const dur = 0.15;
  const len = Math.floor(sr * dur);
  const buf = ctx.createBuffer(1, len, sr);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) {
    const t = i / sr;
    const env = 1 - t / dur; // quick fade-out
    // Rising sweep 400Hz → 800Hz
    const freq = 400 + 400 * (t / dur);
    data[i] = Math.sin(2 * Math.PI * freq * t) * env * 0.25;
  }
  return buf;
}

function generateHurt(ctx: BaseAudioContext): AudioBuffer {
  const sr = ctx.sampleRate;
  const dur = 0.25;
  const len = Math.floor(sr * dur);
  const buf = ctx.createBuffer(1, len, sr);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) {
    const t = i / sr;
    const env = Math.max(0, 1 - t / dur);
    // Low buzz + noise = impact feel
    const tone = Math.sin(2 * Math.PI * 120 * t) * 0.4;
    const noise = (Math.random() * 2 - 1) * 0.3;
    data[i] = (tone + noise) * env * 0.3;
  }
  return buf;
}

function generateGameOver(ctx: BaseAudioContext): AudioBuffer {
  const sr = ctx.sampleRate;
  const dur = 1.0;
  const len = Math.floor(sr * dur);
  const buf = ctx.createBuffer(1, len, sr);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) {
    const t = i / sr;
    const env = Math.max(0, 1 - t / dur);
    // Descending tone 300Hz → 80Hz
    const freq = 300 - 220 * (t / dur);
    data[i] = Math.sin(2 * Math.PI * freq * t) * env * 0.3;
  }
  return buf;
}

function generateXpPickup(ctx: BaseAudioContext): AudioBuffer {
  const sr = ctx.sampleRate;
  const dur = 0.08;
  const len = Math.floor(sr * dur);
  const buf = ctx.createBuffer(1, len, sr);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) {
    const t = i / sr;
    const env = 1 - t / dur;
    // High chime 880Hz
    data[i] = Math.sin(2 * Math.PI * 880 * t) * env * 0.15;
  }
  return buf;
}

function generateShoot(ctx: BaseAudioContext): AudioBuffer {
  const sr = ctx.sampleRate;
  const dur = 0.1;
  const len = Math.floor(sr * dur);
  const buf = ctx.createBuffer(1, len, sr);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) {
    const t = i / sr;
    const env = Math.max(0, 1 - t / dur);
    // Short bright blip 600Hz
    data[i] = Math.sin(2 * Math.PI * 600 * t) * env * 0.2;
  }
  return buf;
}

/** Generate a looping ambient pad for background music. */
function generateBgmLoop(ctx: BaseAudioContext): AudioBuffer {
  const sr = ctx.sampleRate;
  // 4-second loop
  const dur = 4.0;
  const len = Math.floor(sr * dur);
  const buf = ctx.createBuffer(1, len, sr);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) {
    const t = i / sr;
    // Layered sine waves for dark ambient pad
    const a = Math.sin(2 * Math.PI * 55 * t) * 0.15;  // A1 sub-bass
    const b = Math.sin(2 * Math.PI * 82.5 * t) * 0.1;  // E2
    const c = Math.sin(2 * Math.PI * 110 * t) * 0.08;   // A2
    const d = Math.sin(2 * Math.PI * 165 * t) * 0.05;   // E3 shimmer
    // Slow LFO modulation for movement
    const lfo = 0.7 + 0.3 * Math.sin(2 * Math.PI * 0.25 * t);
    data[i] = (a + b + c * lfo + d * lfo * 0.5) * 0.6;
  }
  return buf;
}

// ── Main AudioManager class ───────────────────────────────────

export class AudioManager {
  // Web Audio nodes
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private bgmGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;

  // Buffers (created once in init)
  private sfxBuffers: Map<SfxName, AudioBuffer> = new Map();
  private bgmBuffer: AudioBuffer | null = null;

  // BGM state
  private bgmSource: AudioBufferSourceNode | null = null;
  private bgmPlaying: boolean = false;

  // SFX cooldown to prevent overlap glitching
  private sfxCooldown: SfxCooldown = new SfxCooldown(40);

  // Volume state (0..1)
  private _masterVolume: number = 0.7;
  private _bgmVolume: number = 0.5;
  private _sfxVolume: number = 0.8;
  private _muted: boolean = false;

  // ── Public API ────────────────────────────────────────

  /** Master volume (0..1). */
  get masterVolume(): number {
    return this._masterVolume;
  }
  set masterVolume(v: number) {
    this._masterVolume = Phaser.Math.Clamp(v, 0, 1);
    this.applyVolumes();
  }

  /** BGM volume (0..1), relative to master. */
  get bgmVolume(): number {
    return this._bgmVolume;
  }
  set bgmVolume(v: number) {
    this._bgmVolume = Phaser.Math.Clamp(v, 0, 1);
    this.applyVolumes();
  }

  /** SFX volume (0..1), relative to master. */
  get sfxVolume(): number {
    return this._sfxVolume;
  }
  set sfxVolume(v: number) {
    this._sfxVolume = Phaser.Math.Clamp(v, 0, 1);
    this.applyVolumes();
  }

  /** Whether audio is currently muted. */
  get muted(): boolean {
    return this._muted;
  }

  /**
   * Initialize the audio system. Must be called after a user gesture
   * (click, keypress, etc.) to satisfy browser autoplay policies.
   */
  init(): void {
    if (this.ctx) return; // already initialized

    this.ctx = new AudioContext();

    // Create gain node chain: master → (bgm / sfx)
    this.masterGain = this.ctx.createGain();
    this.masterGain.connect(this.ctx.destination);

    this.bgmGain = this.ctx.createGain();
    this.bgmGain.connect(this.masterGain);

    this.sfxGain = this.ctx.createGain();
    this.sfxGain.connect(this.masterGain);

    // Generate all procedural audio buffers
    this.generateBuffers();

    // Apply initial volumes
    this.applyVolumes();

    console.log("[AudioManager] Initialized with procedural audio");
  }

  /** Resume AudioContext if suspended (browser autoplay policy). */
  async resume(): Promise<void> {
    if (this.ctx?.state === "suspended") {
      await this.ctx.resume();
    }
  }

  /** Start playing background music. No-op if already playing. */
  playBgm(): void {
    if (!this.ctx || !this.bgmBuffer || this.bgmPlaying) return;

    this.bgmSource = this.ctx.createBufferSource();
    this.bgmSource.buffer = this.bgmBuffer;
    this.bgmSource.loop = true;
    this.bgmSource.connect(this.bgmGain!);
    this.bgmSource.start();
    this.bgmPlaying = true;
  }

  /** Stop background music. */
  stopBgm(): void {
    if (this.bgmSource) {
      this.bgmSource.stop();
      this.bgmSource.disconnect();
      this.bgmSource = null;
    }
    this.bgmPlaying = false;
  }

  /**
   * Play a one-shot sound effect. Respects cooldown to prevent
   * audio glitching during rapid events.
   */
  playSfx(name: SfxName): void {
    if (!this.ctx || this._muted) return;

    const now = this.ctx.currentTime * 1000; // ms
    if (!this.sfxCooldown.canPlay(name, now)) return;
    this.sfxCooldown.record(name, now);

    const buffer = this.sfxBuffers.get(name);
    if (!buffer) return;

    const source = this.ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(this.sfxGain!);
    source.start();
  }

  /** Toggle mute on/off. Returns the new muted state. */
  toggleMute(): boolean {
    this._muted = !this._muted;
    this.applyVolumes();
    return this._muted;
  }

  /**
   * Set muted state directly.
   */
  setMuted(muted: boolean): void {
    this._muted = muted;
    this.applyVolumes();
  }

  /** Tear down all audio resources. Call on game shutdown. */
  destroy(): void {
    this.stopBgm();
    if (this.ctx) {
      this.ctx.close();
      this.ctx = null;
    }
    this.masterGain = null;
    this.bgmGain = null;
    this.sfxGain = null;
    this.sfxBuffers.clear();
    this.bgmBuffer = null;
  }

  // ── Private ───────────────────────────────────────────

  private generateBuffers(): void {
    const ctx = this.ctx!;

    // SFX buffers
    this.sfxBuffers.set("dash", generateDash(ctx));
    this.sfxBuffers.set("hurt", generateHurt(ctx));
    this.sfxBuffers.set("gameOver", generateGameOver(ctx));
    this.sfxBuffers.set("xpPickup", generateXpPickup(ctx));
    this.sfxBuffers.set("shoot", generateShoot(ctx));

    // BGM buffer
    this.bgmBuffer = generateBgmLoop(ctx);
  }

  private applyVolumes(): void {
    const effective = this._muted ? 0 : this._masterVolume;
    if (this.masterGain) {
      this.masterGain.gain.value = effective;
    }
    if (this.bgmGain) {
      this.bgmGain.gain.value = this._bgmVolume;
    }
    if (this.sfxGain) {
      this.sfxGain.gain.value = this._sfxVolume;
    }
  }
}

/** Singleton instance — import and use everywhere. */
export const audio = new AudioManager();
