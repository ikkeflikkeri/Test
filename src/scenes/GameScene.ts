import Phaser from "phaser";
import { input } from "@/systems/InputManager";
import { audio } from "@/systems/AudioManager";
import { GAME } from "@/config/gameConfig";

/**
 * The main gameplay scene. This IS the core game loop:
 *   init → create → (update → render)ₙ
 *
 * Phaser calls update() every frame with delta time.
 * We use a fixed timestep accumulator pattern so
 * physics/state updates at a consistent rate regardless
 * of frame rate jitter.
 */

const FIXED_STEP = 1000 / 60; // 60 Hz fixed update
const MAX_ACCUMULATOR = 250; // prevent spiral-of-death

export class GameScene extends Phaser.Scene {
  // Fixed timestep accumulator
  private accumulator: number = 0;

  // Scene elapsed time (for animations, etc.)
  private elapsed: number = 0;

  constructor() {
    super({ key: "GameScene" });
  }

  init(): void {
    this.accumulator = 0;
    this.elapsed = 0;
  }

  create(): void {
    const { width, height } = this.scale;

    // Initialize input system with the game canvas
    const canvas = this.game.canvas;
    input.init(canvas);

    // Initialize audio system (requires user gesture — BootScene
    // transition counts as interaction for most browsers)
    audio.init();
    audio.resume();
    audio.playBgm();

    // Mute toggle cooldown
    this.muteToggleCooldown = 0;

    // Dark background
    const bg = this.add.graphics();
    bg.fillStyle(0x0a0a0f, 1);
    bg.fillRect(0, 0, width, height);

    // Grid overlay (arena feel)
    this.drawGrid(width, height);

    // "DRIFTWELL" title
    const title = this.add.text(width / 2, 60, "DRIFTWELL", {
      fontFamily: "monospace",
      fontSize: "32px",
      color: "#c8b860",
    });
    title.setOrigin(0.5);

    // Instructions
    const instructions = this.add.text(width / 2, height - 40,
      "WASD / Arrows to move  |  Space to dash  |  M mute  |  ` debug",
      {
        fontFamily: "monospace",
        fontSize: "12px",
        color: "#555577",
      },
    );
    instructions.setOrigin(0.5);

    // Mute indicator
    this.muteText = this.add.text(width - 10, 10, "🔊", {
      fontFamily: "monospace",
      fontSize: "16px",
      color: "#555577",
    });
    this.muteText.setOrigin(1, 0);
    this.muteText.setDepth(1000);

    // Player rectangle (placeholder)
    const player = this.add.rectangle(
      width / 2, height / 2, 24, 24, 0xc8b860,
    );
    player.setStrokeStyle(1, 0xeedd88);

    // Store player reference for update
    this.player = player;
    this.playerSpeed = 150;
    this.playerX = player.x;
    this.playerY = player.y;

    // Debug overlay (initially hidden)
    this.debugText = this.add.text(10, 10, "", {
      fontFamily: "monospace",
      fontSize: "13px",
      color: "#88ff88",
    });
    this.debugText.setDepth(1000);
    this.debugText.setVisible(false);
    this.debugVisible = false;

    // FPS tracking
    this.fpsFrames = 0;
    this.fpsTime = 0;
    this.fpsDisplay = 0;

    // Listen for debug toggle
    this.debugToggleCooldown = 0;

    // Dash state tracking
    this.isDashing = false;
    this.dashTimer = 0;
    this.dashCooldownTimer = 0;
    this.dashDir = { x: 0, y: 0 };

    console.log("[GameScene] Core game loop initialized");
  }

  /**
   * Main update loop — called by Phaser every frame.
   * Uses fixed timestep accumulator for deterministic updates.
   */
  update(_time: number, delta: number): void {
    // Clamp delta to prevent spiral-of-death after tab switch
    const dt = Math.min(delta, MAX_ACCUMULATOR);
    this.elapsed += dt;

    // FPS calculation
    this.fpsFrames++;
    this.fpsTime += dt;
    if (this.fpsTime >= 1000) {
      this.fpsDisplay = Math.round((this.fpsFrames * 1000) / this.fpsTime);
      this.fpsFrames = 0;
      this.fpsTime = 0;
    }

    // Debug toggle (backtick key)
    this.debugToggleCooldown -= dt;
    if (input.wasJustPressed("Backquote") && this.debugToggleCooldown <= 0) {
      this.debugVisible = !this.debugVisible;
      this.debugText.setVisible(this.debugVisible);
      this.debugToggleCooldown = 300; // debounce
    }

    // Mute toggle (M key)
    this.muteToggleCooldown -= dt;
    if (input.wasJustPressed("KeyM") && this.muteToggleCooldown <= 0) {
      const muted = audio.toggleMute();
      this.muteText.setText(muted ? "🔇" : "🔊");
      this.muteToggleCooldown = 300;
    }

    // Fixed timestep accumulator pattern
    this.accumulator += dt;
    while (this.accumulator >= FIXED_STEP) {
      this.fixedUpdate(FIXED_STEP);
      this.accumulator -= FIXED_STEP;
    }

    // Render interpolation factor (for smooth visuals between fixed steps)
    const alpha = this.accumulator / FIXED_STEP;

    // Update input at end of frame so next frame has clean state
    this.renderFrame(alpha);

    // Clear single-frame input flags AFTER update + render
    input.update();

    // Update debug overlay
    if (this.debugVisible) {
      this.debugText.setText([
        `FPS: ${this.fpsDisplay}`,
        `Delta: ${dt.toFixed(1)}ms`,
        `Accum: ${this.accumulator.toFixed(1)}ms`,
        `Player: (${this.playerX.toFixed(0)}, ${this.playerY.toFixed(0)})`,
        `Move: (${this.lastMove.x.toFixed(2)}, ${this.lastMove.y.toFixed(2)})`,
      ].join("\n"));
    }
  }

