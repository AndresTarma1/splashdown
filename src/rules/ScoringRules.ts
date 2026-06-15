import { SimplePlayer } from "../entities/SimplePlayer";
import { Ball } from "../entities/Ball";
import { currentBounds, END_ZONE_THRESHOLD } from "../utilidades/GameState";

export type Scorer = "P1" | "P2";

export interface GoalResult {
  scorer: Scorer;
  points: number;
}

export function evaluateGoal(
  ball: Ball,
  playerOne: SimplePlayer,
  playerTwo: SimplePlayer,
): GoalResult | null {
  const floorTouchGoal = evaluatePoolFloorTouch(ball);
  if (floorTouchGoal) {
    return floorTouchGoal;
  }

  if (isTouchdownFor(ball, playerTwo, END_ZONE_THRESHOLD)) {
    return { scorer: "P2", points: 3 };
  }

  if (isTouchdownFor(ball, playerOne, -END_ZONE_THRESHOLD)) {
    return { scorer: "P1", points: 3 };
  }

  return null;
}

function evaluatePoolFloorTouch(ball: Ball): GoalResult | null {
  if (ball.position.y - ball.radius > currentBounds.minY + 0.15) {
    return null;
  }

  return {
    scorer: ball.position.z > 0 ? "P2" : "P1",
    points: 1,
  };
}

function isTouchdownFor(ball: Ball, player: SimplePlayer, zoneZ: number): boolean {
  const isPositiveZone = zoneZ > 0;
  const ballInZone = isPositiveZone
    ? ball.position.z > zoneZ
    : ball.position.z < zoneZ;
  const playerInZone = isPositiveZone
    ? player.root.position.z > zoneZ
    : player.root.position.z < zoneZ;
  const playerInAir = player.root.position.y > 0;

  return (
    ballInZone &&
    playerInZone &&
    playerInAir &&
    ball.position.distanceTo(player.root.position) < 2.0
  );
}
