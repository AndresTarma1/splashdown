import * as THREE from "three";
import { InputManager } from "../InputManager";
import { POOL_WIDTH } from "../types";

export interface SimplePlayerOptions {
  startX: number;
  bodyColor: number;
  accentColor: number;
  controllable: boolean;
}

export class SimplePlayer {
  readonly root: THREE.Group;
  private readonly body: THREE.Mesh;
  private readonly groundY: number;
  private readonly moveSpeed = 5.5;
  private readonly jumpForce = 7.5;
  private readonly gravity = 18;
  private readonly controllable: boolean;
  private verticalVelocity = 0;

  constructor(options: SimplePlayerOptions) {
    this.controllable = options.controllable;
    this.root = new THREE.Group();
    this.root.name = options.controllable ? "PlayerOne" : "PlayerTwo";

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

    this.root.position.set(options.startX, 1.2, 0);
    this.groundY = this.root.position.y;
  }

  update(dt: number, input: InputManager): void {
    if (!this.controllable) {
      this.root.rotation.y = 0;
      return;
    }

    const moveAxis = input.getMoveAxis();
    this.root.position.x += moveAxis * this.moveSpeed * dt;
    this.root.position.x = THREE.MathUtils.clamp(
      this.root.position.x,
      -(POOL_WIDTH / 2) + 1,
      (POOL_WIDTH / 2) - 1,
    );

    if (input.consumeJumpPressed() && this.isOnGround()) {
      this.verticalVelocity = this.jumpForce;
    }

    this.verticalVelocity -= this.gravity * dt;
    this.root.position.y += this.verticalVelocity * dt;

    if (this.root.position.y <= this.groundY) {
      this.root.position.y = this.groundY;
      this.verticalVelocity = 0;
    }

    this.root.rotation.y = moveAxis * -0.18;
  }

  private isOnGround(): boolean {
    return Math.abs(this.root.position.y - this.groundY) < 0.001;
  }
}
