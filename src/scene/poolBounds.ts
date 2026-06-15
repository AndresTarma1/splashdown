import * as THREE from "three";
import { limitesActuales } from "../utilidades/GameState";

const LIMITES_FALLBACK = {
  minX: -4.5,
  maxX: 4.5,
  minY: -2.5,
  maxY: 12,
  minZ: -6,
  maxZ: 6,
};

export function updateBoundsFromWater(modeloPiscina: THREE.Group): void {
  let mallaAgua: THREE.Mesh | null = null;

  modeloPiscina.traverse((child) => {
    if (child instanceof THREE.Mesh && child.name.toLowerCase().includes("water")) {
      mallaAgua = child;
    }
  });

  if (mallaAgua === null) {
    Object.assign(limitesActuales, LIMITES_FALLBACK);
    return;
  }

  const cajaAgua = new THREE.Box3().setFromObject(mallaAgua);
  const radioJugador = 0.32;
  const PROFUNDIDAD_PISCINA = 2.5;
  const superficieAgua = cajaAgua.max.y;
  const fondoPiscina = superficieAgua - PROFUNDIDAD_PISCINA;

  limitesActuales.minX = cajaAgua.min.x + radioJugador;
  limitesActuales.maxX = cajaAgua.max.x - radioJugador;
  limitesActuales.minY = Math.min(cajaAgua.min.y, fondoPiscina);
  limitesActuales.maxY = 12;
  limitesActuales.minZ = cajaAgua.min.z + radioJugador;
  limitesActuales.maxZ = cajaAgua.max.z - radioJugador;

  console.log("Limites del foso calculados:", {
    minX: limitesActuales.minX,
    maxX: limitesActuales.maxX,
    minY: limitesActuales.minY,
    minZ: limitesActuales.minZ,
    maxZ: limitesActuales.maxZ,
  });
}
