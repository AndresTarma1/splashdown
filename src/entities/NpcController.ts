import * as THREE from "three";
import { JugadorSimple } from "./SimplePlayer";
import { Balon } from "./Ball";
import { limitesActuales } from "../utilidades/GameState";

const GRAVEDAD = 18;

const MARGEN_LATERAL = 0.3;
const MARGEN_RED = 0.3;
const MARGEN_FONDO = 0.5;

function predecirAterrizaje(
  pos: THREE.Vector3,
  vel: THREE.Vector3,
  nivelObjetivo = 0,
): THREE.Vector3 {
  const a = -0.5 * GRAVEDAD;
  const b = vel.y;
  const c = pos.y - nivelObjetivo;
  const disc = b * b - 4 * a * c;

  if (disc < 0) return new THREE.Vector3(pos.x, nivelObjetivo, pos.z);

  const t = (-b - Math.sqrt(disc)) / (2 * a);
  if (t <= 0) {
    return new THREE.Vector3(pos.x, nivelObjetivo, pos.z);
  }

  return new THREE.Vector3(
    pos.x + vel.x * t,
    nivelObjetivo,
    pos.z + vel.z * t,
  );
}

export class ControladorNPC {
  private readonly jugador: JugadorSimple;
  private readonly dificultad: number;

  private enfriamientoGolpe = 0;
  private temporizadorDecision = 0;
  private readonly intervaloDecision = 0.05;

  private decision = {
    axisX: 0,
    axisZ: 0,
    aimX: 0,
    aimZ: 0,
    jump: false,
    hit: false,
    tackle: false,
    especial: false,
  };

  constructor(jugador: JugadorSimple, dificultad = 0.82) {
    this.jugador = jugador;
    this.dificultad = dificultad;
  }

  update(
    dt: number,
    balon: Balon,
    oponente: JugadorSimple,
  ): {
    axisX: number; axisZ: number; aimX: number; aimZ: number;
    jump: boolean; hit: boolean; tackle: boolean; especial: boolean;
  } {
    this.enfriamientoGolpe = Math.max(0, this.enfriamientoGolpe - dt);
    this.temporizadorDecision += dt;

    if (this.temporizadorDecision >= this.intervaloDecision) {
      this.temporizadorDecision = 0;
      this.calcularDecision(balon, oponente);
    }

    return this.decision;
  }

  private get propioLadoEsNegativo(): boolean {
    return this.jugador.inicioZ <= 0;
  }

  private calcularDecision(balon: Balon, oponente: JugadorSimple): void {
    const pos  = this.jugador.raiz.position;
    const bPos = balon.posicion;
    const bVel = balon.velocidad;
    const ladoNeg = this.propioLadoEsNegativo;

    const balonEnMiLado     = ladoNeg ? bPos.z < 0 : bPos.z > 0;
    const balonVieneHaciaMi = ladoNeg ? bVel.z < -0.3 : bVel.z > 0.3;
    const debeActuar        = balonEnMiLado || balonVieneHaciaMi;

    const aterrizaje = predecirAterrizaje(bPos, bVel, 0);

    this.decision.jump     = false;
    this.decision.hit      = false;
    this.decision.tackle   = false;
    this.decision.especial = false;

    const minX  = limitesActuales.minX + MARGEN_LATERAL;
    const maxX  = limitesActuales.maxX - MARGEN_LATERAL;
    const zRed   = ladoNeg ? -MARGEN_RED : MARGEN_RED;
    const zFondo = ladoNeg ? limitesActuales.minZ + MARGEN_FONDO : limitesActuales.maxZ - MARGEN_FONDO;
    const zMin   = ladoNeg ? zFondo : zRed;
    const zMax   = ladoNeg ? zRed : zFondo;

    if (debeActuar) {
      const imprecision = (1 - this.dificultad) * 1.8;

      const targetX = THREE.MathUtils.clamp(
        aterrizaje.x + (Math.random() - 0.5) * imprecision,
        minX, maxX,
      );
      const targetZ = THREE.MathUtils.clamp(aterrizaje.z, zMin, zMax);

      const dx = targetX - pos.x;
      const dz = targetZ - pos.z;

      this.decision.axisX = Math.abs(dx) > 0.2 ? Math.sign(dx) : 0;
      this.decision.axisZ = Math.abs(dz) > 0.2 ? Math.sign(dz) : 0;

      const dist2D = Math.hypot(bPos.x - pos.x, bPos.z - pos.z);
      if (dist2D < 2.8 && bPos.y > 0.8) {
        this.decision.jump = true;
      }

      const dist3D = pos.distanceTo(bPos);
      const alturaOk = bPos.y >= -0.5 && bPos.y <= 5.0;
      if (this.enfriamientoGolpe <= 0 && dist3D < 3.0 && alturaOk) {
        if (Math.random() < this.dificultad) {
          this.decision.hit      = true;
          this.enfriamientoGolpe = 0.38;

          const oponenteX = oponente.raiz.position.x;
          let lejosDelRival: number;
          if (oponenteX > 0.6) lejosDelRival = -1;
          else if (oponenteX < -0.6) lejosDelRival = 1;
          else lejosDelRival = Math.random() < 0.5 ? -1 : 1;

          const aimAleatorio = Math.random() < 0.5 ? -1 : 1;
          this.decision.aimX = Math.random() < this.dificultad ? lejosDelRival : aimAleatorio;
          this.decision.aimZ = 0;

          if (this.jugador.stats.id === "yasser" && this.jugador.contadorToques === 2) {
            this.decision.especial = true;
          }
        }
      }

      if (balonEnMiLado) {
        const distOponente      = pos.distanceTo(oponente.raiz.position);
        const distOponenteBalon = oponente.raiz.position.distanceTo(bPos);
        if (
          distOponente < 3.0 &&
          distOponenteBalon < 2.0 &&
          this.jugador.enfriamientoTacleo <= 0 &&
          Math.random() < 0.3 * this.dificultad
        ) {
          this.decision.tackle = true;
        }
      }
    } else {
      const defX = THREE.MathUtils.clamp(bPos.x * 0.5, minX, maxX);
      const defZ = ladoNeg ? -2.5 : 2.5;
      const dx = defX - pos.x;
      const dz = defZ - pos.z;
      this.decision.axisX = Math.abs(dx) > 0.4 ? Math.sign(dx) : 0;
      this.decision.axisZ = Math.abs(dz) > 0.4 ? Math.sign(dz) : 0;
    }
  }
}
