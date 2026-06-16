import * as THREE from "three";
import { limitesActuales, limitesDeck } from "../utilidades/GameState";
import { Balon } from "./Ball";
import { resolveRecepcion, resolveColocacion, resolveAtaque, calcularVelocidadParabolica } from "../rules/PassSystem";
import { cargarVisualesJugador, cargarGafasEsteban } from "./playerVisuals";
import type { VisualesGafas } from "./playerVisuals";
import { obtenerEstadisticasPersonaje } from "./CharacterTypes";
import type { EstadisticasPersonaje, IdPersonaje } from "./CharacterTypes";
import type { FaseToque } from "../rules/PassSystem";

export interface OpcionesJugadorSimple {
  inicioX: number;
  inicioZ: number;
  personaje: IdPersonaje;
  indiceJugador?: number;
  signoAtaque?: number;
}

type AnimJugador = "idle" | "nadar" | "correr" | "saltar" | "golpear" | "taclear" | "especial";
type EstadoServicio = "ninguno" | "en_borde" | "regresando";

const MAPA_ANIMACIONES: Record<AnimJugador, string[]> = {
  idle:    ["Flotar", "TomandoCafe"],
  nadar:   ["Nadar"],
  correr:  ["Correr", "CorreConBalon", "correrConBalon"],
  saltar:  ["Saltar", "Salto", "SaltarConFuerza", "SaltoCargado"],
  golpear: ["GolpearBalon", "PasarBalon"],
  taclear: ["Tacklear"],
  especial:["TomandoCafe"],
};

const FUNDIDO_ANIM = 0.15;

/** Radio del cono (en coseno) en el que el raycast detecta el balon. ~70 grados */
const COS_CONO_GOLPE = 0.3;
/** Amplificador del rango de raycast respecto al rango base de golpeo */
const FACTOR_RAYCAST = 2.0;

/** Altura sobre el agua donde se posiciona el servidor */
const Y_BORDE = 0.5;
/** Velocidad de carrera al regresar al agua */
const VELOCIDAD_REGRESO = 9;
/** Altura del balon sobre la mano del servidor */
const OFFSET_Y_BALON_SAQUE = 1.8;
/** Cuanto se aleja el servidor del agua para sacar desde el area seca de la piscina */
const OFFSET_BORDE_DECK = 0.8;
/** Altura maxima (sobre el agua) considerada "deck" / piso seco transitable */
const ALTURA_MAX_DECK = 0.8;
/** Altura del arco parabolico del saque (garantiza pasar la red con margen) */
const ALTURA_ARCO_SAQUE = 5.0;

/** Duracion del impulso especial de Yasser (velocidad/salto/pase potenciados) */
const DURACION_BUFF_YASSER = 4.0;
/** Tiempo de espera antes de poder volver a usar el impulso de Yasser */
const ENFRIAMIENTO_BUFF_YASSER = 14.0;
/** Multiplicadores aplicados a las estadisticas durante el impulso de Yasser */
const BUFF_YASSER_VELOCIDAD = 1.35;
const BUFF_YASSER_SALTO = 1.3;
const BUFF_YASSER_PASE = 1.3;
/** Tinte dorado de retroalimentacion visual durante el impulso de Yasser */
const COLOR_BUFF_YASSER = 0xffd700;

export class JugadorSimple {
  readonly raiz: THREE.Group;
  readonly indiceJugador: number;
  readonly etiqueta: "P1" | "P2";
  readonly inicioX: number;
  readonly inicioZ: number;
  readonly stats: EstadisticasPersonaje;

  private readonly cuerpo: THREE.Mesh;
  private readonly colorCuerpo: number;
  private readonly mezclador: THREE.AnimationMixer;
  private readonly animaciones: Map<string, THREE.AnimationClip>;
  private accionActual: THREE.AnimationAction | null = null;
  private animActual: AnimJugador | null = null;

  // Esteban glasses special
  private gafas: VisualesGafas | null = null;
  private gafasActivas = false;
  private mezcladorGafas: THREE.AnimationMixer | null = null;

