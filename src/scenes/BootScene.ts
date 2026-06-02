import Phaser from "phaser";

/**
 * Boot scene — shows the game title briefly, then hands off
 * to GameScene which runs the actual game loop.
 */
export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: "BootScene" });
  }

  create(): void {
    const { width, height } = this.scale;

    // Dark background matching the GDD art direction
    const bg = this.add.graphics();
    bg.fillStyle(0x0a0a0f, 1);
    bg.fillRect(0, 0, width, height);

    // Subtle grid pattern (arena feel per GDD)
    const grid = this.add.graphics();
    grid.lineStyle(1, 0x1a1a2e, 0.3);
    const gridSize = 32;
    for (let x = 0; x <= width; x += gridSize) {
      grid.lineBetween(x, 0, x, height);
    }
    for (let y = 0; y <= height; y += gridSize) {
      grid.lineBetween(0, y, width, y);
    }

    // Title text
    const title = this.add.text(width / 2, height / 2 - 30, "DRIFTWELL", {
      fontFamily: "monospace",
      fontSize: "48px",
      color: "#c8b860",
    });
    title.setOrigin(0.5);

    // Subtitle
    const subtitle = this.add.text(width / 2, height / 2 + 30, "Loading...", {
      fontFamily: "monospace",
      fontSize: "16px",
      color: "#555577",
    });
    subtitle.setOrigin(0.5);

    // Transition to GameScene after 1 second
    this.time.delayedCall(1000, () => {
      this.scene.start("GameScene");
    });
  }
}
