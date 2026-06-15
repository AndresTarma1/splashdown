export class GestorEntradas {
  private readonly teclasPresionadas = new Set<string>();
  private saltoP1Presionado = false;
  private saltoP2Presionado = false;
  private prevGamepadSaltoPresionado = false;
  private prevGamepadTacleoPresionado = false;
  private prevGamepadPausaPresionado = false;
  private paseP1Presionado = false;
  private paseP2Presionado = false;
  private ataqueP1Presionado = false;
  private ataqueP2Presionado = false;
  private especialP1Presionado = false;
  private especialP2Presionado = false;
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

  consumePaseP1Pressed(): boolean {
    const presionado = this.paseP1Presionado;
    this.paseP1Presionado = false;
    return presionado;
  }

  consumePaseP2Pressed(): boolean {
    const presionado = this.paseP2Presionado;
    this.paseP2Presionado = false;
    return presionado;
  }

  consumeAtaqueP1Pressed(): boolean {
    const presionado = this.ataqueP1Presionado;
    this.ataqueP1Presionado = false;
    return presionado;
  }

  consumeAtaqueP2Pressed(): boolean {
    const presionado = this.ataqueP2Presionado;
    this.ataqueP2Presionado = false;
    return presionado;
  }

  consumeEspecialP1Pressed(): boolean {
    const presionado = this.especialP1Presionado;
    this.especialP1Presionado = false;
    return presionado;
  }

  consumeEspecialP2Pressed(): boolean {
    const presionado = this.especialP2Presionado;
    this.especialP2Presionado = false;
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
    if (evento.code === "Space" && !this.teclasPresionadas.has("Space")) {
      this.saltoP1Presionado = true;
    }
    if (evento.code === "Numpad0" && !this.teclasPresionadas.has("Numpad0")) {
      this.saltoP2Presionado = true;
    }
    if (evento.code === "KeyF") {
      this.paseP1Presionado = true;
    }
    if (evento.code === "KeyG") {
      this.ataqueP1Presionado = true;
    }
    if (evento.code === "Numpad4") {
      this.paseP2Presionado = true;
    }
    if (evento.code === "Numpad5") {
      this.ataqueP2Presionado = true;
    }
    if (evento.code === "KeyT") {
      this.especialP1Presionado = true;
    }
    if (evento.code === "Numpad6") {
      this.especialP2Presionado = true;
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
    this.paseP1Presionado = false;
    this.paseP2Presionado = false;
    this.ataqueP1Presionado = false;
    this.ataqueP2Presionado = false;
    this.especialP1Presionado = false;
    this.especialP2Presionado = false;
    this.tacleoP1Presionado = false;
    this.tacleoP2Presionado = false;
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
      codigo === "KeyF" ||
      codigo === "Numpad4" ||
      codigo === "KeyG" ||
      codigo === "Numpad5" ||
      codigo === "KeyT" ||
      codigo === "Numpad6" ||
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
