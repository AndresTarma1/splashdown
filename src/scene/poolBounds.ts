import * as THREE from "three";
import { limitesActuales, limitesDeck } from "../utilidades/GameState";

const LIMITES_FALLBACK = {
  minX: -4.5,
  maxX: 4.5,
  minY: -2.5,
  maxY: 12,
  minZ: -6,
  maxZ: 6,
};

const DECK_FALLBACK = {
  minX: -13.5,
  maxX: 12.5,
  minZ: -18,
  maxZ: 18,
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

/**
 * Calcula los limites del deck de piedra ("Stone Tiles") a partir del mesh
 * real del modelo, para que el jugador pueda correr por toda esa zona seca
 * (no solo un pequeno margen alrededor del agua como antes).
 */
export function updateDeckBoundsFromStoneTiles(modeloPiscina: THREE.Group): void {
  let mallaDeck: THREE.Mesh | null = null;

  modeloPiscina.traverse((child) => {
    if (child instanceof THREE.Mesh && child.name.toLowerCase().startsWith("stone ")) {
      mallaDeck = child;
    }
  });

  if (mallaDeck === null) {
    Object.assign(limitesDeck, DECK_FALLBACK);
    return;
  }

  const cajaDeck = new THREE.Box3().setFromObject(mallaDeck);
  const margenBorde = 0.4;

  limitesDeck.minX = cajaDeck.min.x + margenBorde;
  limitesDeck.maxX = cajaDeck.max.x - margenBorde;
  limitesDeck.minZ = cajaDeck.min.z + margenBorde;
  limitesDeck.maxZ = cajaDeck.max.z - margenBorde;

  console.log("Limites del deck (Stone Tiles) calculados:", { ...limitesDeck });
}
