import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GestorEntradas } from "../InputManager";
import { JugadorSimple } from "../entities/SimplePlayer";
import { Balon } from "../entities/Ball";
import { ControladorNPC } from "../entities/NpcController";
import { cargarModeloPiscina, cargarRedVoleibol, cargarSol } from "./assetLoaders";
import { configurarIluminacionPiscina } from "./lighting";
import { resolverColisionRed } from "../physics/NetCollision";
import { ControladorCamara } from "./CameraController";
import { TrajectoryVisualizer } from "../ui/trajectoryVisualizer";
import { HUD } from "../ui/HUD";
import { SistemaTacleo } from "../rules/TackleSystem";
import { evaluateGoal } from "../rules/ScoringRules";
import { estadoPuntuacion, PUNTUACION_VICTORIA } from "../utilidades/GameState";
import { createPauseOverlay } from "../ui/PauseOverlay";
import { ConfigJuego } from "../types";
import { AudioManager } from "../audio/AudioManager";

const DURACION_MENSAJE_GOL = 2.2;
const RETRASO_RESET_GOL    = 1.6;
const DELAY_AUTO_SAQUE     = 1.8;

export class EscenaPiscina {
  readonly escena: THREE.Scene;
  readonly camara: THREE.PerspectiveCamera;
  readonly renderizador: THREE.WebGLRenderer;
  readonly controladorCamara: ControladorCamara;

  modeloPiscina: THREE.Group | null = null;
  jugadorUno: JugadorSimple | null = null;
  jugadorDos: JugadorSimple | null = null;
  balon: Balon | null = null;
  private solModelo: THREE.Object3D | null = null;
  private solLuz: THREE.DirectionalLight | null = null;
  private anguloSol = 0;

  private readonly hud: HUD;
  private readonly sistemaTacleo: SistemaTacleo;
  private readonly visualizadorTrayectoria: TrajectoryVisualizer;
  private readonly superposicionPausa: HTMLDivElement;
  private controladorNPC: ControladorNPC | null = null;

  private readonly config: ConfigJuego;

  private pausado = false;
  private juegoTerminado = false;
  private temporizadorMensajeGol = 0;
  private temporizadorResetGol = 0;
  private mensajeGolActual = "";

  private estabaP1Tacleando = false;
  private estabaP2Tacleando = false;

  /** Quien saca el siguiente punto */
  private servidorActual: "P1" | "P2" = "P1";
  /** True mientras el saque no ha sido ejecutado */
  private faseServicio = false;
  /** Cuenta regresiva para auto-saque del NPC */
  private timerAutoSaque = 0;

  private ready = false;
  private audio: AudioManager | null = null;
  private balonEstabaArriba = true;

  constructor(contenedor: HTMLElement, config: ConfigJuego) {
    this.config            = config;
    this.escena            = this.crearEscena();
    this.camara            = this.crearCamara(contenedor);
    this.renderizador      = this.crearRenderizador(contenedor);
    this.controladorCamara = this.crearControladorCamara();

    this.hud               = new HUD();
    this.sistemaTacleo     = new SistemaTacleo();
    this.superposicionPausa = createPauseOverlay();
    contenedor.appendChild(this.superposicionPausa);

    this.visualizadorTrayectoria = new TrajectoryVisualizer(this.escena);

    configurarIluminacionPiscina(this.escena);
    this.solLuz = this.crearLuzSol();
    this.solModelo = cargarSol(this.escena);
    cargarModeloPiscina(this.escena, (modelo) => { this.modeloPiscina = modelo; });
    cargarRedVoleibol(this.escena);

    this.initAsync();

    window.addEventListener("resize", () => this.onResize(contenedor));
  }

  private async initAsync(): Promise<void> {
    try {
      this.audio = new AudioManager(this.camara);
      await this.audio.preload();

      await this.crearJugadores();
      this.balon = new Balon(this.escena);
      this.iniciarFaseServicio("P1");
    } catch (e) {
      console.error("Error al inicializar la escena:", e);
    }
    this.ready = true;
  }

  // ---------------------------------------------------------------------------
  // Sistema de saque
  // ---------------------------------------------------------------------------

