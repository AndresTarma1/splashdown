import * as THREE from "three";
import { Ball } from "../entities/Ball";
import { CharacterStats } from "../entities/CharacterTypes";

export type TouchPhase = "idle" | "reception" | "setup" | "spike";

export interface HitIntent {
  axisX: number;
  axisZ: number;
  camera?: THREE.PerspectiveCamera;
}

export interface PassContext {
  ball: Ball;
  playerPosition: THREE.Vector3;
  attackSign: number;
  touchCount: number;
  stats: CharacterStats;
  intent?: HitIntent;
}

export function getTouchPhase(touchCount: number): TouchPhase {
  if (touchCount === 0) return "idle";
  if (touchCount === 1) return "reception";
  if (touchCount === 2) return "setup";
  return "spike";
}

export function resolveBallHit(context: PassContext): boolean {
  const distance = context.playerPosition.distanceTo(context.ball.position);
  if (distance > context.stats.hitRange) {
    return false;
  }

  context.ball.velocity.copy(calculateHitVelocity(context));
  return true;
}

function calculateHitVelocity(context: PassContext): THREE.Vector3 {
  const moveDirection = getWorldMoveDirection(context.intent);
  const sideAim = clamp(moveDirection.x, -1, 1);
  const forwardAim = clamp(moveDirection.z, -1, 1);

  if (context.touchCount >= 2) {
    const dir = new THREE.Vector3(sideAim * 0.36, 0.34, context.attackSign);
    return dir.normalize().multiplyScalar(context.stats.spikeForce);
  }

  if (context.touchCount === 1) {
    const directedZ = Math.abs(forwardAim) > 0.2
      ? forwardAim * 0.45
      : -context.attackSign * 0.18;
    const dir = new THREE.Vector3(sideAim * 0.55, 1.08, directedZ);
    return dir.normalize().multiplyScalar(context.stats.setupForce);
  }

  const dir = new THREE.Vector3(sideAim * 0.24, 1.24, -context.attackSign * 0.24);
  return dir.normalize().multiplyScalar(context.stats.receptionForce);
}

function getWorldMoveDirection(intent?: HitIntent): THREE.Vector3 {
  if (!intent || (intent.axisX === 0 && intent.axisZ === 0)) {
    return new THREE.Vector3();
  }

  if (!intent.camera) {
    return new THREE.Vector3(intent.axisX, 0, intent.axisZ).normalize();
  }

  const forward = new THREE.Vector3();
  intent.camera.getWorldDirection(forward);
  forward.y = 0;
  if (forward.lengthSq() > 0) forward.normalize();

  const right = new THREE.Vector3()
    .crossVectors(forward, new THREE.Vector3(0, 1, 0))
    .normalize();

  return new THREE.Vector3()
    .addScaledVector(forward, -intent.axisZ)
    .addScaledVector(right, intent.axisX)
    .normalize();
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}