  private readonly gravedad = 12;
  private velocidadVertical = 0;
  private readonly nivelAgua = 0.0;
  private readonly flotabilidad = 8;
  private readonly friccionAgua = 0.88;
  private readonly friccionAire = 0.99;

  readonly staminaMaxima: number;
  staminaActual: number;
  contadorToques: number = 0;
  signoAtaque: number = 1;
  private readonly multiplicadorPocaStamina = 0.4;

  temporizadorAturdimiento = 0;
  temporizadorEspecial = 0;
  private temporizadorBuffEspecial = 0;
  private enfriamientoEspecialYasser = 0;
  enfriamientoTacleo = 0;
  temporizadorTacleoActivo = 0;
  temporizadorSalto = 0;
  direccionDashTacleo = new THREE.Vector3();

  /** True mientras el jugador esta en la fase aerea de un salto. */
  private estaEnSalto = false;

  /** Estado del saque: ninguno | en_borde | regresando */
  private estadoServicio: EstadoServicio = "ninguno";

  /** Raycast reutilizable para deteccion de golpes. */
  private readonly raycaster = new THREE.Raycaster();

  private constructor(
    opciones: OpcionesJugadorSimple,
    raiz: THREE.Group,
    cuerpo: THREE.Mesh,
    mezclador: THREE.AnimationMixer,
    animaciones: Map<string, THREE.AnimationClip>,
  ) {
    this.stats          = obtenerEstadisticasPersonaje(opciones.personaje);
    this.indiceJugador  = opciones.indiceJugador ?? 0;
    this.etiqueta       = this.indiceJugador === 0 ? "P1" : "P2";
    this.inicioX        = opciones.inicioX;
    this.inicioZ        = opciones.inicioZ;
    this.staminaMaxima  = this.stats.staminaMaxima;
    this.staminaActual  = this.staminaMaxima;
    this.signoAtaque    = opciones.signoAtaque ?? (opciones.inicioZ > 0 ? -1 : 1);
    this.raiz           = raiz;
    this.cuerpo         = cuerpo;
    this.mezclador      = mezclador;
    this.animaciones    = animaciones;
    this.colorCuerpo    = (cuerpo.material as THREE.MeshStandardMaterial)?.color?.getHex?.() ?? 0x888888;
    this.raiz.name      = this.indiceJugador === 0 ? "JugadorUno" : "JugadorDos";
    this.raiz.position.set(opciones.inicioX, -1.5, opciones.inicioZ);
    this.reproducirAnimacion("idle");
  }

  static async create(opciones: OpcionesJugadorSimple): Promise<JugadorSimple> {
    const visuales = await cargarVisualesJugador(opciones.personaje);
    const jugador = new JugadorSimple(
      opciones,
      visuales.raiz,
      visuales.cuerpo,
      visuales.mezclador,
      visuales.animaciones,
    );

    if (opciones.personaje === "esteban") {
      try {
        jugador.gafas = await cargarGafasEsteban();
        jugador.mezcladorGafas = new THREE.AnimationMixer(jugador.gafas.modelo);
      } catch (e) {
        console.warn("No se pudieron cargar las gafas de Esteban:", e);
      }
    }

    return jugador;
  }

  get estaEnFaseSaque(): boolean {
    return this.estadoServicio === "en_borde";
  }

  get estaRegresandoAlAgua(): boolean {
    return this.estadoServicio === "regresando";
  }

  /** Coloca al jugador en el borde de la piscina listo para sacar. */
  iniciarPosicionSaque(): void {
    // Z exterior a la cancha (mas alla de inicioZ, en la misma direccion)
    const bordeZ = this.inicioZ > 0
      ? limitesActuales.maxZ + OFFSET_BORDE_DECK
      : limitesActuales.minZ - OFFSET_BORDE_DECK;

    this.raiz.position.set(this.inicioX, Y_BORDE, bordeZ);
    this.velocidadVertical = 0;
    this.estaEnSalto = false;
    this.estadoServicio = "en_borde";
    // Orientar hacia la red
    this.raiz.rotation.y = this.inicioZ > 0 ? Math.PI : 0;
  }

  
  posicionBalonSaque(): THREE.Vector3 {
    return new THREE.Vector3(
      this.raiz.position.x,
      this.raiz.position.y + OFFSET_Y_BALON_SAQUE,
      this.raiz.position.z,
    );
  }

