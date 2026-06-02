import Phaser from "phaser";
import { BootScene } from "./scenes/BootScene";
import { GameScene } from "./scenes/GameScene";
import { GAME } from "./config/gameConfig";

const game = new Phaser.Game({
  type: Phaser.AUTO,
  width: GAME.WIDTH,
  height: GAME.HEIGHT,
  parent: document.body,
  backgroundColor: GAME.BG_COLOR,
  physics: {
    default: "arcade",
    arcade: {
      gravity: { x: 0, y: 0 },
    },
  },
  scene: [BootScene, GameScene],
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  // Target 60fps, use custom fixed timestep in GameScene
  fps: {
    target: 60,
    forceSetTimeOut: false,
  },
});

export default game;
