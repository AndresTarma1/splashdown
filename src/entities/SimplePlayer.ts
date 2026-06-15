import * as THREE from "three";
import { limitesActuales } from "../utilidades/GameState";
import { Balon } from "./Ball";
import { resolveRecepcion, resolveColocacion, resolveAtaque } from "../rules/PassSystem";
import { cargarVisualesJugador } from "./playerVisuals";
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

const MAPA_ANIMACIONES: Record<AnimJugador, string[]> = {
  idle: ["Flotar", "TomandoCafe"],
  nadar: ["Nadar"],
  correr: ["Correr", "CorreConBalon", "correrConBalon"],
  saltar: ["Saltar", "Salto", "SaltarConFuerza", "SaltoCargado"],
  golpear: ["GolpearBalon", "PasarBalon"],
  taclear: ["Tacklear"],
  especial: ["TomandoCafe"],
};

const FUNDIDO_ANIM = 0.15;

export class JugadorSimple {
  readonly raiz: THREE.Group;
  readonly indiceJugador: number;
  readonly etiqueta: 'P1' | 'P2';
  readonly inicioX: number;
  readonly inicioZ: number;
  readonly stats: EstadisticasPersonaje;
  private readonly cuerpo: THREE.Mesh;
  private readonly colorCuerpo: number;
  private readonly mezclador: THREE.AnimationMixer;
  private readonly animaciones: Map<string, THREE.AnimationClip>;
  private accionActual: THREE.AnimationAction | null = null;
  private animActual: AnimJugador | null = null;
  private readonly gravedad = 18;
  private velocidadVertical = 0;
  private readonly nivelAgua = 0.0;
  private readonly flotabilidad = 12;
  private readonly friccionAgua = 0.88;
  private readonly friccionAire = 0.99;

  readonly staminaMaxima: number;
  staminaActual: number;
  contadorToques: number = 0;
  signoAtaque: number = 1;
  private readonly multiplicadorPocaStamina = 0.4;

  temporizadorAturdimiento = 0;
  temporizadorEspecial = 0;
  enfriamientoTacleo = 0;
  temporizadorTacleoActivo = 0;
  temporizadorSalto = 0;
  direccionDashTacleo = new THREE.Vector3();

  private constructor(
    opciones: OpcionesJugadorSimple,
    raiz: THREE.Group,
    cuerpo: THREE.Mesh,
    mezclador: THREE.AnimationMixer,
    animaciones: Map<string, THREE.AnimationClip>,
  ) {
    this.stats = obtenerEstadisticasPersonaje(opciones.personaje);
    this.indiceJugador = opciones.indiceJugador ?? 0;
    this.etiqueta = this.indiceJugador === 0 ? 'P1' : 'P2';
    this.inicioX = opciones.inicioX;
    this.inicioZ = opciones.inicioZ;
    this.staminaMaxima = this.stats.staminaMaxima;
    this.staminaActual = this.staminaMaxima;
    this.signoAtaque = opciones.signoAtaque ?? (opciones.inicioZ > 0 ? -1 : 1);
    this.raiz = raiz;
    this.cuerpo = cuerpo;
    this.mezclador = mezclador;
    this.animaciones = animaciones;
    this.colorCuerpo = (cuerpo.material as THREE.MeshStandardMaterial)?.color?.getHex?.() ?? 0x888888;
    this.raiz.name = this.indiceJugador === 0 ? "JugadorUno" : "JugadorDos";
    this.raiz.position.set(opciones.inicioX, -1.5, opciones.inicioZ);
    this.reproducirAnimacion("idle");
  }

  static async create(opciones: OpcionesJugadorSimple): Promise<JugadorSimple> {
    const visuales = await cargarVisualesJugador(opciones.personaje);
    return new JugadorSimple(
      opciones,
      visuales.raiz,
      visuales.cuerpo,
      visuales.mezclador,
      visuales.animaciones,
    );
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
    if (this.accionActual) this.accionActual.fadeOut(FUNDIDO_ANIM);
    const clip = this.animaciones.get("TomandoCafe");
    if (!clip) return;
    const nueva = this.mezclador.clipAction(clip);
    nueva.setLoop(THREE.LoopOnce, 0);
    nueva.clampWhenFinished = true;
    nueva.reset().fadeIn(FUNDIDO_ANIM).play();
    this.accionActual = nueva;
    this.animActual = "especial";
    this.temporizadorEspecial = 4.5;
  }

  private setCuerpoColor(hex: number): void {
    if (this.cuerpo.material && 'color' in this.cuerpo.material) {
      (this.cuerpo.material as THREE.MeshStandardMaterial).color.setHex(hex);
    }
  }