  iniciarRegresoAlAgua(): void {
    this.estadoServicio = "regresando";
    this.velocidadVertical = 1.5;
  }

  private reproducirAnimacion(anim: AnimJugador): void {

    if (this.animActual === anim) return;

    this.animActual = anim;
    const nombres = MAPA_ANIMACIONES[anim];
    for (const nombre of nombres) {
      const clip = this.animaciones.get(nombre);
      if (clip) {
        const nueva = this.mezclador.clipAction(clip);
        if (this.accionActual && this.accionActual !== nueva) {
          this.accionActual.fadeOut(FUNDIDO_ANIM);
        }
        nueva.reset().fadeIn(FUNDIDO_ANIM).play();
        this.accionActual = nueva;
        return;
      }
    }
  }

  reproducirEspecial(): void {
    if (this.stats.id === "yasser") {
      this.activarBuffYasser();
      return;
    }

    if (this.accionActual) this.accionActual.fadeOut(FUNDIDO_ANIM);

    if (this.gafas && this.stats.id === "esteban" && !this.gafasActivas) {
      const clip = this.gafas.animacion;
      if (clip && this.mezcladorGafas) {
        this.raiz.children.forEach((c) => { c.visible = false; });

        this.gafas.modelo.position.set(0, 0, 0);
        this.gafas.modelo.rotation.set(0, 0, 0);
        this.gafas.modelo.scale.set(1, 1, 1);
        this.gafas.modelo.visible = true;
        this.raiz.add(this.gafas.modelo);

        const accionGafas = this.mezcladorGafas.clipAction(clip);
        accionGafas.setLoop(THREE.LoopOnce, 0);
        accionGafas.clampWhenFinished = true;
        accionGafas.reset().play();

        this.animActual = "especial";
        this.temporizadorEspecial = clip.duration + 0.5;

        const onFinished = () => {
          this.mezcladorGafas?.removeEventListener("finished", onFinished);
          this.swapToGlassesModel();
        };
        this.mezcladorGafas.addEventListener("finished", onFinished);
        return;
      }
    }

    const clip = this.animaciones.get("TomandoCafe");
    if (!clip) return;
    const nueva = this.mezclador.clipAction(clip);
    nueva.setLoop(THREE.LoopOnce, 0);
    nueva.clampWhenFinished = true;
    nueva.reset().fadeIn(FUNDIDO_ANIM).play();
    this.accionActual = nueva;
    this.animActual   = "especial";
    this.temporizadorEspecial = 4.5;
  }

  /**
   * Impulso especial de Yasser: durante unos segundos se mueve, salta y
   * golpea con mas fuerza. No usa `temporizadorEspecial` (eso bloquearia
   * las animaciones normales de correr/saltar) ni muta `this.stats`
   * (que es una referencia compartida); en su lugar usa un temporizador
   * propio y `statsEfectivas()` calcula las estadisticas potenciadas al
   * vuelo.
   */
  private activarBuffYasser(): void {
    if (this.enfriamientoEspecialYasser > 0) return;
    this.temporizadorBuffEspecial = DURACION_BUFF_YASSER;
    this.enfriamientoEspecialYasser = ENFRIAMIENTO_BUFF_YASSER;
  }

  /** True mientras el impulso especial de Yasser esta activo. */
  get buffEspecialActivo(): boolean {
    return this.temporizadorBuffEspecial > 0;
  }

