export class GestorEntradas {
  private readonly teclasPresionadas = new Set<string>();
  private saltoP1Presionado = false;
  private saltoP2Presionado = false;
  private prevGamepadSaltoPresionado = false;
  private prevGamepadTacleoPresionado = false;
  private prevGamepadPausaPresionado = false;
  private golpeP1Presionado = false;
  private golpeP2Presionado = false;
  private tacleoP1Presionado = false;
  private tacleoP2Presionado = false;
  private pausaPresionado = false;
  private alternarCamaraPresionado = false;

  constructor() {
    window.addEventListener("keydown", this.handleKeyDown);
    window.addEventListener("keyup", this.handleKeyUp);
    window.addEventListener("blur", this.handleBlur);
  }

  getMoveAxisP1X(): number {
    let eje = 0;
    if (this.teclasPresionadas.has("KeyA")) { eje -= 1; }
    if (this.teclasPresionadas.has("KeyD")) { eje += 1; }
    return eje;
  }

  getMoveAxisP1Z(): number {
    let eje = 0;
    if (this.teclasPresionadas.has("KeyW")) { eje -= 1; }
    if (this.teclasPresionadas.has("KeyS")) { eje += 1; }
    return eje;
  }

  getMoveAxisP2X(): number {
    let eje = 0;
    if (this.teclasPresionadas.has("ArrowLeft")) { eje -= 1; }
    if (this.teclasPresionadas.has("ArrowRight")) { eje += 1; }
    return eje;
  }

  getMoveAxisP2Z(): number {
    let eje = 0;
    if (this.teclasPresionadas.has("ArrowUp")) { eje -= 1; }
    if (this.teclasPresionadas.has("ArrowDown")) { eje += 1; }
    return eje;
  }

  consumeJumpP1Pressed(): boolean {
    const presionado = this.saltoP1Presionado;
    this.saltoP1Presionado = false;
    return presionado;
  }

  consumeJumpP2Pressed(): boolean {
    const presionado = this.saltoP2Presionado;
    this.saltoP2Presionado = false;
    return presionado;
  }

  consumeHitP1Pressed(): boolean {
    const presionado = this.golpeP1Presionado;
    this.golpeP1Presionado = false;
    return presionado;
  }

  consumeHitP2Pressed(): boolean {
    const presionado = this.golpeP2Presionado;
    this.golpeP2Presionado = false;
    return presionado;
  }

  consumeTackleP1Pressed(): boolean {
    const presionado = this.tacleoP1Presionado;
    this.tacleoP1Presionado = false;
    return presionado;
  }

  consumeTackleP2Pressed(): boolean {
    const presionado = this.tacleoP2Presionado;
    this.tacleoP2Presionado = false;
    return presionado;
  }

  consumePausePressed(): boolean {
    const presionado = this.pausaPresionado;
    this.pausaPresionado = false;
    return presionado;
  }

  consumeToggleCameraPressed(): boolean {
    const presionado = this.alternarCamaraPresionado;
    this.alternarCamaraPresionado = false;
    return presionado;
  }

  update(): void {
    const gamepad = this.getGamepad();
    if (!gamepad) {
      this.prevGamepadSaltoPresionado = false;
      this.prevGamepadTacleoPresionado = false;
      this.prevGamepadPausaPresionado = false;
      return;
    }
    const saltoPresionado = Boolean(gamepad.buttons[0]?.pressed);
    if (saltoPresionado && !this.prevGamepadSaltoPresionado) {
      this.saltoP1Presionado = true;
    }
    this.prevGamepadSaltoPresionado = saltoPresionado;

    const tacleoPresionado = Boolean(gamepad.buttons[2]?.pressed);
    if (tacleoPresionado && !this.prevGamepadTacleoPresionado) {
      this.tacleoP1Presionado = true;
    }
    this.prevGamepadTacleoPresionado = tacleoPresionado;

    const pausaPresionado = Boolean(gamepad.buttons[9]?.pressed);
    if (pausaPresionado && !this.prevGamepadPausaPresionado) {
      this.pausaPresionado = true;
    }
    this.prevGamepadPausaPresionado = pausaPresionado;
  }

  private getGamepad(): Gamepad | null {
    const mandos = navigator.getGamepads();
    return mandos[0] ?? null;
  }

  private handleKeyDown = (evento: KeyboardEvent): void => {
    if (this.isKeyRelevant(evento.code)) {
      evento.preventDefault();
    }
    if (evento.code === "Space") {
      this.saltoP1Presionado = true;
    }
    if (evento.code === "Numpad0") {
      this.saltoP2Presionado = true;
    }
    if (evento.code === "KeyE") {
      this.golpeP1Presionado = true;
    }
    if (evento.code === "Numpad1") {
      this.golpeP2Presionado = true;
    }
    if (evento.code === "KeyQ") {
      this.tacleoP1Presionado = true;
    }
    if (evento.code === "Numpad2") {
      this.tacleoP2Presionado = true;
    }
    if (evento.code === "Escape") {
      this.pausaPresionado = true;
    }
    if (evento.code === "KeyC" || evento.code === "Numpad3") {
      this.alternarCamaraPresionado = true;
    }
    this.teclasPresionadas.add(evento.code);
  };

  private handleKeyUp = (evento: KeyboardEvent): void => {
    if (this.isKeyRelevant(evento.code)) {
      evento.preventDefault();
    }
    this.teclasPresionadas.delete(evento.code);
  };

  private handleBlur = (): void => {
    this.teclasPresionadas.clear();
    this.saltoP1Presionado = false;
    this.saltoP2Presionado = false;
    this.prevGamepadSaltoPresionado = false;
    this.prevGamepadTacleoPresionado = false;
    this.prevGamepadPausaPresionado = false;
    this.golpeP1Presionado = false;
    this.golpeP2Presionado = false;
    this.tacleoP1Presionado = false;
    this.tacleoP2Presionado = false;
    this.pausaPresionado = false;
  };

  private isKeyRelevant(codigo: string): boolean {
    return (
      codigo === "Space" ||
      codigo === "Numpad0" ||
      codigo === "KeyW" ||
      codigo === "KeyA" ||
      codigo === "KeyS" ||
      codigo === "KeyD" ||
      codigo === "KeyE" ||
      codigo === "Numpad1" ||
      codigo === "KeyQ" ||
      codigo === "Numpad2" ||
      codigo === "KeyC" ||
      codigo === "Numpad3" ||
      codigo === "Escape" ||
      codigo === "ArrowUp" ||
      codigo === "ArrowDown" ||
      codigo === "ArrowLeft" ||
      codigo === "ArrowRight"
    );
  }
}
