import * as THREE from "three";
import { currentBounds } from "../utilidades/GameState";
import { Ball } from "./Ball";

export interface SimplePlayerOptions {
  startX: number;
  startZ: number;
  bodyColor: number;
  accentColor: number;
  playerIndex?: number;
  maxStamina?: number;
  attackSign?: number;
}

export type TouchPhase = 'idle' | 'reception' | 'setup' | 'spike';

export class SimplePlayer {
  readonly root: THREE.Group;
  readonly playerIndex: number;
  readonly label: 'P1' | 'P2';
  readonly startX: number;
  readonly startZ: number;
  private readonly body: THREE.Mesh;
  private readonly moveSpeed = 6.0;
  private readonly jumpForce = 12.0;
  private readonly gravity = 18;
  private verticalVelocity = 0;
  private readonly nivelAgua = 0.0;
  private readonly flotabilidad = 22;
  private readonly friccionAgua = 0.85;
  private readonly friccionAire = 0.99;

  readonly maxStamina: number;
  currentStamina: number;
  touchCount: number = 0;
  attackSign: number = 1;
  private readonly staminaDrain = 8;
  private readonly staminaRegen = 4;
  private readonly lowStaminaMultiplier = 0.4;
  private readonly hitRange = 1.2;
  private readonly hitForce = 14;
  private readonly spikeForce = 20;

  constructor(options: SimplePlayerOptions) {
    this.playerIndex = options.playerIndex ?? 0;
    this.label = this.playerIndex === 0 ? 'P1' : 'P2';
    this.startX = options.startX;
    this.startZ = options.startZ;
    this.maxStamina = options.maxStamina ?? 100;
    this.currentStamina = this.maxStamina;
    this.attackSign = options.attackSign ?? (options.startZ > 0 ? -1 : 1);
    this.root = new THREE.Group();
    this.root.name = this.playerIndex === 0 ? "PlayerOne" : "PlayerTwo";

    const bodyGeometry = new THREE.CapsuleGeometry(0.32, 0.9, 4, 8);
    const bodyMaterial = new THREE.MeshStandardMaterial({
      color: options.bodyColor,
      roughness: 0.45,
      metalness: 0.0,
    });
    this.body = new THREE.Mesh(bodyGeometry, bodyMaterial);
    this.body.castShadow = true;
    this.body.receiveShadow = true;
    this.root.add(this.body);

    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 16, 16),
      new THREE.MeshStandardMaterial({ color: options.accentColor, roughness: 0.55 }),
    );
    head.position.set(0, 0.8, 0);
    head.castShadow = true;
    head.receiveShadow = true;
    this.root.add(head);

    const arm = new THREE.Mesh(
      new THREE.BoxGeometry(0.8, 0.12, 0.12),
      new THREE.MeshStandardMaterial({ color: options.bodyColor, roughness: 0.5 }),
    );
    arm.position.set(0, 0.1, 0);
    arm.castShadow = true;
    arm.receiveShadow = true;
    this.root.add(arm);

    this.root.position.set(options.startX, -1.0, options.startZ);
  }

  update(dt: number, axisX: number, axisZ: number, jumpPressed: boolean, camera?: THREE.PerspectiveCamera): void {
    if (dt > 0.1) dt = 0.1;

    const estaBajoAgua = this.root.position.y < this.nivelAgua;
    const seMueve = axisX !== 0 || axisZ !== 0;

    if (estaBajoAgua && seMueve) {
      this.currentStamina = Math.max(0, this.currentStamina - this.staminaDrain * dt);
    } else {
      this.currentStamina = Math.min(this.maxStamina, this.currentStamina + this.staminaRegen * dt);
    }

    const staminaFactor = this.currentStamina <= 0 ? this.lowStaminaMultiplier : 1;
    const velocidadActual = (estaBajoAgua ? this.moveSpeed * 0.75 : this.moveSpeed) * staminaFactor;

    if (camera) {
      const forward = new THREE.Vector3();
      camera.getWorldDirection(forward);
      forward.y = 0;
      if (forward.lengthSq() > 0) forward.normalize();

      const right = new THREE.Vector3();
      right.crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();

      const moveDir = new THREE.Vector3()
        .addScaledVector(forward, -axisZ)
        .addScaledVector(right, axisX);
      if (moveDir.lengthSq() > 0) moveDir.normalize();

      this.root.position.addScaledVector(moveDir, velocidadActual * dt);
    } else {
      this.root.position.x += axisX * velocidadActual * dt;
      this.root.position.z += axisZ * velocidadActual * dt;
    }

    if (this.root.position.x < currentBounds.minX) this.root.position.x = currentBounds.minX;
    if (this.root.position.x > currentBounds.maxX) this.root.position.x = currentBounds.maxX;
    if (this.root.position.z < currentBounds.minZ) this.root.position.z = currentBounds.minZ;
    if (this.root.position.z > currentBounds.maxZ) this.root.position.z = currentBounds.maxZ;

    if (estaBajoAgua) {
      const profundidad = this.nivelAgua - this.root.position.y;
      this.verticalVelocity += (this.flotabilidad * profundidad - this.gravity * 0.4) * dt;
      this.verticalVelocity *= Math.pow(this.friccionAgua, dt * 60);
    } else {
      this.verticalVelocity -= this.gravity * dt;
      this.verticalVelocity *= Math.pow(this.friccionAire, dt * 60);
    }

    if (jumpPressed) {
      if (estaBajoAgua || this.isOnPoolFloor()) {
        this.verticalVelocity = this.jumpForce;
      }
    }

    this.root.position.y += this.verticalVelocity * dt;

    if (this.root.position.y <= currentBounds.minY) {
      this.root.position.y = currentBounds.minY;
      this.verticalVelocity = Math.max(0, this.verticalVelocity);
    }

    if (seMueve && camera) {
      const forward = new THREE.Vector3();
      camera.getWorldDirection(forward);
      forward.y = 0;
      if (forward.lengthSq() > 0) forward.normalize();
      const right = new THREE.Vector3();
      right.crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();
      const lookDir = new THREE.Vector3()
        .addScaledVector(forward, -axisZ)
        .addScaledVector(right, axisX);
      if (lookDir.lengthSq() > 0) {
        this.root.rotation.y = Math.atan2(lookDir.x, lookDir.z);
      }
    }
  }

  get touchPhase(): TouchPhase {
    if (this.touchCount === 0) return 'idle';
    if (this.touchCount === 1) return 'reception';
    if (this.touchCount === 2) return 'setup';
    return 'spike';
  }

  tryHitBall(ball: Ball): boolean {
    const dist = this.root.position.distanceTo(ball.position);
    if (dist > this.hitRange) return false;

    if (this.touchCount >= 2) {
      const dir = new THREE.Vector3(0, 0.6, this.attackSign);
      dir.normalize();
      ball.velocity.copy(dir.multiplyScalar(this.spikeForce));
    } else {
      ball.hit(this.root.position, this.hitForce);
    }

    this.touchCount++;
    return true;
  }

  resetTouches(): void {
    this.touchCount = 0;
  }

  resetForGoal(): void {
    this.root.position.set(this.startX, -1.0, this.startZ);
    this.verticalVelocity = 0;
    this.touchCount = 0;
    this.currentStamina = this.maxStamina;
  }

  get staminaPercent(): number {
    return this.currentStamina / this.maxStamina;
  }

  private isOnPoolFloor(): boolean {
    return Math.abs(this.root.position.y - currentBounds.minY) < 0.05;
  }
}