  /**
   * Estadisticas a usar para fisica/golpes este frame: las base, o una
   * copia (sin mutar `this.stats`) con velocidad/salto/pase potenciados
   * mientras el impulso de Yasser este activo.
   */
  private statsEfectivas(): EstadisticasPersonaje {
    if (this.temporizadorBuffEspecial <= 0) return this.stats;
    return {
      ...this.stats,
      velocidadMovimiento: this.stats.velocidadMovimiento * BUFF_YASSER_VELOCIDAD,
      fuerzaSalto:         this.stats.fuerzaSalto * BUFF_YASSER_SALTO,
      fuerzaRecepcion:     this.stats.fuerzaRecepcion * BUFF_YASSER_PASE,
      fuerzaColocacion:    this.stats.fuerzaColocacion * BUFF_YASSER_PASE,
      fuerzaRemate:        this.stats.fuerzaRemate * BUFF_YASSER_PASE,
    };
  }

  private swapToGlassesModel(): void {
    if (!this.gafas || this.gafasActivas) return;
    this.gafasActivas = true;

    while (this.raiz.children.length > 0) {
      this.raiz.remove(this.raiz.children[0]);
    }

    this.gafas.modelo.position.set(0, 0, 0);
    this.gafas.modelo.rotation.set(0, 0, 0);
    this.gafas.modelo.scale.set(1, 1, 1);
    this.gafas.modelo.visible = true;
    this.raiz.add(this.gafas.modelo);

    (this as any).cuerpo = this.gafas.cuerpo;
    (this as any).mezclador = this.gafas.mezclador;
    (this as any).animaciones = this.gafas.animaciones;

    this.reproducirAnimacion("idle");
  }

  tryTackle(ejeX: number, ejeZ: number, camara?: THREE.PerspectiveCamera): boolean {
    if (
      this.enfriamientoTacleo > 0 ||
      this.temporizadorAturdimiento > 0 ||
      this.temporizadorTacleoActivo > 0
    ) return false;

    this.enfriamientoTacleo      = this.stats.enfriamientoTacleo;
    this.temporizadorTacleoActivo = this.stats.duracionTacleo;

    let dirDash = new THREE.Vector3();
    if (camara && (ejeX !== 0 || ejeZ !== 0)) {
      const adelante = new THREE.Vector3();
      camara.getWorldDirection(adelante);
      adelante.y = 0;
      adelante.normalize();
      const derecha = new THREE.Vector3()
        .crossVectors(adelante, new THREE.Vector3(0, 1, 0))
        .normalize();
      dirDash.addScaledVector(adelante, -ejeZ).addScaledVector(derecha, ejeX).normalize();
    } else {
      dirDash.set(ejeX, 0, ejeZ);
    }

    if (dirDash.lengthSq() === 0) dirDash.set(0, 0, this.signoAtaque);
    dirDash.normalize();
    this.direccionDashTacleo.copy(dirDash);
    return true;
  }

