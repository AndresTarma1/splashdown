export class InputManager {
  private readonly keysDown = new Set<string>();
  private jumpP1Pressed = false;
  private jumpP2Pressed = false;
  private prevGamepadJumpPressed = false;
  private prevGamepadTacklePressed = false;
  private prevGamepadPausePressed = false;
  private hitP1Pressed = false;
  private hitP2Pressed = false;
  private tackleP1Pressed = false;
  private tackleP2Pressed = false;
  private pausePressed = false;

  constructor() {
    window.addEventListener("keydown", this.handleKeyDown);
    window.addEventListener("keyup", this.handleKeyUp);
    window.addEventListener("blur", this.handleBlur);
  }

  getP1MoveAxisX(): number {
    let axis = 0;
    if (this.keysDown.has("KeyA")) { axis -= 1; }
    if (this.keysDown.has("KeyD")) { axis += 1; }
    return axis;
  }

  getP1MoveAxisZ(): number {
    let axis = 0;
    if (this.keysDown.has("KeyW")) { axis -= 1; }
    if (this.keysDown.has("KeyS")) { axis += 1; }
    return axis;
  }

  getP2MoveAxisX(): number {
    let axis = 0;
    if (this.keysDown.has("ArrowLeft")) { axis -= 1; }
    if (this.keysDown.has("ArrowRight")) { axis += 1; }
    return axis;
  }

  getP2MoveAxisZ(): number {
    let axis = 0;
    if (this.keysDown.has("ArrowUp")) { axis -= 1; }
    if (this.keysDown.has("ArrowDown")) { axis += 1; }
    return axis;
  }

  consumeJumpP1Pressed(): boolean {
    const pressed = this.jumpP1Pressed;
    this.jumpP1Pressed = false;
    return pressed;
  }

  consumeJumpP2Pressed(): boolean {
    const pressed = this.jumpP2Pressed;
    this.jumpP2Pressed = false;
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

  consumeTackleP1Pressed(): boolean {
    const pressed = this.tackleP1Pressed;
    this.tackleP1Pressed = false;
    return pressed;
  }

  consumeTackleP2Pressed(): boolean {
    const pressed = this.tackleP2Pressed;
    this.tackleP2Pressed = false;
    return pressed;
  }

  consumePausePressed(): boolean {
    const pressed = this.pausePressed;
    this.pausePressed = false;
    return pressed;
  }

  update(): void {
    const gamepad = this.getGamepad();
    if (!gamepad) {
      this.prevGamepadJumpPressed = false;
      this.prevGamepadTacklePressed = false;
      this.prevGamepadPausePressed = false;
      return;
    }
    const jumpPressed = Boolean(gamepad.buttons[0]?.pressed); // Botón A
    if (jumpPressed && !this.prevGamepadJumpPressed) {
      this.jumpP1Pressed = true;
    }
    this.prevGamepadJumpPressed = jumpPressed;

    const tacklePressed = Boolean(gamepad.buttons[2]?.pressed); // Botón X
    if (tacklePressed && !this.prevGamepadTacklePressed) {
      this.tackleP1Pressed = true;
    }
    this.prevGamepadTacklePressed = tacklePressed;

    const pausePressed = Boolean(gamepad.buttons[9]?.pressed); // Botón Start
    if (pausePressed && !this.prevGamepadPausePressed) {
      this.pausePressed = true;
    }
    this.prevGamepadPausePressed = pausePressed;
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
      this.jumpP1Pressed = true;
    }
    if (event.code === "Numpad0") {
      this.jumpP2Pressed = true;
    }
    if (event.code === "KeyE") {
      this.hitP1Pressed = true;
    }
    if (event.code === "Numpad1") {
      this.hitP2Pressed = true;
    }
    if (event.code === "KeyQ") {
      this.tackleP1Pressed = true;
    }
    if (event.code === "Numpad2") {
      this.tackleP2Pressed = true;
    }
    if (event.code === "Escape") {
      this.pausePressed = true;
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
    this.jumpP1Pressed = false;
    this.jumpP2Pressed = false;
    this.prevGamepadJumpPressed = false;
    this.prevGamepadTacklePressed = false;
    this.prevGamepadPausePressed = false;
    this.hitP1Pressed = false;
    this.hitP2Pressed = false;
    this.tackleP1Pressed = false;
    this.tackleP2Pressed = false;
    this.pausePressed = false;
  };

  private isRelevantKey(code: string): boolean {
    return (
      code === "Space" ||
      code === "Numpad0" ||
      code === "KeyW" ||
      code === "KeyA" ||
      code === "KeyS" ||
      code === "KeyD" ||
      code === "KeyE" ||
      code === "Numpad1" ||
      code === "KeyQ" ||
      code === "Numpad2" ||
      code === "Escape" ||
      code === "ArrowUp" ||
      code === "ArrowDown" ||
      code === "ArrowLeft" ||
      code === "ArrowRight"
    );
  }
}