  /**
   * Inicia la fase de saque: posiciona al servidor en el borde,
   * congela el balon sobre el y activa el timer de auto-saque para NPC.
   */
  private iniciarFaseServicio(servidor: "P1" | "P2"): void {
    this.servidorActual = servidor;
    this.faseServicio   = true;
    this.timerAutoSaque = DELAY_AUTO_SAQUE;

    const jugadorServidor =
      servidor === "P1" ? this.jugadorUno : this.jugadorDos;

    jugadorServidor?.iniciarPosicionSaque();

    // Colocar balon sobre el servidor
    const posBalonSaque = jugadorServidor?.posicionBalonSaque()
      ?? new THREE.Vector3(0, 2.3, 5);
    this.balon?.activarModoSaque(posBalonSaque);
  }

  /**
   * Ejecuta el saque del jugador indicado.
   * Lanza el balon, lo desancla de la fisica y termina la fase de saque.
   */
  private realizarSaque(quienSaca: "P1" | "P2", ejeX: number, ejeZ: number): boolean {
    if (!this.faseServicio || !this.balon) return false;

    const jugadorServidor =
      quienSaca === "P1" ? this.jugadorUno : this.jugadorDos;
    const jugadorReceptor =
      quienSaca === "P1" ? this.jugadorDos : this.jugadorUno;

    if (!jugadorServidor?.tryServir(this.balon, ejeX, ejeZ, this.camara)) return false;

    this.balon.desactivarModoSaque();
    this.audio?.play("saque", 0.6);
    estadoPuntuacion.ultimoToqueDe = quienSaca;
    jugadorReceptor?.resetTouches();
    this.faseServicio   = false;
    this.timerAutoSaque = 0;
    return true;
  }

  // ---------------------------------------------------------------------------
  // Bucle principal
  // ---------------------------------------------------------------------------

  update(dt: number, entrada: GestorEntradas): void {
    if (!this.ready) return;

    if (entrada.consumePausePressed() && !this.juegoTerminado) {
      this.togglePausa();
    }

    if (this.pausado) return;

    if (this.temporizadorMensajeGol > 0) this.temporizadorMensajeGol -= dt;
    if (this.temporizadorResetGol > 0) {
      this.temporizadorResetGol -= dt;
      if (this.temporizadorResetGol <= 0) this.resetTrasGol();
    }

    const juegoActivo = !this.juegoTerminado && this.temporizadorResetGol <= 0;

    if (juegoActivo) {
      if (entrada.consumeToggleCameraPressed()) {
        this.controladorCamara.toggleMode();
      }

      this.actualizarJugadores(dt, entrada);
      this.actualizarBalon(dt, entrada);

      // ── Sonido de entrada del balon al agua ──
      if (this.balon) {
        const arriba = this.balon.posicion.y > 0;
        if (this.balonEstabaArriba && !arriba) {
          this.audio?.play("aguaBalon", 0.4);
        }
        this.balonEstabaArriba = arriba;
      }

      // Solo evaluar gol cuando el balon ya esta en juego
      if (!this.faseServicio) {
        this.evaluarGol();
      }
    }

    this.controladorCamara.update(dt, this.balon?.posicion, this.jugadorUno?.raiz.position);
    this.actualizarSol(dt);
    this.actualizarHUD();
  }

  // ---------------------------------------------------------------------------
  // Sol / Iluminacion dinamica
  // ---------------------------------------------------------------------------

  private actualizarSol(dt: number): void {
    if (!this.solModelo) return;

    this.anguloSol += dt * 0.15;
    const radio = 40;
    const x = Math.cos(this.anguloSol) * radio;
    const z = Math.sin(this.anguloSol) * radio;
    const y = 22 + Math.sin(this.anguloSol * 0.5) * 4;

    this.solModelo.position.set(x, y, z);

    if (this.solLuz) {
      this.solLuz.position.set(x, y, z);
      this.solLuz.target.position.set(0, 0, 0);
    }
  }

  // ---------------------------------------------------------------------------
  // Jugadores
  // ---------------------------------------------------------------------------

