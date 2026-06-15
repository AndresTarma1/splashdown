import * as THREE from "three";

const NET_BOX = new THREE.Box3(
  new THREE.Vector3(-6.5, -0.9, -0.2),
  new THREE.Vector3(6.5, 1.5, 0.2),
);

export function resolveNetCollision(
  ballPos: THREE.Vector3,
  ballVel: THREE.Vector3,
  radius: number,
): boolean {
  if (ballPos.y > NET_BOX.max.y + radius) {
    return false;
  }

  const expandedNetBox = new THREE.Box3(
    new THREE.Vector3(
      NET_BOX.min.x - radius,
      NET_BOX.min.y - radius,
      NET_BOX.min.z - radius,
    ),
    new THREE.Vector3(
      NET_BOX.max.x + radius,
      NET_BOX.max.y + radius,
      NET_BOX.max.z + radius,
    ),
  );

  if (!expandedNetBox.containsPoint(ballPos)) {
    return false;
  }

  ballVel.x *= -0.5;
  ballVel.z *= -0.5;
  return true;
}
