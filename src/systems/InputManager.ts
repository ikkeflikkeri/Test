/**
 * Centralized input system for the game.
 * Captures keyboard, mouse, and touch events and exposes
 * a clean query-based API so game systems don't couple
 * directly to DOM or Phaser event internals.
 */

export interface Vec2 {
  x: number;
  y: number;
}

export class InputManager {
  // Keyboard state
  private keys: Set<string> = new Set();
  private justPressedKeys: Set<string> = new Set();
  private justReleasedKeys: Set<string> = new Set();

  // Pointer state
  private pointerDown: boolean = false;
  private pointerJustDown: boolean = false;
  private pointerJustUp: boolean = false;
  private pointerPosition: Vec2 = { x: 0, y: 0 };
  private pointerDelta: Vec2 = { x: 0, y: 0 };

  // Movement intent (combined WASD + arrows)
  private moveDirection: Vec2 = { x: 0, y: 0 };

  private canvas: HTMLCanvasElement | null = null;

  /**
   * Bind event listeners to the game canvas.
   * Call once after the Phaser game canvas is available.
   */
  init(canvas: HTMLCanvasElement): void {
    this.canvas = canvas;

    // Keyboard
    window.addEventListener("keydown", this.onKeyDown);
    window.addEventListener("keyup", this.onKeyUp);

    // Pointer (mouse + touch)
    canvas.addEventListener("pointerdown", this.onPointerDown);
    canvas.addEventListener("pointerup", this.onPointerUp);
    canvas.addEventListener("pointermove", this.onPointerMove);
  }

  /**
   * Remove all event listeners. Call on game shutdown.
   */
  destroy(): void {
    window.removeEventListener("keydown", this.onKeyDown);
    window.removeEventListener("keyup", this.onKeyUp);

    if (this.canvas) {
      this.canvas.removeEventListener("pointerdown", this.onPointerDown);
      this.canvas.removeEventListener("pointerup", this.onPointerUp);
      this.canvas.removeEventListener("pointermove", this.onPointerMove);
    }
  }

  /**
   * Call once per frame at the start of the update step.
   * Updates derived state (movement direction) and clears
   * single-frame flags (justPressed / justReleased).
   */
  update(): void {
    // Compute movement direction from WASD / arrow keys
    this.moveDirection = { x: 0, y: 0 };

    if (this.keys.has("KeyA") || this.keys.has("ArrowLeft")) this.moveDirection.x -= 1;
    if (this.keys.has("KeyD") || this.keys.has("ArrowRight")) this.moveDirection.x += 1;
    if (this.keys.has("KeyW") || this.keys.has("ArrowUp")) this.moveDirection.y -= 1;
    if (this.keys.has("KeyS") || this.keys.has("ArrowDown")) this.moveDirection.y += 1;

    // Normalize diagonal to prevent faster movement
    const len = Math.sqrt(this.moveDirection.x ** 2 + this.moveDirection.y ** 2);
    if (len > 1) {
      this.moveDirection.x /= len;
      this.moveDirection.y /= len;
    }

    // Clear single-frame flags
    this.justPressedKeys.clear();
    this.justReleasedKeys.clear();
    this.pointerJustDown = false;
    this.pointerJustUp = false;
    this.pointerDelta = { x: 0, y: 0 };
  }

  // ── Keyboard queries ──────────────────────────────────

  isKeyDown(code: string): boolean {
    return this.keys.has(code);
  }

  wasJustPressed(code: string): boolean {
    return this.justPressedKeys.has(code);
  }

  wasJustReleased(code: string): boolean {
    return this.justReleasedKeys.has(code);
  }

  /** Normalized movement vector from WASD / arrows (-1..1 each axis). */
  getMovement(): Vec2 {
    return { ...this.moveDirection };
  }

  // ── Pointer queries ───────────────────────────────────

  isPointerDown(): boolean {
    return this.pointerDown;
  }

  wasPointerJustPressed(): boolean {
    return this.pointerJustDown;
  }

  wasPointerJustReleased(): boolean {
    return this.pointerJustUp;
  }

  getPointerPosition(): Vec2 {
    return { ...this.pointerPosition };
  }

  getPointerDelta(): Vec2 {
    return { ...this.pointerDelta };
  }

  // ── Internal event handlers ───────────────────────────

  private onKeyDown = (e: KeyboardEvent): void => {
    if (!this.keys.has(e.code)) {
      this.justPressedKeys.add(e.code);
    }
    this.keys.add(e.code);
    // Prevent default for game keys so the page doesn't scroll
    if (GAME_KEYS.has(e.code)) {
      e.preventDefault();
    }
  };

  private onKeyUp = (e: KeyboardEvent): void => {
    this.keys.delete(e.code);
    this.justReleasedKeys.add(e.code);
  };

  private onPointerDown = (e: PointerEvent): void => {
    this.pointerDown = true;
    this.pointerJustDown = true;
    this.updatePointerPosition(e);
  };

  private onPointerUp = (e: PointerEvent): void => {
    this.pointerDown = false;
    this.pointerJustUp = true;
    this.updatePointerPosition(e);
  };

  private onPointerMove = (e: PointerEvent): void => {
    const prev = { ...this.pointerPosition };
    this.updatePointerPosition(e);
    this.pointerDelta.x += this.pointerPosition.x - prev.x;
    this.pointerDelta.y += this.pointerPosition.y - prev.y;
  };

  private updatePointerPosition(e: PointerEvent): void {
    this.pointerPosition.x = e.clientX;
    this.pointerPosition.y = e.clientY;
  }
}

/** Keyboard codes the game uses — prevent-default only these. */
const GAME_KEYS = new Set([
  "KeyW", "KeyA", "KeyS", "KeyD",
  "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight",
  "Space", "ShiftLeft", "ShiftRight",
  "KeyM", "Backquote",
]);

/** Singleton instance — import and use everywhere. */
export const input = new InputManager();
