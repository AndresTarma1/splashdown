import * as THREE from "three";
import { SimplePlayer } from "../entities/SimplePlayer";
import { Ball } from "../entities/Ball";
import { scoreState } from "../utilidades/GameState";
import { Scorer } from "./ScoringRules";

export class TackleSystem {
  private p1TackledSuccessfully = false;
  private p2TackledSuccessfully = false;

  startTackle(
    player: SimplePlayer,
    axisX: number,
    axisZ: number,
    label: Scorer,
    camera: THREE.PerspectiveCamera,
  ): void {
    if (!player.tryTackle(axisX, axisZ, camera)) {
      return;
    }

    this.setSuccess(label, false);
  }

  resolve(
    ball: Ball,
    playerOne: SimplePlayer,
    playerTwo: SimplePlayer,
    wasP1Tackling: boolean,
    wasP2Tackling: boolean,
  ): void {
    this.resolveSingleTackle({
      ball,
      attacker: playerOne,
      defender: playerTwo,
      wasTackling: wasP1Tackling,
      label: "P1",
      failBallZ: 5.0,
    });

    this.resolveSingleTackle({
      ball,
      attacker: playerTwo,
      defender: playerOne,
      wasTackling: wasP2Tackling,
      label: "P2",
      failBallZ: -5.0,
    });
  }

  private resolveSingleTackle(options: {
    ball: Ball;
    attacker: SimplePlayer;
    defender: SimplePlayer;
    wasTackling: boolean;
    label: Scorer;
    failBallZ: number;
  }): void {
    const isTackling = options.attacker.tackleActiveTimer > 0;
    if (isTackling && this.isSuccessful(options.ball, options.attacker, options.defender)) {
      options.defender.stunTimer = 1.2;
      options.ball.velocity.set(0, 5, -options.attacker.attackSign * 14);
      options.attacker.tackleActiveTimer = 0;
      this.setSuccess(options.label, true);
      scoreState.lastTouchBy = options.label;
      options.defender.resetTouches();
      return;
    }

    if (options.wasTackling && !isTackling && !this.getSuccess(options.label)) {
      options.ball.position.set(0, 4, options.failBallZ);
      options.ball.velocity.set(0, 1, 0);
      this.setSuccess(options.label, false);
    }
  }

  private isSuccessful(ball: Ball, attacker: SimplePlayer, defender: SimplePlayer): boolean {
    const playerDistance = attacker.root.position.distanceTo(defender.root.position);
    const defenderBallDistance = defender.root.position.distanceTo(ball.position);
    return playerDistance < 2.0 && defenderBallDistance < 2.5;
  }

  private getSuccess(label: Scorer): boolean {
    return label === "P1" ? this.p1TackledSuccessfully : this.p2TackledSuccessfully;
  }

  private setSuccess(label: Scorer, value: boolean): void {
    if (label === "P1") {
      this.p1TackledSuccessfully = value;
    } else {
      this.p2TackledSuccessfully = value;
    }
  }
}
