import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GestorEntradas } from "../InputManager";
import { JugadorSimple } from "../entities/SimplePlayer";
import { Balon } from "../entities/Ball";
import { ControladorNPC } from "../entities/NpcController";
import { estadoPuntuacion, PUNTUACION_VICTORIA } from "../utilidades/GameState";
import { cargarModeloPiscina, cargarRedVoleibol } from "./assetLoaders";
import { configurarIluminacionPiscina } from "./lighting";
import { resolverColisionRed } from "../physics/NetCollision";
import { evaluateGoal, Anotador } from "../rules/ScoringRules";
import { SistemaTacleo } from "../rules/TackleSystem";
import { applyBallMagnet } from "../rules/PassSystem";
import { ControladorCamara } from "./CameraController";

export class EscenaPiscina {
  escena: THREE.Scene;
  camara: THREE.PerspectiveCamera;
  renderizador: THREE.WebGLRenderer;
  controladorCamara: ControladorCamara;
  modeloPiscina: THREE.Group | null = null;
  mezclador: THREE.AnimationMixer | null = null;
  jugadorUno: JugadorSimple | null = null;
  jugadorDos: JugadorSimple | null = null;
  balon: Balon | null = null;

  temporizadorGol = 0;
  ladoGol: Anotador | null = null;
  mensajeGol = "";
  juegoActivo = true;

  private controladorNPC: ControladorNPC | null = null;
  private readonly sistemaTacleo = new SistemaTacleo();
  private readonly pausaGolMs = 2500;
  private ready = false;

  constructor(contenedor: HTMLElement) {
    this.escena = this.createScene();
    this.camara = this.createCamera(contenedor);
    this.renderizador = this.createRenderer(contenedor);
    this.controladorCamara = this.createCameraController();

    configurarIluminacionPiscina(this.escena);
    cargarModeloPiscina(this.escena, (modelo) => {
      this.modeloPiscina = modelo;
    });
    cargarRedVoleibol(this.escena);

    this.initAsync();

    window.addEventListener("resize", () => this.onResize(contenedor));
  }

  private async initAsync(): Promise<void> {
    await this.createPlayers();
    this.balon = new Balon(this.escena);
    this.ready = true;
  }

  update(dt: number, entrada: GestorEntradas): void {
    if (!this.ready) return;

    if (this.controladorNPC && entrada.consumeToggleCameraPressed()) {
      this.controladorCamara.toggleMode();
    }

    if (!this.juegoActivo) {
      this.updateGoalPause(dt, entrada);
      return;
    }

    const estabaP1Tacleando = (this.jugadorUno?.temporizadorTacleoActivo ?? 0) > 0;
    const estabaP2Tacleando = (this.jugadorDos?.temporizadorTacleoActivo ?? 0) > 0;

    this.handlePlayerOneInput(dt, entrada);
    this.handlePlayerTwoInput(dt, entrada);
    this.resolveTackleResults(estabaP1Tacleando, estabaP2Tacleando);
    this.updateBallAndRules(dt, entrada);
    this.controladorCamara.update(
      dt,
      this.balon?.posicion,
      this.jugadorUno?.raiz.position,
    );
    this.mezclador?.update(dt);
  }

  private createScene(): THREE.Scene {
    const escena = new THREE.Scene();
    escena.background = new THREE.Color(0xa9ddff);
    escena.fog = new THREE.Fog(0xa9ddff, 24, 120);
    return escena;
  }

  private createCamera(contenedor: HTMLElement): THREE.PerspectiveCamera {
    const camara = new THREE.PerspectiveCamera(
      45,
      contenedor.clientWidth / contenedor.clientHeight,
      0.1,
      1000,
    );
    camara.position.set(28, 8, 0);
    camara.lookAt(new THREE.Vector3(0, 1, 0));
    return camara;
  }