  /**
   * Fixed-rate game state update. All physics and state
   * changes happen here at a consistent 60 Hz.
   */
  private fixedUpdate(step: number): void {
    const { width, height } = this.scale;

    // Read input
    const move = input.getMovement();
    this.lastMove = move;

    // Dash handling
    this.dashCooldownTimer -= step;
    if (this.isDashing) {
      this.dashTimer -= step;
      if (this.dashTimer <= 0) {
        this.isDashing = false;
      }
    } else if (input.wasJustPressed("Space") && this.dashCooldownTimer <= 0) {
      this.isDashing = true;
      this.dashTimer = 150;
      this.dashCooldownTimer = 1500;
      this.dashDir = { x: move.x, y: move.y };
      // Default to forward if not moving
      if (this.dashDir.x === 0 && this.dashDir.y === 0) {
        this.dashDir = { x: 0, y: -1 };
      }
      audio.playSfx("dash");
    }

    // Determine speed and direction
    const speed = this.isDashing ? 400 : this.playerSpeed;
    const dir = this.isDashing ? this.dashDir : move;

    // Apply movement to player
    const dx = dir.x * speed * (step / 1000);
    const dy = dir.y * speed * (step / 1000);

    this.playerX += dx;
    this.playerY += dy;

    // Clamp to bounds (player is 24x24, so offset by 12)
    const halfSize = 12;
    this.playerX = Phaser.Math.Clamp(this.playerX, halfSize, width - halfSize);
    this.playerY = Phaser.Math.Clamp(this.playerY, halfSize, height - halfSize);

    // Placeholder: trigger shoot SFX when moving (simulates auto-attack)
    if (!this.isDashing && (move.x !== 0 || move.y !== 0)) {
      this.shootTimer -= step;
      if (this.shootTimer <= 0) {
        audio.playSfx("shoot");
        this.shootTimer = 800;
      }
    } else {
      this.shootTimer = 0;
    }
  }

  /**
   * Render step — update visual positions based on game state.
   * Uses interpolation alpha for sub-step smoothness.
   */
  private renderFrame(_alpha: number): void {
    // Directly set player position (for simplicity; full interpolation
    // would lerp between previous and current state using alpha)
    this.player.setPosition(this.playerX, this.playerY);
  }

  private drawGrid(width: number, height: number): void {
    const grid = this.add.graphics();
    grid.lineStyle(1, 0x1a1a2e, 0.3);
    const gridSize = 32;
    for (let x = 0; x <= width; x += gridSize) {
      grid.lineBetween(x, 0, x, height);
    }
    for (let y = 0; y <= height; y += gridSize) {
      grid.lineBetween(0, y, width, y);
    }
  }

  shutdown(): void {
    audio.stopBgm();
    input.destroy();
  }

  // Type-safe property declarations (initialized in create)
  private player!: Phaser.GameObjects.Rectangle;
  private playerSpeed: number = 0;
  private playerX: number = 0;
  private playerY: number = 0;
  private debugText!: Phaser.GameObjects.Text;
  private debugVisible: boolean = false;
  private debugToggleCooldown: number = 0;
  private muteToggleCooldown: number = 0;
  private muteText!: Phaser.GameObjects.Text;
  private fpsFrames: number = 0;
  private fpsTime: number = 0;
  private fpsDisplay: number = 0;
  private lastMove: { x: number; y: number } = { x: 0, y: 0 };
  private isDashing: boolean = false;
  private dashTimer: number = 0;
  private dashCooldownTimer: number = 0;
  private dashDir: { x: number; y: number } = { x: 0, y: 0 };
  private shootTimer: number = 0;
}
