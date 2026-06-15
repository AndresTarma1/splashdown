import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

export type ModoCamara = "football" | "3rd Person";

export class ControladorCamara {
  modo: ModoCamara = "football";
  private ladoCamara = 1;
  private readonly velocidadLerpCamara = 2;

  constructor(
    private readonly camera: THREE.PerspectiveCamera,
    private readonly controls: OrbitControls,
  ) {}

  toggleMode(): void {
    this.modo = this.modo === "football" ? "3rd Person" : "football";
  }

  get etiquetaModo(): string {
    return this.modo === "3rd Person" ? "3RD" : "Football";
  }

  get usarActualizacionControles(): boolean {
    return this.modo === "football";
  }

  update(dt: number, posicionBalon?: THREE.Vector3, posicionJugador?: THREE.Vector3): void {
    if (this.modo === "3rd Person") {
      if (posicionJugador) {
        const offset = new THREE.Vector3(0, 5, 16);
        this.camera.position.copy(posicionJugador).add(offset);
        this.camera.lookAt(posicionJugador);
        this.controls.target.copy(posicionJugador);
      }
      return;
    }

    this.controls.update();

    if (posicionBalon) {
      const ladoObjetivo = posicionBalon.z < 0 ? -1 : 1;
      this.ladoCamara += (ladoObjetivo - this.ladoCamara) * Math.min(1, this.velocidadLerpCamara * dt);
      const camZ = this.ladoCamara * 2;
      this.camera.position.z += (camZ - this.camera.position.z) * Math.min(1, this.velocidadLerpCamara * dt);
    }

    this.controls.target.set(0, 1, 0);
    this.camera.lookAt(0, 1, 0);
  }
}
