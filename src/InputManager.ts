export class InputManager {
  private readonly keysDown = new Set<string>();
  private jumpPressed = false;
  private prevGamepadJumpPressed = false;
  private hitP1Pressed = false;
  private hitP2Pressed = false;

  constructor() {
    window.addEventListener("keydown", this.handleKeyDown);
    window.addEventListener("keyup", this.handleKeyUp);
    window.addEventListener("blur", this.handleBlur);
  }

  getMoveAxisX(): number {
    let axis = 0;
    if (this.keysDown.has("KeyA") || this.keysDown.has("ArrowLeft")) {
      axis -= 1;
    }
    if (this.keysDown.has("KeyD") || this.keysDown.has("ArrowRight")) {
      axis += 1;
    }
    const gamepad = this.getGamepad();
    if (gamepad) {
      const stick = Math.abs(gamepad.axes[0] ?? 0) > 0.2 ? gamepad.axes[0] : 0;
      axis += stick;
    }
    return Math.max(-1, Math.min(1, axis));
  }

  getMoveAxisZ(): number {
    let axis = 0;
    if (this.keysDown.has("KeyW") || this.keysDown.has("ArrowUp")) {
      axis -= 1;
    }
    if (this.keysDown.has("KeyS") || this.keysDown.has("ArrowDown")) {
      axis += 1;
    }
    const gamepad = this.getGamepad();
    if (gamepad) {
      const stick = Math.abs(gamepad.axes[1] ?? 0) > 0.2 ? gamepad.axes[1] : 0;
      axis += stick;
    }
    return Math.max(-1, Math.min(1, axis));
  }

  consumeJumpPressed(): boolean {
    const pressed = this.jumpPressed;
    this.jumpPressed = false;
    return pressed;
  }

  consumeHitP1Pressed(): boolean {
    const pressed = this.hitP1Pressed;
    this.hitP1Pressed = false;
    return pressed;
  }

  consumeHitP2Pressed(): boolean {
    const pressed = this.hitP2Pressed;
    this.hitP2Pressed = false;
    return pressed;
  }

  update(): void {
    const gamepad = this.getGamepad();
    if (!gamepad) {
      this.prevGamepadJumpPressed = false;
      return;
    }
    const jumpPressed = Boolean(gamepad.buttons[0]?.pressed);
    if (jumpPressed && !this.prevGamepadJumpPressed) {
      this.jumpPressed = true;
    }
    this.prevGamepadJumpPressed = jumpPressed;
  }

  private getGamepad(): Gamepad | null {
    const pads = navigator.getGamepads();
    return pads[0] ?? null;
  }

  private handleKeyDown = (event: KeyboardEvent): void => {
    if (this.isRelevantKey(event.code)) {
      event.preventDefault();
    }
    if (event.code === "Space") {
      this.jumpPressed = true;
    }
    if (event.code === "KeyE") {
      this.hitP1Pressed = true;
    }
    if (event.code === "Numpad1") {
      this.hitP2Pressed = true;
    }
    this.keysDown.add(event.code);
  };

  private handleKeyUp = (event: KeyboardEvent): void => {
    if (this.isRelevantKey(event.code)) {
      event.preventDefault();
    }
    this.keysDown.delete(event.code);
  };

  private handleBlur = (): void => {
    this.keysDown.clear();
    this.jumpPressed = false;
    this.prevGamepadJumpPressed = false;
    this.hitP1Pressed = false;
    this.hitP2Pressed = false;
  };

  private isRelevantKey(code: string): boolean {
    return (
      code === "Space" ||
      code === "KeyW" ||
      code === "KeyA" ||
      code === "KeyS" ||
      code === "KeyD" ||
      code === "KeyE" ||
      code === "Numpad1" ||
      code === "ArrowUp" ||
      code === "ArrowDown" ||
      code === "ArrowLeft" ||
      code === "ArrowRight"
    );
  }
}
