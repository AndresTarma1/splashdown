import * as THREE from "three";
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { limitesActuales } from "../utilidades/GameState";

export class Balon {
  modelo: THREE.Group | null = null;
  posicion: THREE.Vector3;
  velocidad: THREE.Vector3;
  radio: number = 0.35;
  private gravedad: number = 18;
  private flotabilidad: number = 32;
  private friccionAire: number = 0.99;
  private friccionAgua: number = 0.88;
  private nivelAgua: number = 0.0;
  private factorGiro: number = 3;

  constructor(escena: THREE.Scene) {
    const cargador = new GLTFLoader();
    cargador.load(
      '/assets/objects/tricolour_volleyball.glb',
      (glb) => {
        this.modelo = glb.scene;
        this.modelo.scale.set(100, 100, 100);
        this.modelo.position.copy(this.posicion);
        this.modelo.traverse((child) => {
          if (child instanceof THREE.Mesh) {
            child.castShadow = true;
            child.receiveShadow = true;
          }
        });
        escena.add(this.modelo);
      }
    );

    this.posicion = new THREE.Vector3(-1.5, 6, 3);
    this.velocidad = new THREE.Vector3(0, 2, 0.5);
  }

  update(dt: number): void {
    if (dt > 0.1) dt = 0.1;

    if (this.posicion.y < this.nivelAgua) {
      const profundidad = this.nivelAgua - this.posicion.y;
      this.velocidad.y += this.flotabilidad * profundidad * dt;
      this.velocidad.multiplyScalar(Math.pow(this.friccionAgua, dt * 60));
    } else {
      this.velocidad.y -= this.gravedad * dt;
      this.velocidad.multiplyScalar(Math.pow(this.friccionAire, dt * 60));
    }

    this.posicion.addScaledVector(this.velocidad, dt);

    if (this.posicion.x + this.radio > limitesActuales.maxX) {
      this.posicion.x = limitesActuales.maxX - this.radio;
      this.velocidad.x *= -0.75;
    }

    if (this.posicion.x - this.radio < limitesActuales.minX) {
      this.posicion.x = limitesActuales.minX + this.radio;
      this.velocidad.x *= -0.75;
    }

    if (this.posicion.y - this.radio < limitesActuales.minY) {
      this.posicion.y = limitesActuales.minY + this.radio;
      this.velocidad.y *= -0.4;
    }

    if (this.posicion.y + this.radio > limitesActuales.maxY) {
      this.posicion.y = limitesActuales.maxY - this.radio;
      this.velocidad.y *= -0.5;
    }

    if (this.posicion.z + this.radio > limitesActuales.maxZ) {
      this.posicion.z = limitesActuales.maxZ - this.radio;
      this.velocidad.z *= -0.75;
    }

    if (this.posicion.z - this.radio < limitesActuales.minZ) {
      this.posicion.z = limitesActuales.minZ + this.radio;
      this.velocidad.z *= -0.75;
    }

    if (this.modelo) {
      this.modelo.position.copy(this.posicion);
      this.modelo.rotation.x += this.velocidad.z * dt * this.factorGiro;
      this.modelo.rotation.z += this.velocidad.x * dt * this.factorGiro;
    }
  }

  hit(desde: THREE.Vector3, fuerza: number): void {
    const dir = new THREE.Vector3()
      .copy(this.posicion)
      .sub(desde)
      .normalize();
    dir.y = Math.max(0.8, Math.abs(dir.y) + 0.6);
    dir.normalize();
    this.velocidad.copy(dir.multiplyScalar(fuerza));
  }
}
