import * as THREE from "three";
import { currentBounds } from "../utilidades/GameState";

const FALLBACK_BOUNDS = {
  minX: -4.5,
  maxX: 4.5,
  minY: -2.5,
  maxY: 12,
  minZ: -6,
  maxZ: 6,
};

export function updateBoundsFromPoolWater(poolModel: THREE.Group): void {
  let waterMesh: THREE.Mesh | null = null;

  poolModel.traverse((child) => {
    if (child instanceof THREE.Mesh && child.name.toLowerCase().includes("water")) {
      waterMesh = child;
    }
  });

  if (waterMesh === null) {
    Object.assign(currentBounds, FALLBACK_BOUNDS);
    return;
  }

  const waterBox = new THREE.Box3().setFromObject(waterMesh);
  const playerRadius = 0.32;

  currentBounds.minX = waterBox.min.x + playerRadius;
  currentBounds.maxX = waterBox.max.x - playerRadius;
  currentBounds.minY = waterBox.min.y;
  currentBounds.maxY = 12;
  currentBounds.minZ = waterBox.min.z + playerRadius;
  currentBounds.maxZ = waterBox.max.z - playerRadius;

  console.log("Limites del foso calculados:", {
    minX: currentBounds.minX,
    maxX: currentBounds.maxX,
    minY: currentBounds.minY,
    minZ: currentBounds.minZ,
    maxZ: currentBounds.maxZ,
  });
}