  private actualizarJugadores(dt: number, entrada: GestorEntradas): void {
    if (!this.jugadorUno || !this.jugadorDos || !this.balon) return;

    // --- Jugador 1 ---
    const ejeX1 = entrada.getMoveAxisP1X();
    const ejeZ1 = entrada.getMoveAxisP1Z();

    if (entrada.consumeTackleP1Pressed()) {
      this.sistemaTacleo.startTackle(this.jugadorUno, ejeX1, ejeZ1, "P1", this.camara);
    }
    const saltoP1 = entrada.consumeJumpP1Pressed();
    this.jugadorUno.update(dt, ejeX1, ejeZ1, saltoP1, this.camara);

    // --- Jugador 2 (NPC o humano) ---
    if (this.controladorNPC) {
      this.actualizarNPC(dt);
    } else {
      const ejeX2 = entrada.getMoveAxisP2X();
      const ejeZ2 = entrada.getMoveAxisP2Z();
      if (entrada.consumeTackleP2Pressed()) {
        this.sistemaTacleo.startTackle(this.jugadorDos, ejeX2, ejeZ2, "P2", this.camara);
      }
      const saltoP2 = entrada.consumeJumpP2Pressed();
      this.jugadorDos.update(dt, ejeX2, ejeZ2, saltoP2, this.camara);
    }
  }

  private actualizarNPC(dt: number): void {
    if (!this.controladorNPC || !this.jugadorUno || !this.jugadorDos || !this.balon) return;

    const dec = this.controladorNPC.update(dt, this.balon, this.jugadorUno);
    this.jugadorDos.update(dt, dec.axisX, dec.axisZ, dec.jump);

    if (dec.especial) {
      this.jugadorDos.reproducirEspecial();
    }

    if (dec.hit) {
      if (this.jugadorDos.tryPaseAlto(this.balon, dec.aimX, dec.aimZ)) {
        this.audio?.play("golpe", 0.4);
        estadoPuntuacion.ultimoToqueDe = "P2";
        this.jugadorUno.resetTouches();
      }
    }
    if (dec.tackle) {
      this.sistemaTacleo.startTackle(this.jugadorDos, dec.axisX, dec.axisZ, "P2");
    }
  }

  // ---------------------------------------------------------------------------
  // Balon
  // ---------------------------------------------------------------------------

  private actualizarBalon(dt: number, entrada: GestorEntradas): void {
    if (!this.balon || !this.jugadorUno || !this.jugadorDos) return;

    // ── Fase de saque ─────────────────────────────────────────────────────────
    if (this.faseServicio) {
      // Sincronizar posicion X del balon con el servidor (se puede desplazar lateral)
      const jugServidor =
        this.servidorActual === "P1" ? this.jugadorUno : this.jugadorDos;
      if (jugServidor && this.balon.modoSaque) {
        const posBalonSaque = jugServidor.posicionBalonSaque();
        this.balon.activarModoSaque(posBalonSaque);
      }

      // P1 humano saca
      if (this.servidorActual === "P1" &&
          (entrada.consumePaseP1Pressed() || entrada.consumeAtaqueP1Pressed())) {
        this.realizarSaque("P1",
          entrada.getMoveAxisP1X(), entrada.getMoveAxisP1Z());
      }

      // P2 humano saca (solo en 1v1)
      if (!this.controladorNPC && this.servidorActual === "P2" &&
          (entrada.consumePaseP2Pressed() || entrada.consumeAtaqueP2Pressed())) {
        this.realizarSaque("P2",
          entrada.getMoveAxisP2X(), entrada.getMoveAxisP2Z());
      }

      // NPC auto-saque
      if (this.controladorNPC && this.servidorActual === "P2") {
        this.timerAutoSaque -= dt;
        if (this.timerAutoSaque <= 0) {
          this.realizarSaque("P2", 0, 0);
        }
      }

      // Actualizar balon (solo mueve modelo, sin fisica)
      this.balon.update(dt);
      return;
    }

    // ── Juego normal ──────────────────────────────────────────────────────────
    const p1EraTacleando = this.estabaP1Tacleando;
    const p2EraTacleando = this.estabaP2Tacleando;

    this.balon.update(dt);
    this.visualizadorTrayectoria.update(this.balon);
    if (resolverColisionRed(this.balon.posicion, this.balon.velocidad, this.balon.radio)) {
      this.audio?.play("rebote", 0.3);
    }

    this.sistemaTacleo.resolve(
      this.balon,
      this.jugadorUno,
      this.jugadorDos,
      p1EraTacleando,
      p2EraTacleando,
    );

    this.estabaP1Tacleando = this.jugadorUno.temporizadorTacleoActivo > 0;
    this.estabaP2Tacleando = this.jugadorDos.temporizadorTacleoActivo > 0;

    // Golpes P1
    if (entrada.consumePaseP1Pressed() || entrada.consumeAtaqueP1Pressed()) {
      if (this.jugadorUno.tryPaseAlto(this.balon,
            entrada.getMoveAxisP1X(), entrada.getMoveAxisP1Z())) {
        this.audio?.play("golpe", 0.5);
        estadoPuntuacion.ultimoToqueDe = "P1";
        this.jugadorDos.resetTouches();
      }
    }
    if (entrada.consumeEspecialP1Pressed()) {
      this.jugadorUno.reproducirEspecial();
    }

    // Golpes P2 (solo humano)
    if (!this.controladorNPC) {
      if (entrada.consumePaseP2Pressed() || entrada.consumeAtaqueP2Pressed()) {
        if (this.jugadorDos.tryPaseAlto(this.balon,
              entrada.getMoveAxisP2X(), entrada.getMoveAxisP2Z())) {
          this.audio?.play("golpe", 0.5);
          estadoPuntuacion.ultimoToqueDe = "P2";
          this.jugadorUno.resetTouches();
        }
      }
      if (entrada.consumeEspecialP2Pressed()) {
        this.jugadorDos.reproducirEspecial();
      }
    }
  }