  update(
    dt: number,
    ejeX: number,
    ejeZ: number,
    saltoPresionado: boolean,
    camara?: THREE.PerspectiveCamera,
  ): void {
    if (dt > 0.1) dt = 0.1;

    this.mezclador.update(dt);
    this.mezcladorGafas?.update(dt);

    if (this.temporizadorBuffEspecial > 0)   this.temporizadorBuffEspecial -= dt;
    if (this.enfriamientoEspecialYasser > 0) this.enfriamientoEspecialYasser -= dt;

    if (this.estadoServicio !== "ninguno") {
      this.updateEstadoServicio(dt, ejeX);
      return;
    }

    if (this.temporizadorAturdimiento > 0) {
      this.temporizadorAturdimiento -= dt;
      this.setCuerpoColor(0x555555);
      this.reproducirAnimacion("idle");
      this.applyFrictionAndGravity(dt);
      return;
    }

    if (this.temporizadorEspecial > 0) {
      this.temporizadorEspecial -= dt;
      if (this.temporizadorEspecial <= 0) this.animActual = null;
    }

    if (this.enfriamientoTacleo > 0)    this.enfriamientoTacleo -= dt;
    if (this.temporizadorSalto > 0)     this.temporizadorSalto -= dt;

    const estaBajoAgua = this.raiz.position.y < this.nivelAgua;

    if (this.temporizadorTacleoActivo > 0) {
      this.temporizadorTacleoActivo -= dt;
      this.setCuerpoColor(0xffaa00);
      this.reproducirAnimacion("taclear");
      this.raiz.position.addScaledVector(this.direccionDashTacleo, this.stats.velocidadTacleo * dt);
      this.clampToBounds();
      this.applyFrictionAndGravity(dt);
      return;
    }

    this.setCuerpoColor(this.buffEspecialActivo ? COLOR_BUFF_YASSER : this.colorCuerpo);

    const statsActuales = this.statsEfectivas();

    if (saltoPresionado && this.temporizadorSalto <= 0) {
      if (estaBajoAgua || this.isOnPoolFloor()) {
        this.velocidadVertical = statsActuales.fuerzaSalto;
        this.reproducirAnimacion("saltar");
        this.temporizadorSalto = 0.5;
        this.estaEnSalto = true;
      }
    }

    if (this.estaEnSalto && this.velocidadVertical <= 0 && this.raiz.position.y <= ALTURA_MAX_DECK) {
      this.estaEnSalto = false;
    }
    
    const puedeMoverseHorizontal =
      !this.estaEnSalto && (estaBajoAgua || this.isOnPoolFloor() || this.isOnPoolDeck());

    const seMueve = ejeX !== 0 || ejeZ !== 0;

    if (estaBajoAgua && seMueve && puedeMoverseHorizontal) {
      this.staminaActual = Math.max(0, this.staminaActual - this.stats.drenajeStamina * dt);
    } else {
      this.staminaActual = Math.min(this.staminaMaxima, this.staminaActual + this.stats.regeneracionStamina * dt);
    }

    const factorStamina = this.staminaActual <= 0 ? this.multiplicadorPocaStamina : 1;
    const velocidadActual =
      (estaBajoAgua ? statsActuales.velocidadMovimiento * 0.75 : statsActuales.velocidadMovimiento) *
      factorStamina;

    if (this.temporizadorEspecial <= 0) {
      if (this.estaEnSalto) {

      } else if (seMueve && puedeMoverseHorizontal) {
        this.reproducirAnimacion(estaBajoAgua ? "nadar" : "correr");
      } else {
        this.reproducirAnimacion("idle");
      }
    }

    if (puedeMoverseHorizontal && seMueve) {
      if (camara) {
        const adelante = new THREE.Vector3();
        camara.getWorldDirection(adelante);
        adelante.y = 0;
        if (adelante.lengthSq() > 0) adelante.normalize();

        const derecha = new THREE.Vector3()
          .crossVectors(adelante, new THREE.Vector3(0, 1, 0))
          .normalize();

        const dirMovimiento = new THREE.Vector3()
          .addScaledVector(adelante, -ejeZ)
          .addScaledVector(derecha, ejeX);
        if (dirMovimiento.lengthSq() > 0) dirMovimiento.normalize();

        this.raiz.position.addScaledVector(dirMovimiento, velocidadActual * dt);

        if (dirMovimiento.lengthSq() > 0) {
          this.raiz.rotation.y = Math.atan2(dirMovimiento.x, dirMovimiento.z);
        }
      } else {
        // Sin camara (caso del NPC): ejeX/ejeZ son deltas de mundo directos.
        this.raiz.position.x += ejeX * velocidadActual * dt;
        this.raiz.position.z += ejeZ * velocidadActual * dt;
        if (ejeX !== 0 || ejeZ !== 0) {
          this.raiz.rotation.y = Math.atan2(ejeX, ejeZ);
        }
      }
    }

    this.clampToBounds();

    if (estaBajoAgua) {
      const profundidad = this.nivelAgua - this.raiz.position.y;
      const factorGrav  = seMueve ? 0.5 : 1.0;
      this.velocidadVertical += (this.flotabilidad * profundidad - this.gravedad * factorGrav) * dt;
      this.velocidadVertical *= Math.pow(this.friccionAgua, dt * 60);
      if (seMueve && this.velocidadVertical > 1.2) this.velocidadVertical = 1.2;
    } else {
      this.velocidadVertical -= this.gravedad * dt;
      this.velocidadVertical *= Math.pow(this.friccionAire, dt * 60);
    }

    this.raiz.position.y += this.velocidadVertical * dt;

    if (this.raiz.position.y <= limitesActuales.minY) {
      this.raiz.position.y = limitesActuales.minY;
      this.velocidadVertical = Math.max(0, this.velocidadVertical);
    }
  }

