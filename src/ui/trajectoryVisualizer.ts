import * as THREE from "three";
import { Balon } from "../entities/Ball";

export class TrajectoryVisualizer {
  private marker: THREE.Mesh;

  constructor(scene: THREE.Scene) {
    const geometry = new THREE.RingGeometry(0.4, 0.5, 32);
    const material = new THREE.MeshBasicMaterial({ 
      color: 0xffff00, 
      side: THREE.DoubleSide, 
      transparent: true, 
      opacity: 0.6 
    });
    this.marker = new THREE.Mesh(geometry, material);
    this.marker.rotation.x = -Math.PI / 2;
    this.marker.visible = false;
    scene.add(this.marker);
  }

  update(balon: Balon): void {
    // Solo mostrar si el balón tiene velocidad significativa y está en el aire
    if (balon.velocidad.lengthSq() < 5 || balon.posicion.y < 0.2) {
      this.marker.visible = false;
      return;
    }

    const impact = this.calculateImpactPoint(balon.posicion, balon.velocidad);
    if (impact) {
      this.marker.position.copy(impact);
      this.marker.position.y = 0.05;
      this.marker.visible = true;
      
      // Escalar según la altura para dar sensación de profundidad
      const scale = Math.max(0.5, 1 + balon.posicion.y * 0.1);
      this.marker.scale.set(scale, scale, 1);
    } else {
      this.marker.visible = false;
    }
  }

  private calculateImpactPoint(pos: THREE.Vector3, vel: THREE.Vector3): THREE.Vector3 | null {
    const g = 18; 
    const a = -0.5 * g;
    const b = vel.y;
    const c = pos.y;

    const discriminant = b * b - 4 * a * c;
    if (discriminant < 0) return null;

    const t = (-b - Math.sqrt(discriminant)) / (2 * a);
    if (t < 0) return null;

    return new THREE.Vector3(
      pos.x + vel.x * t,
      0,
      pos.z + vel.z * t
    );
  }
}
