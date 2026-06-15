import * as THREE from "three";
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { currentBounds } from "../utilidades/GameState";

export class Ball {
  model: THREE.Group | null = null;
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  radius: number = 0.35;
  private gravedad: number = 18;
  private flotabilidad: number = 32;
  private friccionAire: number = 0.99;
  private friccionAgua: number = 0.88;
  private nivelAgua: number = 0.0;
  private spinFactor: number = 3;

  constructor(scene: THREE.Scene) {
    const loader = new GLTFLoader();
    loader.load(
      '/assets/objects/tricolour_volleyball.glb',
      (glb) => {
        this.model = glb.scene;
        this.model.scale.set(100, 100, 100);
        this.model.position.copy(this.position);
        scene.add(this.model);
      }
    );

    this.position = new THREE.Vector3(-1.5, 6, 3);
    this.velocity = new THREE.Vector3(0, 2, 0.5);
  }

  update(dt: number): void {
    if (dt > 0.1) dt = 0.1;

    if (this.position.y < this.nivelAgua) {
      const profundidad = this.nivelAgua - this.position.y;
      this.velocity.y += this.flotabilidad * profundidad * dt;
      this.velocity.multiplyScalar(Math.pow(this.friccionAgua, dt * 60));
    } else {
      this.velocity.y -= this.gravedad * dt;
      this.velocity.multiplyScalar(Math.pow(this.friccionAire, dt * 60));
    }

    this.position.addScaledVector(this.velocity, dt);

    if (this.position.x + this.radius > currentBounds.maxX) {
      this.position.x = currentBounds.maxX - this.radius;
      this.velocity.x *= -0.75;
    }

    if (this.position.x - this.radius < currentBounds.minX) {
      this.position.x = currentBounds.minX + this.radius;
      this.velocity.x *= -0.75;
    }

    if (this.position.y - this.radius < currentBounds.minY) {
      this.position.y = currentBounds.minY + this.radius;
      this.velocity.y *= -0.4;
    }

    if (this.position.y + this.radius > currentBounds.maxY) {
      this.position.y = currentBounds.maxY - this.radius;
      this.velocity.y *= -0.5;
    }

    if (this.position.z + this.radius > currentBounds.maxZ) {
      this.position.z = currentBounds.maxZ - this.radius;
      this.velocity.z *= -0.75;
    }

    if (this.position.z - this.radius < currentBounds.minZ) {
      this.position.z = currentBounds.minZ + this.radius;
      this.velocity.z *= -0.75;
    }

    if (this.model) {
      this.model.position.copy(this.position);
      this.model.rotation.x += this.velocity.z * dt * this.spinFactor;
      this.model.rotation.z += this.velocity.x * dt * this.spinFactor;
    }
  }

  hit(from: THREE.Vector3, force: number): void {
    const dir = new THREE.Vector3()
      .copy(this.position)
      .sub(from)
      .normalize();
    dir.y = Math.max(0.8, Math.abs(dir.y) + 0.6);
    dir.normalize();
    this.velocity.copy(dir.multiplyScalar(force));
  }
}