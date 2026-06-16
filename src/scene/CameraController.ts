import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

export type ModoCamara = "football" | "3rd Person";

/** Posicion de la camara de football (lado, altura, offset lateral). */
const FOOTBALL_POS   = new THREE.Vector3(18, 8, 0);
/** Target fijo en modo football. */
const FOOTBALL_TARGET = new THREE.Vector3(0, 1, 0);
/** Velocidad de lerp del Z de camara en football (sigue el lado del balon). */
const LERP_CAMARA = 2.0;

export class ControladorCamara {
  modo: ModoCamara = "football";
  private readonly es1v1: boolean;

  /** Lado actual (z-offset) de la camara para seguir el balon. */
  private ladoCamara = 0;

  /** True el primer frame tras cambiar de modo, para hacer snap de posicion. */
  private acabaDeCambiarModo = false;
  private modoAnterior: ModoCamara = "football";

  constructor(
    private readonly camera: THREE.PerspectiveCamera,
    readonly controls: OrbitControls,
    es1v1 = false,
  ) {
    this.es1v1 = es1v1;
    controls.target.copy(FOOTBALL_TARGET);
    controls.update();
  }

  toggleMode(): void {
    if (this.es1v1) return;
    this.modoAnterior = this.modo;
    this.modo = this.modo === "football" ? "3rd Person" : "football";
    this.acabaDeCambiarModo = true;
  }

  get etiquetaModo(): string {
    return this.modo === "3rd Person" ? "3RD" : "Football";
  }

  update(
    dt: number,
    posicionBalon?: THREE.Vector3,
    posicionJugador?: THREE.Vector3,
  ): void {
    if (this.modo === "3rd Person") {
      this.actualizarTerceraPersoa(posicionJugador);
      return;
    }

    // ── Modo football ──────────────────────────────────────────────────────

    if (this.acabaDeCambiarModo && this.modoAnterior === "3rd Person") {
      this.camera.position.copy(FOOTBALL_POS);
      this.camera.position.z = this.ladoCamara * 2;
      this.controls.target.copy(FOOTBALL_TARGET);
      this.controls.update();
    }
    this.acabaDeCambiarModo = false;

    this.controls.target.copy(FOOTBALL_TARGET);
    this.controls.update();

    if (posicionBalon) {
      const ladoObjetivo = posicionBalon.z < 0 ? -1 : 1;
      this.ladoCamara +=
        (ladoObjetivo - this.ladoCamara) * Math.min(1, LERP_CAMARA * dt);
      const targetZ = this.ladoCamara * 2;
      this.camera.position.z +=
        (targetZ - this.camera.position.z) * Math.min(1, LERP_CAMARA * dt);
    }

    this.camera.lookAt(FOOTBALL_TARGET);
  }

  // ---------------------------------------------------------------------------

  private actualizarTerceraPersoa(posicionJugador?: THREE.Vector3): void {
    if (!posicionJugador) return;

    if (this.acabaDeCambiarModo) {
      const destino = posicionJugador.clone().add(new THREE.Vector3(0, 5, 10));
      this.camera.position.copy(destino);
      this.acabaDeCambiarModo = false;
    }

    const offset = new THREE.Vector3(0, 5, 10);
    this.camera.position.copy(posicionJugador).add(offset);
    this.camera.lookAt(posicionJugador);
    this.controls.target.copy(posicionJugador);
  }
}
