import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GestorEntradas } from "../InputManager";
import { JugadorSimple } from "../entities/SimplePlayer";
import { Balon } from "../entities/Ball";
import { ControladorNPC } from "../entities/NpcController";
import { cargarModeloPiscina, cargarRedVoleibol } from "./assetLoaders";
import { configurarIluminacionPiscina } from "./lighting";
import { resolverColisionRed } from "../physics/NetCollision";
import { ControladorCamara } from "./CameraController";
import { TrajectoryVisualizer } from "../ui/trajectoryVisualizer";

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
  visualizadorTrayectoria: TrajectoryVisualizer | null = null;

  private controladorNPC: ControladorNPC | null = null;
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
    this.visualizadorTrayectoria = new TrajectoryVisualizer(this.escena);
    this.ready = true;
  }

  update(dt: number, entrada: GestorEntradas): void {
    if (!this.ready) return;

    this.handlePlayerOneInput(dt, entrada);
    this.handlePlayerTwoInput(dt, entrada);
    this.updateBallDebug(dt, entrada);
    this.controladorCamara.controls.update();
    this.mezclador?.update(dt);
  }

  private createScene(): THREE.Scene {
    const escena = new THREE.Scene();
    const axis = new THREE.AxesHelper(1000);
    escena.add(axis);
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
    controles.target.set(0, 1, 0);
    controles.enableRotate = true;
    controles.enableZoom = true;
    controles.enablePan = true;
    controles.update();
    return new ControladorCamara(this.camara, controles);
  }

  private async createPlayers(): Promise<void> {
    this.jugadorUno = await JugadorSimple.create({
      inicioX: 0,
      inicioZ: 5,
      personaje: "andres",
      indiceJugador: 0,
    });

    this.jugadorDos = await JugadorSimple.create({
      inicioX: 0,
      inicioZ: -5,
      personaje: "esteban",
      indiceJugador: 1,
    });

    this.controladorNPC = new ControladorNPC(this.jugadorDos);
    this.escena.add(this.jugadorUno.raiz);
    this.escena.add(this.jugadorDos.raiz);
  }

  private handlePlayerOneInput(dt: number, entrada: GestorEntradas): void {
    if (!this.jugadorUno) return;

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

    this.jugadorDos.update(
      dt,
      entrada.getMoveAxisP2X(),
      entrada.getMoveAxisP2Z(),
      entrada.consumeJumpP2Pressed(),
      this.camara,
    );
  }

  private updateNpcPlayer(dt: number): void {
    if (!this.controladorNPC || !this.jugadorUno || !this.jugadorDos || !this.balon) return;

    const entradaNPC = this.controladorNPC.update(dt, this.balon, this.jugadorUno);
    this.jugadorDos.update(dt, entradaNPC.axisX, entradaNPC.axisZ, entradaNPC.jump, this.camara);
    if (entradaNPC.hit) {
      this.jugadorDos.tryPaseAlto(this.balon, entradaNPC.axisX, entradaNPC.axisZ);
    }
  }

  private updateBallDebug(dt: number, entrada: GestorEntradas): void {
    if (!this.balon || !this.jugadorUno || !this.jugadorDos) return;

    this.balon.update(dt);
    this.visualizadorTrayectoria?.update(this.balon);
    resolverColisionRed(this.balon.posicion, this.balon.velocidad, this.balon.radio);

    if (entrada.consumePaseP1Pressed()) {
      this.jugadorUno.tryPaseAlto(this.balon, entrada.getMoveAxisP1X(), entrada.getMoveAxisP1Z());
    }
    if (entrada.consumeAtaqueP1Pressed()) {
      this.jugadorUno.tryAtaque(this.balon, entrada.getMoveAxisP1X(), entrada.getMoveAxisP1Z());
    }
    if (entrada.consumePaseP2Pressed()) {
      this.jugadorDos.tryPaseAlto(this.balon, entrada.getMoveAxisP2X(), entrada.getMoveAxisP2Z());
    }
    if (entrada.consumeAtaqueP2Pressed()) {
      this.jugadorDos.tryAtaque(this.balon, entrada.getMoveAxisP2X(), entrada.getMoveAxisP2Z());
    }
    if (entrada.consumeEspecialP1Pressed()) {
      this.jugadorUno?.reproducirEspecial();
    }
    if (entrada.consumeEspecialP2Pressed()) {
      this.jugadorDos?.reproducirEspecial();
    }
  }

  private onResize(contenedor: HTMLElement): void {
    const ancho = contenedor.clientWidth;
    const alto = contenedor.clientHeight;
    this.camara.aspect = ancho / alto;
    this.camara.updateProjectionMatrix();
    this.renderizador.setSize(ancho, alto);
  }
}