  tryTackle(ejeX: number, ejeZ: number, camara?: THREE.PerspectiveCamera): boolean {
    if (this.enfriamientoTacleo > 0 || this.temporizadorAturdimiento > 0 || this.temporizadorTacleoActivo > 0) return false;

    this.enfriamientoTacleo = this.stats.enfriamientoTacleo;
    this.temporizadorTacleoActivo = this.stats.duracionTacleo;

    let dirDash = new THREE.Vector3();
    if (camara && (ejeX !== 0 || ejeZ !== 0)) {
      const adelante = new THREE.Vector3();
      camara.getWorldDirection(adelante);
      adelante.y = 0;
      adelante.normalize();
      const derecha = new THREE.Vector3().crossVectors(adelante, new THREE.Vector3(0, 1, 0)).normalize();
      dirDash.addScaledVector(adelante, -ejeZ).addScaledVector(derecha, ejeX).normalize();
    } else {
      dirDash.set(ejeX, 0, ejeZ);
    }

    if (dirDash.lengthSq() === 0) {
      dirDash.set(0, 0, this.signoAtaque);
    }
    dirDash.normalize();
    this.direccionDashTacleo.copy(dirDash);

    return true;
  }

  update(dt: number, ejeX: number, ejeZ: number, saltoPresionado: boolean, camara?: THREE.PerspectiveCamera): void {
    if (dt > 0.1) dt = 0.1;

    this.mezclador.update(dt);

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

    if (this.enfriamientoTacleo > 0) {
      this.enfriamientoTacleo -= dt;
    }

    if (this.temporizadorSalto > 0) {
      this.temporizadorSalto -= dt;
    }

    const estaBajoAgua = this.raiz.position.y < this.nivelAgua;

    if (this.temporizadorTacleoActivo > 0) {
      this.temporizadorTacleoActivo -= dt;
      this.setCuerpoColor(0xffaa00);
      this.reproducirAnimacion("taclear");

      const velocidadTacleo = this.stats.velocidadTacleo;
      this.raiz.position.addScaledVector(this.direccionDashTacleo, velocidadTacleo * dt);
      this.clampToBounds();
      this.applyFrictionAndGravity(dt);
      return;
    }

    this.setCuerpoColor(this.colorCuerpo);

    const seMueve = ejeX !== 0 || ejeZ !== 0;

    if (estaBajoAgua && seMueve) {
      this.staminaActual = Math.max(0, this.staminaActual - this.stats.drenajeStamina * dt);
    } else {
      this.staminaActual = Math.min(this.staminaMaxima, this.staminaActual + this.stats.regeneracionStamina * dt);
    }

    const factorStamina = this.staminaActual <= 0 ? this.multiplicadorPocaStamina : 1;
    const velocidadActual = (estaBajoAgua ? this.stats.velocidadMovimiento * 0.75 : this.stats.velocidadMovimiento) * factorStamina;

    // Solo permitir movimiento si está en el agua o en el suelo
    const puedeMoverseHorizontal = estaBajoAgua || this.isOnPoolFloor();

    if (this.temporizadorEspecial <= 0) {
      if (seMueve && puedeMoverseHorizontal) {
        this.reproducirAnimacion(estaBajoAgua ? "nadar" : "correr");
      } else if (!puedeMoverseHorizontal) {
        // En el aire, mantenemos la animación de salto
      } else {
        this.reproducirAnimacion("idle");
      }
    }

    if (puedeMoverseHorizontal) {
      if (camara) {
        const adelante = new THREE.Vector3();
        camara.getWorldDirection(adelante);
        adelante.y = 0;
        if (adelante.lengthSq() > 0) adelante.normalize();

        const derecha = new THREE.Vector3();
        derecha.crossVectors(adelante, new THREE.Vector3(0, 1, 0)).normalize();

        const dirMovimiento = new THREE.Vector3()
          .addScaledVector(adelante, -ejeZ)
          .addScaledVector(derecha, ejeX);
        if (dirMovimiento.lengthSq() > 0) dirMovimiento.normalize();

        this.raiz.position.addScaledVector(dirMovimiento, velocidadActual * dt);
      } else {
        this.raiz.position.x += ejeX * velocidadActual * dt;
        this.raiz.position.z += ejeZ * velocidadActual * dt;
      }
    }

    this.clampToBounds();

    if (estaBajoAgua) {
      const profundidad = this.nivelAgua - this.raiz.position.y;
      const factorGravedadAgua = seMueve ? 0.5 : 1.0;
      this.velocidadVertical += (this.flotabilidad * profundidad - this.gravedad * factorGravedadAgua) * dt;
      this.velocidadVertical *= Math.pow(this.friccionAgua, dt * 60);
      if (seMueve && this.velocidadVertical > 1.2) {
        this.velocidadVertical = 1.2;
      }
    } else {
      this.velocidadVertical -= this.gravedad * dt;
      this.velocidadVertical *= Math.pow(this.friccionAire, dt * 60);
    }

    // El salto solo se activa si se acaba de presionar (InputManager suele manejar consumeJump)
    // Pero aquí nos aseguramos de que solo ocurra si hay contacto físico y no está en cooldown
    if (saltoPresionado && this.temporizadorSalto <= 0) {
      if (estaBajoAgua || this.isOnPoolFloor()) {
        this.velocidadVertical = this.stats.fuerzaSalto;
        this.reproducirAnimacion("saltar");
        this.temporizadorSalto = 0.5; // Cooldown para evitar spam
      }
    }

    this.raiz.position.y += this.velocidadVertical * dt;

    if (this.raiz.position.y <= limitesActuales.minY) {
      this.raiz.position.y = limitesActuales.minY;
      this.velocidadVertical = Math.max(0, this.velocidadVertical);
    }

    if (seMueve && camara) {
      const adelante = new THREE.Vector3();
      camara.getWorldDirection(adelante);
      adelante.y = 0;
      if (adelante.lengthSq() > 0) adelante.normalize();
      const derecha = new THREE.Vector3();
      derecha.crossVectors(adelante, new THREE.Vector3(0, 1, 0)).normalize();
      const dirMirada = new THREE.Vector3()
        .addScaledVector(adelante, -ejeZ)
        .addScaledVector(derecha, ejeX);
      if (dirMirada.lengthSq() > 0) {
        this.raiz.rotation.y = Math.atan2(dirMirada.x, dirMirada.z);
      }
    }
  }