  private updateEstadoServicio(dt: number, ejeX: number): void {
    if (this.estadoServicio === "en_borde") {
      this.raiz.position.y = Y_BORDE;
      if (ejeX !== 0) {
        this.raiz.position.x += ejeX * this.stats.velocidadMovimiento * dt;
        this.raiz.position.x = THREE.MathUtils.clamp(
          this.raiz.position.x,
          limitesActuales.minX + 0.5,
          limitesActuales.maxX - 0.5,
        );
        this.reproducirAnimacion("correr");
      } else {
        this.reproducirAnimacion("idle");
      }
      // Siempre mirar hacia la red
      this.raiz.rotation.y = this.inicioZ > 0 ? Math.PI : 0;
      return;
    }

    if (this.estadoServicio === "regresando") {
      const targetZ = this.inicioZ;
      const dz = targetZ - this.raiz.position.z;
      if (Math.abs(dz) > 0.1) {
        this.raiz.position.z += Math.sign(dz) * VELOCIDAD_REGRESO * dt;
      } else {
        this.raiz.position.z = targetZ;
      }

      this.raiz.rotation.y = this.inicioZ > 0 ? Math.PI : 0;

      this.applyFrictionAndGravity(dt);

      const enAgua = this.raiz.position.y < this.nivelAgua;
      this.reproducirAnimacion(enAgua ? "nadar" : "correr");

      if (enAgua && Math.abs(this.raiz.position.z - targetZ) < 0.4) {
        this.estadoServicio = "ninguno";
      }
    }
  }

  private puedeAlcanzarConRaycast(balon: Balon): boolean {
    const forward = new THREE.Vector3(0, 0, 1)
      .applyQuaternion(this.raiz.quaternion)
      .normalize();

    const origenRay = this.raiz.position.clone();
    this.raycaster.set(origenRay, forward);

    const alBalon = new THREE.Vector3().subVectors(balon.posicion, origenRay);
    const dist    = alBalon.length();

    if (dist > this.stats.rangoGolpeo * FACTOR_RAYCAST) return false;

    const proyeccion = alBalon.dot(forward.clone().normalize());
    if (proyeccion <= 0) return false;

    const puntoCercano = origenRay.clone().addScaledVector(forward, proyeccion);
    const distRayABalon = puntoCercano.distanceTo(balon.posicion);

    return distRayABalon < (balon.radio + 0.55);
  }

  tryPaseAlto(balon: Balon, ejeX = 0, ejeZ = 0): boolean {
    const dist        = this.raiz.position.distanceTo(balon.posicion);
    const rangoBase   = this.stats.rangoGolpeo;

    const enRangoDirecto = dist <= rangoBase;
    const enRangoRaycast = !enRangoDirecto && this.puedeAlcanzarConRaycast(balon);
    if (!enRangoDirecto && !enRangoRaycast) return false;

    const forward = new THREE.Vector3(0, 0, 1).applyQuaternion(this.raiz.quaternion);
    const context = {
      balon,
      posicionJugador: this.raiz.position,
      signoAtaque:     this.signoAtaque,
      contadorToques:  this.contadorToques,
      estadisticas:    this.statsEfectivas(),
      intencion:       { ejeX, ejeZ, direccionJugador: forward },
    };

    let resuelto = false;
    if (this.contadorToques === 0)      resuelto = resolveRecepcion(context);
    else if (this.contadorToques === 1) resuelto = resolveColocacion(context);
    else                                resuelto = resolveAtaque(context);

    if (!resuelto) return false;

    this.contadorToques++;
    this.reproducirAnimacion("golpear");
    return true;
  }