  private createRenderer(contenedor: HTMLElement): THREE.WebGLRenderer {
    const renderizador = new THREE.WebGLRenderer({ antialias: true });
    renderizador.setSize(contenedor.clientWidth, contenedor.clientHeight);
    renderizador.shadowMap.enabled = true;
    renderizador.toneMapping = THREE.ACESFilmicToneMapping;
    renderizador.toneMappingExposure = 1.45;
    renderizador.outputColorSpace = THREE.SRGBColorSpace;
    contenedor.appendChild(renderizador.domElement);
    return renderizador;
  }

  private createCameraController(): ControladorCamara {
    const controles = new OrbitControls(this.camara, this.renderizador.domElement);
    controles.target.set(0, 0, 0);
    controles.enableRotate = false;
    controles.enableZoom = false;
    controles.enablePan = false;
    controles.update();
    return new ControladorCamara(this.camara, controles);
  }

  private async createPlayers(): Promise<void> {
    this.jugadorUno = await JugadorSimple.create({
      inicioX: -3.2,
      inicioZ: 5,
      personaje: "andres",
      indiceJugador: 0,
    });

    this.jugadorDos = await JugadorSimple.create({
      inicioX: 3.2,
      inicioZ: -5,
      personaje: "esteban",
      indiceJugador: 1,
    });

    this.controladorNPC = new ControladorNPC(this.jugadorDos);
    this.escena.add(this.jugadorUno.raiz);
    this.escena.add(this.jugadorDos.raiz);
  }

  private updateGoalPause(dt: number, entrada: GestorEntradas): void {
    this.clearGameInputBuffer(entrada);
    this.temporizadorGol -= dt * 1000;
    if (this.temporizadorGol <= 0) {
      this.resetAfterGoal();
    }
    this.mezclador?.update(dt);
  }

  private clearGameInputBuffer(entrada: GestorEntradas): void {
    entrada.consumeJumpP1Pressed();
    entrada.consumeJumpP2Pressed();
    entrada.consumeHitP1Pressed();
    entrada.consumeHitP2Pressed();
    entrada.consumeTackleP1Pressed();
    entrada.consumeTackleP2Pressed();
  }

  private handlePlayerOneInput(dt: number, entrada: GestorEntradas): void {
    if (!this.jugadorUno) return;

    if (entrada.consumeTackleP1Pressed()) {
      this.sistemaTacleo.startTackle(
        this.jugadorUno,
        entrada.getMoveAxisP1X(),
        entrada.getMoveAxisP1Z(),
        "P1",
        this.camara,
      );
    }

    this.jugadorUno.update(
      dt,
      entrada.getMoveAxisP1X(),
      entrada.getMoveAxisP1Z(),
      entrada.consumeJumpP1Pressed(),
      this.camara,
    );
  }

  private handlePlayerTwoInput(dt: number, entrada: GestorEntradas): void {
    if (!this.jugadorDos || !this.balon) return;

    if (this.controladorNPC && this.jugadorUno) {
      this.updateNpcPlayer(dt);
      return;
    }

    if (entrada.consumeTackleP2Pressed()) {
      this.sistemaTacleo.startTackle(
        this.jugadorDos,
        entrada.getMoveAxisP2X(),
        entrada.getMoveAxisP2Z(),
        "P2",
        this.camara,
      );
    }

    this.jugadorDos.update(
      dt,
      entrada.getMoveAxisP2X(),
      entrada.getMoveAxisP2Z(),
      entrada.consumeJumpP2Pressed(),
      this.camara,
    );
  }

  private updateNpcPlayer(dt: number): void {
    if (!this.controladorNPC || !this.jugadorUno || !this.jugadorDos || !this.balon) {
      return;
    }

    const entradaNPC = this.controladorNPC.update(dt, this.balon, this.jugadorUno);
    if (entradaNPC.tackle) {
      this.sistemaTacleo.startTackle(
        this.jugadorDos,
        entradaNPC.axisX,
        entradaNPC.axisZ,
        "P2",
        this.camara,
      );
    }

    this.jugadorDos.update(dt, entradaNPC.axisX, entradaNPC.axisZ, entradaNPC.jump, this.camara);
    if (entradaNPC.hit && this.jugadorDos.contadorToques < 3) {
      if (this.jugadorDos.tryHitBall(this.balon, entradaNPC.axisX, entradaNPC.axisZ, this.camara)) {
        estadoPuntuacion.ultimoToqueDe = "P2";
        this.jugadorUno.resetTouches();
      }
    }
  }

