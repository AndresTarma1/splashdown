import * as THREE from "three";
import { JugadorSimple } from "./SimplePlayer";
import { Balon } from "./Ball";

const GRAVEDAD = 18;

/**
 * Predice dónde aterrizará el balón en y = nivelObjetivo.
 * Resuelve la ecuación cuadrática: pos.y + vel.y·t - 0.5·g·t² = nivelObjetivo
 */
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

  // Tomamos la raíz positiva (tiempo futuro mayor)
  const t = (-b - Math.sqrt(disc)) / (2 * a);
  if (t <= 0) {
    // Balón ya bajando y en nivel objetivo, usamos posición actual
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
  private readonly dificultad: number; // 0.0 = fácil, 1.0 = difícil

  private enfriamientoGolpe = 0;
  private temporizadorDecision = 0;
  private readonly intervaloDecision = 0.05; // segundos entre recalcular

  private decision = { axisX: 0, axisZ: 0, jump: false, hit: false, tackle: false };

  constructor(jugador: JugadorSimple, dificultad = 0.75) {
    this.jugador = jugador;
    this.dificultad = dificultad;
  }

  update(
    dt: number,
    balon: Balon,
    oponente: JugadorSimple,
  ): { axisX: number; axisZ: number; jump: boolean; hit: boolean; tackle: boolean } {
    this.enfriamientoGolpe = Math.max(0, this.enfriamientoGolpe - dt);
    this.temporizadorDecision += dt;

    if (this.temporizadorDecision >= this.intervaloDecision) {
      this.temporizadorDecision = 0;
      this.calcularDecision(balon, oponente);
    }

    return this.decision;
  }

  private calcularDecision(balon: Balon, oponente: JugadorSimple): void {
    const pos  = this.jugador.raiz.position;
    const bPos = balon.posicion;
    const bVel = balon.velocidad;

    // El NPC ocupa el lado z < 0.
    // Reaccionar en cuanto el balón se dirige hacia su lado (vel.z < 0),
    // aunque todavía esté en el campo rival.
    const balonEnMiLado    = bPos.z < 0;
    const balonVieneHaciaMi = bVel.z < -0.3; // cualquier velocidad hacia z-
    const debeActuar       = balonEnMiLado || balonVieneHaciaMi;

    // Punto de aterrizaje predicho a nivel del agua (y=0)
    const aterrizaje = predecirAterrizaje(bPos, bVel, 0);

    this.decision.jump   = false;
    this.decision.hit    = false;
    this.decision.tackle = false;

    if (debeActuar) {
      // ── Modo ofensivo/receptivo ─────────────────────────────────────────
      const imprecision = (1 - this.dificultad) * 1.8;

      // Moverse al punto de aterrizaje (con algo de imprecisión según dificultad)
      const targetX = THREE.MathUtils.clamp(
        aterrizaje.x + (Math.random() - 0.5) * imprecision,
        -4.5, 4.5,
      );
      // Siempre en el campo del NPC; al menos 0.3 lejos de la red
      const targetZ = THREE.MathUtils.clamp(aterrizaje.z, -5.5, -0.3);

      const dx = targetX - pos.x;
      const dz = targetZ - pos.z;

      // Ejes de movimiento normalizados (NPC también "corre")
      this.decision.axisX = Math.abs(dx) > 0.2 ? Math.sign(dx) : 0;
      this.decision.axisZ = Math.abs(dz) > 0.2 ? Math.sign(dz) : 0;

      // Saltar cuando el balón está cerca en XZ y a altura media-alta
      const dist2D = Math.hypot(bPos.x - pos.x, bPos.z - pos.z);
      if (dist2D < 2.8 && bPos.y > 0.8) {
        this.decision.jump = true;
      }

      // Golpear si el balón está al alcance
      const dist3D = pos.distanceTo(bPos);
      const alturaOk = bPos.y >= -0.5 && bPos.y <= 5.0;
      if (this.enfriamientoGolpe <= 0 && dist3D < 3.0 && alturaOk) {
        // A mayor dificultad, más consistente
        if (Math.random() < this.dificultad) {
          this.decision.hit    = true;
          this.enfriamientoGolpe = 0.38;
        }
      }

      // Tackle selectivo: solo si el oponente está cerca Y tiene el balón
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
      // ── Posición defensiva: alinearse en X con el balón, mantener profundidad ──
      const defX = THREE.MathUtils.clamp(bPos.x * 0.5, -4.0, 4.0);
      const defZ = -2.5;
      const dx = defX - pos.x;
      const dz = defZ - pos.z;
      this.decision.axisX = Math.abs(dx) > 0.4 ? Math.sign(dx) : 0;
      this.decision.axisZ = Math.abs(dz) > 0.4 ? Math.sign(dz) : 0;
    }
  }
}