  /**
   * Ejecuta el saque: el jugador se queda quieto y lanza el balon en
   * parabola hacia un punto calculado con raycasting dentro del area
   * RIVAL (nunca la propia). La direccion de apuntado (recto, derecha,
   * abajo-a-la-derecha, etc.) se interpreta en espacio de camara, igual
   * que el movimiento normal, para que funcione tanto en la camara
   * football (2.5D) como en tercera persona.
   * Solo usable durante la fase "en_borde". Tras el saque, inicia el
   * regreso automatico al agua.
   */
  tryServir(
    balon: Balon,
    ejeX = 0,
    ejeZ = 0,
    camara?: THREE.PerspectiveCamera,
  ): boolean {
    if (this.estadoServicio !== "en_borde") return false;

    const dist = this.raiz.position.distanceTo(balon.posicion);
    // Rango ampliado para el saque (el balon esta sobre la cabeza)
    if (dist > this.stats.rangoGolpeo + 0.8) return false;

    const destino = this.calcularDestinoSaque(ejeX, ejeZ, camara);
    balon.velocidad.copy(
      calcularVelocidadParabolica(balon.posicion, destino, ALTURA_ARCO_SAQUE),
    );

    this.reproducirAnimacion("golpear");
    this.contadorToques = 0;
    this.iniciarRegresoAlAgua();
    return true;
  }

  /**
   * Calcula el punto de la cancha rival al que apunta el saque.
   *
   * 1. El input (ejeX/ejeZ) se transforma a espacio mundial usando la
   *    camara activa (mismo patron que el movimiento: adelante/derecha),
   *    para que "derecha" o "abajo a la derecha" apunten a donde se ve
   *    en pantalla, sea camara football (2.5D) o tercera persona.
   * 2. Se fuerza a que la componente hacia la red siempre vaya al area
   *    rival (un saque nunca puede ir hacia la propia cancha).
   * 3. Se lanza un raycast horizontal desde el servidor en esa direccion
   *    contra el plano del fondo de la cancha rival: el punto de
   *    interseccion es el destino del saque, garantizando que SIEMPRE
   *    cae dentro del area enemiga.
   */
  private calcularDestinoSaque(
    ejeX: number,
    ejeZ: number,
    camara?: THREE.PerspectiveCamera,
  ): THREE.Vector3 {
    let dirX = 0;
    let dirZ = this.signoAtaque;

    if (camara && (ejeX !== 0 || ejeZ !== 0)) {
      const adelante = new THREE.Vector3();
      camara.getWorldDirection(adelante);
      adelante.y = 0;
      if (adelante.lengthSq() > 0) adelante.normalize();

      const derecha = new THREE.Vector3()
        .crossVectors(adelante, new THREE.Vector3(0, 1, 0))
        .normalize();

      const aim = new THREE.Vector3()
        .addScaledVector(adelante, -ejeZ)
        .addScaledVector(derecha, ejeX);

      if (aim.lengthSq() > 0.04) {
        dirX = aim.x;
        dirZ = aim.z;
      }
    }

    if (dirZ * this.signoAtaque < 0) dirZ = -dirZ;
    if (Math.abs(dirZ) < 0.25) dirZ = this.signoAtaque * 0.25;

    const dirRaycast = new THREE.Vector3(dirX, 0, dirZ);
    if (dirRaycast.lengthSq() < 0.0001) dirRaycast.set(0, 0, this.signoAtaque);
    dirRaycast.normalize();

    const margenFondo = 0.6;
    const zFondoEnemigo = this.signoAtaque < 0
      ? limitesActuales.minZ + margenFondo
      : limitesActuales.maxZ - margenFondo;

    const planoFondo = new THREE.Plane().setFromNormalAndCoplanarPoint(
      new THREE.Vector3(0, 0, 1),
      new THREE.Vector3(0, 0, zFondoEnemigo),
    );

    const origenRay = new THREE.Vector3(this.raiz.position.x, 0, this.raiz.position.z);
    this.raycaster.set(origenRay, dirRaycast);

    const impacto = new THREE.Vector3();
    const tocoPlano = this.raycaster.ray.intersectPlane(planoFondo, impacto);

    const destino = tocoPlano
      ? impacto
      : new THREE.Vector3(origenRay.x + dirX * 6, 0, zFondoEnemigo);

    destino.x = THREE.MathUtils.clamp(
      destino.x,
      limitesActuales.minX + margenFondo,
      limitesActuales.maxX - margenFondo,
    );

    const zRed = 0;
    const zMinRival = this.signoAtaque < 0
      ? zRed - 2.5
      : zRed + 2.5;
    if (this.signoAtaque < 0) {
      destino.z = Math.min(destino.z, zMinRival);
    } else {
      destino.z = Math.max(destino.z, zMinRival);
    }

    destino.y = 0;

    return destino;
  }