  private applyFrictionAndGravity(dt: number, factorGravedadAgua = 1.0): void {
    const estaBajoAgua = this.raiz.position.y < this.nivelAgua;
    if (estaBajoAgua) {
      const profundidad = this.nivelAgua - this.raiz.position.y;
      this.velocidadVertical += (this.flotabilidad * profundidad - this.gravedad * factorGravedadAgua) * dt;
      this.velocidadVertical *= Math.pow(this.friccionAgua, dt * 60);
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

  private clampToBounds(): void {
    if (this.raiz.position.x < limitesActuales.minX) this.raiz.position.x = limitesActuales.minX;
    if (this.raiz.position.x > limitesActuales.maxX) this.raiz.position.x = limitesActuales.maxX;
    if (this.raiz.position.z < limitesActuales.minZ) this.raiz.position.z = limitesActuales.minZ;
    if (this.raiz.position.z > limitesActuales.maxZ) this.raiz.position.z = limitesActuales.maxZ;
    if (this.inicioZ > 0) {
      if (this.raiz.position.z < 0) this.raiz.position.z = 0;
    } else {
      if (this.raiz.position.z > 0) this.raiz.position.z = 0;
    }
  }

  get faseToque(): FaseToque {
    if (this.contadorToques === 0) return 'idle';
    if (this.contadorToques === 1) return 'reception';
    if (this.contadorToques === 2) return 'setup';
    return 'spike';
  }

  tryPaseAlto(
    balon: Balon,
    ejeX = 0,
    ejeZ = 0,
  ): boolean {
    const dist = this.raiz.position.distanceTo(balon.posicion);
    const rangoEfectivo = this.indiceJugador === 0 ? this.stats.rangoGolpeo * 1.25 : this.stats.rangoGolpeo;
    if (dist > rangoEfectivo) return false;

    const forward = new THREE.Vector3(0, 0, 1).applyQuaternion(this.raiz.quaternion);
    const context = {
      balon,
      posicionJugador: this.raiz.position,
      signoAtaque: this.signoAtaque,
      contadorToques: this.contadorToques,
      estadisticas: this.stats,
      intencion: { ejeX, ejeZ, direccionJugador: forward },
    };

    let resuelto = false;
    if (this.contadorToques === 0) {
      resuelto = resolveRecepcion(context);
    } else if (this.contadorToques === 1) {
      resuelto = resolveColocacion(context);
    } else {
      resuelto = resolveAtaque(context);
    }

    if (!resuelto) return false;
    this.contadorToques++;
    this.reproducirAnimacion("golpear");
    return true;
  }

  tryAtaque(
    balon: Balon,
    ejeX = 0,
    ejeZ = 0,
  ): boolean {
    return this.tryPaseAlto(balon, ejeX, ejeZ);
  }

  resetTouches(): void {
    this.contadorToques = 0;
  }

  resetForGoal(): void {
    this.raiz.position.set(this.inicioX, -1.5, this.inicioZ);
    this.velocidadVertical = 0;
    this.contadorToques = 0;
    this.staminaActual = this.staminaMaxima;
  }

  get porcentajeStamina(): number {
    return this.staminaActual / this.staminaMaxima;
  }

  private isOnPoolFloor(): boolean {
    return Math.abs(this.raiz.position.y - limitesActuales.minY) < 0.05;
  }
}
