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
  private readonly hitRange = 2.0; // Rango más generoso para un control perfecto
  private readonly hitForce = 12;
  private readonly spikeForce = 22;

  // Propiedades de Tacleo y Aturdimiento
  stunTimer = 0;
  tackleCooldown = 0;
  tackleActiveTimer = 0;
  tackleDashDir = new THREE.Vector3();
  private readonly bodyColor: number;

  constructor(options: SimplePlayerOptions) {
    this.playerIndex = options.playerIndex ?? 0;
    this.label = this.playerIndex === 0 ? 'P1' : 'P2';
    this.startX = options.startX;
    this.startZ = options.startZ;
    this.maxStamina = options.maxStamina ?? 100;
    this.currentStamina = this.maxStamina;
    this.attackSign = options.attackSign ?? (options.startZ > 0 ? -1 : 1);
    this.bodyColor = options.bodyColor;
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

  tryTackle(axisX: number, axisZ: number, camera?: THREE.PerspectiveCamera): boolean {
    if (this.tackleCooldown > 0 || this.stunTimer > 0 || this.tackleActiveTimer > 0) return false;

    this.tackleCooldown = 1.8; // Cooldown de tacleo
    this.tackleActiveTimer = 0.22; // Duración del Dash

    // Calcular dirección del dash
    let dashDir = new THREE.Vector3();
    if (camera && (axisX !== 0 || axisZ !== 0)) {
      const forward = new THREE.Vector3();
      camera.getWorldDirection(forward);
      forward.y = 0;
      forward.normalize();
      const right = new THREE.Vector3().crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();
      dashDir.addScaledVector(forward, -axisZ).addScaledVector(right, axisX).normalize();
    } else {
      dashDir.set(axisX, 0, axisZ);
    }

    if (dashDir.lengthSq() === 0) {
      dashDir.set(0, 0, this.attackSign);
    }
    dashDir.normalize();
    this.tackleDashDir.copy(dashDir);

    return true;
  }

  update(dt: number, axisX: number, axisZ: number, jumpPressed: boolean, camera?: THREE.PerspectiveCamera): void {
    if (dt > 0.1) dt = 0.1;

    // Actualizar temporizadores
    if (this.stunTimer > 0) {
      this.stunTimer -= dt;
      (this.body.material as THREE.MeshStandardMaterial).color.setHex(0x555555); // Gris cuando está aturdido
      // No se puede mover
      this.applyFrictionAndGravity(dt);
      return;
    }

    if (this.tackleCooldown > 0) {
      this.tackleCooldown -= dt;
    }

    const estaBajoAgua = this.root.position.y < this.nivelAgua;

    if (this.tackleActiveTimer > 0) {
      this.tackleActiveTimer -= dt;
      (this.body.material as THREE.MeshStandardMaterial).color.setHex(0xffaa00); // Color naranja/amarillo de tacleo
      
      // Mover al jugador rápido en la dirección del dash
      const tackleSpeed = 16.0;
      this.root.position.addScaledVector(this.tackleDashDir, tackleSpeed * dt);
      this.clampToBounds();
      this.applyFrictionAndGravity(dt);
      return;
    }

    // Restaurar color normal
    (this.body.material as THREE.MeshStandardMaterial).color.setHex(this.bodyColor);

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

    this.clampToBounds();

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

  private applyFrictionAndGravity(dt: number): void {
    const estaBajoAgua = this.root.position.y < this.nivelAgua;
    if (estaBajoAgua) {
      const profundidad = this.nivelAgua - this.root.position.y;
      this.verticalVelocity += (this.flotabilidad * profundidad - this.gravity * 0.4) * dt;
      this.verticalVelocity *= Math.pow(this.friccionAgua, dt * 60);
    } else {
      this.verticalVelocity -= this.gravity * dt;
      this.verticalVelocity *= Math.pow(this.friccionAire, dt * 60);
    }
    this.root.position.y += this.verticalVelocity * dt;
    if (this.root.position.y <= currentBounds.minY) {
      this.root.position.y = currentBounds.minY;
      this.verticalVelocity = Math.max(0, this.verticalVelocity);
    }
  }

  private clampToBounds(): void {
    if (this.root.position.x < currentBounds.minX) this.root.position.x = currentBounds.minX;
    if (this.root.position.x > currentBounds.maxX) this.root.position.x = currentBounds.maxX;
    if (this.root.position.z < currentBounds.minZ) this.root.position.z = currentBounds.minZ;
    if (this.root.position.z > currentBounds.maxZ) this.root.position.z = currentBounds.maxZ;
  }

  get touchPhase(): TouchPhase {
    if (this.touchCount === 0) return 'idle';
    if (this.touchCount === 1) return 'reception';
    if (this.touchCount === 2) return 'setup';
    return 'spike';
  }

  tryHitBall(ball: Ball): boolean {
    const dist = this.root.position.distanceTo(ball.position);
    if (dist > (this.playerIndex === 0 ? this.hitRange * 1.25 : this.hitRange)) return false;

    if (this.touchCount >= 2) {
      // Remate (Spike): Hacia el campo rival
      const dir = new THREE.Vector3(0, 0.4, this.attackSign);
      dir.normalize();
      ball.velocity.copy(dir.multiplyScalar(this.spikeForce));
    } else {
      // Recepción / Colocación: El balón va hacia arriba y ligeramente hacia el propio campo para poder controlarlo
      const dir = new THREE.Vector3(0, 1.2, -this.attackSign * 0.2);
      dir.normalize();
      ball.velocity.copy(dir.multiplyScalar(this.hitForce));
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