  tryAtaque(balon: Balon, ejeX = 0, ejeZ = 0): boolean {
    return this.tryPaseAlto(balon, ejeX, ejeZ);
  }

  resetTouches(): void {
    this.contadorToques = 0;
  }

  resetForGoal(): void {
    this.raiz.position.set(this.inicioX, -1.5, this.inicioZ);
    this.velocidadVertical = 0;
    this.contadorToques    = 0;
    this.staminaActual     = this.staminaMaxima;
    this.estaEnSalto       = false;
    this.estadoServicio    = "ninguno";
  }


  get faseToque(): FaseToque {
    if (this.contadorToques === 0) return "idle";
    if (this.contadorToques === 1) return "reception";
    if (this.contadorToques === 2) return "setup";
    return "spike";
  }

  get porcentajeStamina(): number {
    return this.staminaActual / this.staminaMaxima;
  }

  private setCuerpoColor(hex: number): void {
    if (this.cuerpo.material && "color" in this.cuerpo.material) {
      (this.cuerpo.material as THREE.MeshStandardMaterial).color.setHex(hex);
    }
  }

  private applyFrictionAndGravity(dt: number): void {
    const estaBajoAgua = this.raiz.position.y < this.nivelAgua;
    if (estaBajoAgua) {
      const profundidad = this.nivelAgua - this.raiz.position.y;
      this.velocidadVertical += (this.flotabilidad * profundidad - this.gravedad) * dt;
      this.velocidadVertical *= Math.pow(this.friccionAgua, dt * 60);
    } else {
      this.velocidadVertical -= this.gravedad * dt;
      this.velocidadVertical *= Math.pow(this.friccionAire, dt * 60);
    }
    this.raiz.position.y += this.velocidadVertical * dt;
    if (this.raiz.position.y <= limitesActuales.minY) {
      this.raiz.position.y  = limitesActuales.minY;
      this.velocidadVertical = Math.max(0, this.velocidadVertical);
    }
  }

  private clampToBounds(): void {
    const enDeck = this.isOnPoolDeck();
    const minX = enDeck ? limitesDeck.minX : limitesActuales.minX;
    const maxX = enDeck ? limitesDeck.maxX : limitesActuales.maxX;
    const minZ = enDeck ? limitesDeck.minZ : limitesActuales.minZ;
    const maxZ = enDeck ? limitesDeck.maxZ : limitesActuales.maxZ;

    if (this.raiz.position.x < minX) this.raiz.position.x = minX;
    if (this.raiz.position.x > maxX) this.raiz.position.x = maxX;
    if (this.raiz.position.z < minZ) this.raiz.position.z = minZ;
    if (this.raiz.position.z > maxZ) this.raiz.position.z = maxZ;

    if (!enDeck) {
      if (this.inicioZ > 0) {
        if (this.raiz.position.z < 0) this.raiz.position.z = 0;
      } else {
        if (this.raiz.position.z > 0) this.raiz.position.z = 0;
      }
    }
  }

  private isOnPoolFloor(): boolean {
    return Math.abs(this.raiz.position.y - limitesActuales.minY) < 0.05;
  }

  private isOnPoolDeck(): boolean {
    return !this.estaEnSalto &&
      this.raiz.position.y > this.nivelAgua - 0.05 &&
      this.raiz.position.y <= this.nivelAgua + ALTURA_MAX_DECK;
  }
}