  // ---------------------------------------------------------------------------
  // Puntuacion
  // ---------------------------------------------------------------------------

  private evaluarGol(): void {
    if (!this.balon || !this.jugadorUno || !this.jugadorDos) return;
    if (this.temporizadorMensajeGol > 0) return;

    const resultado = evaluateGoal(this.balon, this.jugadorUno, this.jugadorDos);
    if (!resultado) return;

    if (resultado.anotador === "P1") {
      estadoPuntuacion.p1 += resultado.puntos;
    } else {
      estadoPuntuacion.p2 += resultado.puntos;
    }

    this.audio?.play("silbato", 0.7);

    if (estadoPuntuacion.p1 >= PUNTUACION_VICTORIA) {
      estadoPuntuacion.ganador = "P1";
      this.juegoTerminado = true;
      this.audio?.play("victoria", 0.8);
    } else if (estadoPuntuacion.p2 >= PUNTUACION_VICTORIA) {
      estadoPuntuacion.ganador = "P2";
      this.juegoTerminado = true;
      this.audio?.play("victoria", 0.8);
    }

    // El ganador del punto saca el siguiente
    this.servidorActual = resultado.anotador;

    const puntos = resultado.puntos > 1 ? ` (+${resultado.puntos} pts - ¡TOUCHDOWN!)` : "";
    this.mensajeGolActual       = `${resultado.anotador} anota!${puntos}`;
    this.temporizadorMensajeGol = DURACION_MENSAJE_GOL;
    this.temporizadorResetGol   = RETRASO_RESET_GOL;
  }

  private resetTrasGol(): void {
    // Resetear ambos jugadores a posicion en el agua
    this.jugadorUno?.resetForGoal();
    this.jugadorDos?.resetForGoal();
    estadoPuntuacion.ultimoToqueDe = null;
    this.estabaP1Tacleando = false;
    this.estabaP2Tacleando = false;

    // Iniciar fase de saque con el ganador del punto anterior
    if (!this.juegoTerminado) {
      this.iniciarFaseServicio(this.servidorActual);
    }
  }

  // ---------------------------------------------------------------------------
  // HUD
  // ---------------------------------------------------------------------------

  private actualizarHUD(): void {
    this.hud.update({
      puntuacionP1: estadoPuntuacion.p1,
      puntuacionP2: estadoPuntuacion.p2,
      staminaP1:    this.jugadorUno?.porcentajeStamina ?? 1,
      staminaP2:    this.jugadorDos?.porcentajeStamina ?? 1,
      toquesP1:     this.jugadorUno?.contadorToques ?? 0,
      toquesP2:     this.jugadorDos?.contadorToques ?? 0,
      faseToqueP1:  this.jugadorUno?.faseToque ?? "idle",
      faseToqueP2:  this.jugadorDos?.faseToque ?? "idle",
      mensajeGol:   this.temporizadorMensajeGol > 0 ? this.mensajeGolActual : "",
      ganador:      estadoPuntuacion.ganador,
      modoCamara:   this.controladorCamara.etiquetaModo,
      posP1:        { x: this.jugadorUno?.raiz.position.x ?? 0, z: this.jugadorUno?.raiz.position.z ?? 0 },
      posP2:        { x: this.jugadorDos?.raiz.position.x ?? 0, z: this.jugadorDos?.raiz.position.z ?? 0 },
      posBalon:     { x: this.balon?.posicion.x ?? 0, z: this.balon?.posicion.z ?? 0 },
    });
  }

