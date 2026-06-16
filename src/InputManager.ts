export class GestorEntradas {
  private readonly teclasPresionadas = new Set<string>();
  private saltoP1Presionado = false;
  private saltoP2Presionado = false;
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

  // Gamepad previous frame state
  private prevBotonesP1 = new Map<number, boolean>();
  private prevBotonesP2 = new Map<number, boolean>();

  // Gamepad accumulated axes (reset each frame)
  private gamepadEjeP1X = 0;
  private gamepadEjeP1Z = 0;
  private gamepadEjeP2X = 0;
  private gamepadEjeP2Z = 0;

  constructor() {
    window.addEventListener("keydown", this.handleKeyDown);
    window.addEventListener("keyup", this.handleKeyUp);
    window.addEventListener("blur", this.handleBlur);

    window.addEventListener("gamepadconnected", (e) => {
      console.log(`[Gamepad] Conectado: ${e.gamepad.id} (index ${e.gamepad.index}, ${e.gamepad.buttons.length} botones, ${e.gamepad.axes.length} axes)`);
    });
    window.addEventListener("gamepaddisconnected", (e) => {
      console.log(`[Gamepad] Desconectado: ${e.gamepad.id}`);
    });
  }

  getMoveAxisP1X(): number {
    let eje = 0;
    if (this.teclasPresionadas.has("KeyA")) { eje -= 1; }
    if (this.teclasPresionadas.has("KeyD")) { eje += 1; }
    eje += this.gamepadEjeP1X;
    return Math.max(-1, Math.min(1, eje));
  }

  getMoveAxisP1Z(): number {
    let eje = 0;
    if (this.teclasPresionadas.has("KeyW")) { eje -= 1; }
    if (this.teclasPresionadas.has("KeyS")) { eje += 1; }
    eje += this.gamepadEjeP1Z;
    return Math.max(-1, Math.min(1, eje));
  }

  getMoveAxisP2X(): number {
    let eje = 0;
    if (this.teclasPresionadas.has("ArrowLeft")) { eje -= 1; }
    if (this.teclasPresionadas.has("ArrowRight")) { eje += 1; }
    eje += this.gamepadEjeP2X;
    return Math.max(-1, Math.min(1, eje));
  }

  getMoveAxisP2Z(): number {
    let eje = 0;
    if (this.teclasPresionadas.has("ArrowUp")) { eje -= 1; }
    if (this.teclasPresionadas.has("ArrowDown")) { eje += 1; }
    eje += this.gamepadEjeP2Z;
    return Math.max(-1, Math.min(1, eje));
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
    const [mando1, mando2] = this.getGamepads();

    // ── Mando P1 ───────────────────────────────────────────────────────────
    if (mando1) {
      this.actualizarMando(mando1, true);
    } else {
      this.gamepadEjeP1X = 0;
      this.gamepadEjeP1Z = 0;
    }

    // ── Mando P2 ───────────────────────────────────────────────────────────
    if (mando2) {
      this.actualizarMando(mando2, false);
    } else {
      this.gamepadEjeP2X = 0;
      this.gamepadEjeP2Z = 0;
    }
  }

  private actualizarMando(gamepad: Gamepad, esP1: boolean): void {
    const deadzone = 0.15;
    const readAxis = (i: number): number => {
      const raw = gamepad.axes[i] ?? 0;
      return Math.abs(raw) < deadzone ? 0 : raw;
    };

    if (esP1) {
      this.gamepadEjeP1X = readAxis(0);
      this.gamepadEjeP1Z = readAxis(1);
    } else {
      this.gamepadEjeP2X = readAxis(0);
      this.gamepadEjeP2Z = readAxis(1);
    }

    const key = esP1 ? "p1" : "p2";
    const prevBotones = esP1 ? this.prevBotonesP1 : this.prevBotonesP2;

    const boton = (i: number): boolean => Boolean(gamepad.buttons[i]?.pressed);
    const pulso = (i: number): boolean => {
      const apretado = boton(i);
      const previo = prevBotones.get(i) ?? false;
      prevBotones.set(i, apretado);
      return apretado && !previo;
    };

    if (esP1) {
      if (pulso(0)) this.saltoP1Presionado = true;
      if (pulso(1)) this.paseP1Presionado = true;
      if (pulso(2)) this.ataqueP1Presionado = true;
      if (pulso(3)) this.especialP1Presionado = true;
      if (pulso(4)) this.tacleoP1Presionado = true;
    } else {
      if (pulso(0)) this.saltoP2Presionado = true;
      if (pulso(1)) this.paseP2Presionado = true;
      if (pulso(2)) this.ataqueP2Presionado = true;
      if (pulso(3)) this.especialP2Presionado = true;
      if (pulso(4)) this.tacleoP2Presionado = true;
    }

    // Pausa desde cualquier mando
    if (pulso(9)) this.pausaPresionado = true;
  }

  private getGamepads(): [Gamepad | null, Gamepad | null] {
    const mandos = navigator.getGamepads();
    let primero: Gamepad | null = null;
    let segundo: Gamepad | null = null;
    for (let i = 0; i < mandos.length; i++) {
      if (mandos[i]) {
        if (!primero) {
          primero = mandos[i];
        } else if (!segundo) {
          segundo = mandos[i];
          break;
        }
      }
    }
    return [primero, segundo];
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
    this.paseP1Presionado = false;
    this.paseP2Presionado = false;
    this.ataqueP1Presionado = false;
    this.ataqueP2Presionado = false;
    this.especialP1Presionado = false;
    this.especialP2Presionado = false;
    this.tacleoP1Presionado = false;
    this.tacleoP2Presionado = false;
    this.pausaPresionado = false;
    this.prevBotonesP1.clear();
    this.prevBotonesP2.clear();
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