  private resolveTackleResults(estabaP1Tacleando: boolean, estabaP2Tacleando: boolean): void {
    if (!this.balon || !this.jugadorUno || !this.jugadorDos) {
      return;
    }

    this.sistemaTacleo.resolve(
      this.balon,
      this.jugadorUno,
      this.jugadorDos,
      estabaP1Tacleando,
      estabaP2Tacleando,
    );
  }

  private updateBallAndRules(dt: number, entrada: GestorEntradas): void {
    if (!this.balon || !this.jugadorUno || !this.jugadorDos) {
      return;
    }

    const zAnterior = this.balon.posicion.z;
    this.balon.update(dt);
    resolverColisionRed(this.balon.posicion, this.balon.velocidad, this.balon.radio);

    applyBallMagnet(
      this.balon,
      [this.jugadorUno.raiz.position, this.jugadorDos.raiz.position],
      dt,
    );

    if (this.crossedNet(zAnterior, this.balon.posicion.z)) {
      this.jugadorUno.resetTouches();
      this.jugadorDos.resetTouches();
    }

    const gol = evaluateGoal(this.balon, this.jugadorUno, this.jugadorDos);
    if (gol) {
      this.registerGoal(gol.anotador, gol.puntos);
      return;
    }

    if (entrada.consumeHitP1Pressed() && this.jugadorUno.contadorToques < 3) {
      if (this.jugadorUno.tryHitBall(this.balon, entrada.getMoveAxisP1X(), entrada.getMoveAxisP1Z(), this.camara)) {
        estadoPuntuacion.ultimoToqueDe = "P1";
        this.jugadorDos.resetTouches();
      }
    }
    if (entrada.consumeHitP2Pressed() && this.jugadorDos.contadorToques < 3) {
      if (this.jugadorDos.tryHitBall(this.balon, entrada.getMoveAxisP2X(), entrada.getMoveAxisP2Z(), this.camara)) {
        estadoPuntuacion.ultimoToqueDe = "P2";
        this.jugadorUno.resetTouches();
      }
    }
  }

  private crossedNet(zAnterior: number, zActual: number): boolean {
    return (zAnterior < 0 && zActual >= 0) || (zAnterior > 0 && zActual <= 0);
  }

  private registerGoal(anotador: Anotador, puntos = 1): void {
    if (anotador === "P1") {
      estadoPuntuacion.p1 += puntos;
    } else {
      estadoPuntuacion.p2 += puntos;
    }

    if (estadoPuntuacion.p1 >= PUNTUACION_VICTORIA) {
      estadoPuntuacion.ganador = "P1";
    } else if (estadoPuntuacion.p2 >= PUNTUACION_VICTORIA) {
      estadoPuntuacion.ganador = "P2";
    }

    this.ladoGol = anotador;
    this.mensajeGol = `${anotador} anota ${puntos} pt${puntos > 1 ? "s" : ""}!`;
    this.temporizadorGol = this.pausaGolMs;
    this.juegoActivo = false;
  }

  private resetAfterGoal(): void {
    if (this.balon) {
      if (this.ladoGol === "P2") {
        this.balon.velocidad.set(0, 2, -0.5);
        this.balon.posicion.set(1.5, 6, -3);
      } else {
        this.balon.velocidad.set(0, 2, 0.5);
        this.balon.posicion.set(-1.5, 6, 3);
      }
    }

    this.jugadorUno?.resetForGoal();
    this.jugadorDos?.resetForGoal();
    estadoPuntuacion.ultimoToqueDe = null;
    this.ladoGol = null;
    this.mensajeGol = "";
    this.juegoActivo = true;
  }

  private onResize(contenedor: HTMLElement): void {
    const ancho = contenedor.clientWidth;
    const alto = contenedor.clientHeight;
    this.camara.aspect = ancho / alto;
    this.camara.updateProjectionMatrix();
    this.renderizador.setSize(ancho, alto);
  }
}
