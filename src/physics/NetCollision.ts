import * as THREE from "three";

const CAJA_RED = new THREE.Box3(
  new THREE.Vector3(-6.5, -0.9, -0.2),
  new THREE.Vector3(6.5, 1.5, 0.2),
);

export function resolverColisionRed(
  posBalon: THREE.Vector3,
  velBalon: THREE.Vector3,
  radio: number,
): boolean {
  if (posBalon.y > CAJA_RED.max.y + radio) {
    return false;
  }

  const cajaRedExpandida = new THREE.Box3(
    new THREE.Vector3(
      CAJA_RED.min.x - radio,
      CAJA_RED.min.y - radio,
      CAJA_RED.min.z - radio,
    ),
    new THREE.Vector3(
      CAJA_RED.max.x + radio,
      CAJA_RED.max.y + radio,
      CAJA_RED.max.z + radio,
    ),
  );

  if (!cajaRedExpandida.containsPoint(posBalon)) {
    return false;
  }

  velBalon.x *= -0.5;
  velBalon.z *= -0.5;
  return true;
}