  // ---------------------------------------------------------------------------
  // Pausa
  // ---------------------------------------------------------------------------

  private togglePausa(): void {
    this.pausado = !this.pausado;
    this.superposicionPausa.style.display = this.pausado ? "flex" : "none";
  }

  // ---------------------------------------------------------------------------
  // Inicializacion interna
  // ---------------------------------------------------------------------------

  private async crearJugadores(): Promise<void> {
    this.jugadorUno = await JugadorSimple.create({
      inicioX: 0,
      inicioZ: 5,
      personaje: this.config.personajeP1,
      indiceJugador: 0,
    });

    this.jugadorDos = await JugadorSimple.create({
      inicioX: 0,
      inicioZ: -5,
      personaje: this.config.personajeP2,
      indiceJugador: 1,
    });

    if (this.config.modo === "vs-ia") {
      this.controladorNPC = new ControladorNPC(this.jugadorDos, 1);
    }

    this.escena.add(this.jugadorUno.raiz);
    this.escena.add(this.jugadorDos.raiz);
  }

  private crearEscena(): THREE.Scene {
    const escena = new THREE.Scene();
    escena.background = new THREE.Color(0xa9ddff);
    escena.fog = new THREE.Fog(0xa9ddff, 50, 180);
    return escena;
  }

  private crearCamara(contenedor: HTMLElement): THREE.PerspectiveCamera {
    const camara = new THREE.PerspectiveCamera(
      45,
      contenedor.clientWidth / contenedor.clientHeight,
      0.1,
      300,
    );
    camara.position.set(18, 8, 0);
    camara.lookAt(new THREE.Vector3(0, 1, 0));
    return camara;
  }

  private crearRenderizador(contenedor: HTMLElement): THREE.WebGLRenderer {
    const renderizador = new THREE.WebGLRenderer({ antialias: true });
    renderizador.setSize(contenedor.clientWidth, contenedor.clientHeight);
    renderizador.shadowMap.enabled = true;
    renderizador.toneMapping = THREE.ACESFilmicToneMapping;
    renderizador.toneMappingExposure = 1.45;
    renderizador.outputColorSpace = THREE.SRGBColorSpace;
    contenedor.appendChild(renderizador.domElement);
    return renderizador;
  }

  private crearLuzSol(): THREE.DirectionalLight {
    const luz = new THREE.DirectionalLight(0xffffff, 4.4);
    luz.position.set(14, 20, 12);
    luz.castShadow = true;
    luz.shadow.mapSize.width = 2048;
    luz.shadow.mapSize.height = 2048;
    luz.shadow.camera.left = -25;
    luz.shadow.camera.right = 25;
    luz.shadow.camera.top = 25;
    luz.shadow.camera.bottom = -25;
    luz.shadow.camera.near = 1;
    luz.shadow.camera.far = 80;
    luz.shadow.bias = -0.001;
    this.escena.add(luz);
    this.escena.add(luz.target);
    return luz;
  }

  private crearControladorCamara(): ControladorCamara {
    const controles = new OrbitControls(this.camara, this.renderizador.domElement);
    controles.target.set(0, 1, 0);
    controles.enableRotate = true;
    controles.enableZoom   = true;
    controles.enablePan    = true;
    controles.update();
    return new ControladorCamara(this.camara, controles, this.config.modo === "1v1");
  }

  private onResize(contenedor: HTMLElement): void {
    const ancho = contenedor.clientWidth;
    const alto  = contenedor.clientHeight;
    this.camara.aspect = ancho / alto;
    this.camara.updateProjectionMatrix();
    this.renderizador.setSize(ancho, alto);
  }
}
