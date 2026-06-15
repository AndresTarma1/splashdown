import * as THREE from "three";
import { SimplePlayer } from "./SimplePlayer";
import { Ball } from "./Ball";

export class NpcController {
  private player: SimplePlayer;
  private targetHome: THREE.Vector3;
  private reactionDelay = 0.08; // Reacción rápida para mayor competitividad
  private reactionTimer = 0.08;
  private lastDecision = { axisX: 0, axisZ: 0, jump: false, hit: false, tackle: false };

  constructor(player: SimplePlayer) {
    this.player = player;
    this.targetHome = new THREE.Vector3(player.startX, player.root.position.y, player.startZ);
  }

  update(dt: number, ball: Ball, opponent: SimplePlayer): { axisX: number; axisZ: number; jump: boolean; hit: boolean; tackle: boolean } {
    this.reactionTimer += dt;
    if (this.reactionTimer >= this.reactionDelay) {
      this.reactionTimer = 0;
      this.lastDecision = this.makeDecision(ball, opponent);
    }
    return this.lastDecision;
  }

  private makeDecision(ball: Ball, opponent: SimplePlayer): { axisX: number; axisZ: number; jump: boolean; hit: boolean; tackle: boolean } {
    let axisX = 0;
    let axisZ = 0;
    let jump = false;
    let hit = false;
    let tackle = false;

    const npcPos = this.player.root.position;
    const ballPos = ball.position;

    // ¿El balón está en el campo del NPC (Z < 0)?
    const ballOnNpcSide = ballPos.z < 0;

    // Evaluar si taclear
    const opponentPos = opponent.root.position;
    const oppDistToBall = opponentPos.distanceTo(ballPos);
    const npcDistToOpp = npcPos.distanceTo(opponentPos);

    if (oppDistToBall < 2.5 && ballOnNpcSide && npcDistToOpp < 3.5 && this.player.tackleCooldown <= 0) {
      tackle = Math.random() < 0.75;
    }

    if (ballOnNpcSide) {
      // MODO OFENSIVO: Perseguir activamente el balón
      const dirX = ballPos.x - npcPos.x;
      const dirZ = ballPos.z - npcPos.z;

      if (Math.abs(dirX) > 0.15) {
        axisX = dirX > 0 ? 1 : -1;
      }
      if (Math.abs(dirZ) > 0.15) {
        axisZ = dirZ > 0 ? 1 : -1;
      }

      // Saltar si el balón está alto y estamos cerca horizontalmente
      const horizontalDistSq = dirX * dirX + dirZ * dirZ;
      if (ballPos.y > 1.2 && npcPos.y < 0.2 && horizontalDistSq < 2.0) {
        jump = Math.random() < 0.85; // Alta probabilidad de saltar para remates/bloqueos
      }

      // Intentar golpear si está en rango
      const distance = npcPos.distanceTo(ballPos);
      if (distance < 2.5) {
        hit = true;
      }
    } else {
      // MODO DEFENSIVO: Posicionarse cerca de la red (Z = -1.5) alineado con la X del balón para intentar bloquear
      const targetZ = -1.5;
      const dirX = ballPos.x - npcPos.x;
      const dirZ = targetZ - npcPos.z;

      if (Math.abs(dirX) > 0.2) {
        axisX = dirX > 0 ? 1 : -1;
      }
      if (Math.abs(dirZ) > 0.2) {
        axisZ = dirZ > 0 ? 1 : -1;
      }

      // Si el balón se acerca a la red y viene alto, prepararse para saltar y bloquear
      if (ballPos.z > -2.0 && ballPos.y > 1.0 && npcPos.y < 0.2 && Math.abs(dirX) < 1.5) {
        jump = Math.random() < 0.7;
      }
    }

    return { axisX, axisZ, jump, hit, tackle };
  }
}
