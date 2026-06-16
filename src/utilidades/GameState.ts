export interface LimitesEscenario {
    minX: number;
    maxX: number;
    minY: number;
    maxY: number;
    minZ: number;
    maxZ: number;
}

export interface EstadoPuntuacion {
    p1: number;
    p2: number;
    ultimoToqueDe: 'P1' | 'P2' | null;
    ganador: 'P1' | 'P2' | null;
}

/** Limites horizontales del area transitable "en seco" (deck de piedra alrededor de la piscina). */
export interface LimitesDeck {
    minX: number;
    maxX: number;
    minZ: number;
    maxZ: number;
}

export const limitesActuales: LimitesEscenario = { minX: -10, maxX: 10, minY: -3, maxY: 10, minZ: -6, maxZ: 6 };

// Valores por defecto antes de calcular el bounding box real del mesh "Stone Tiles"
// (ver poolBounds.ts -> updateDeckBoundsFromStoneTiles).
export const limitesDeck: LimitesDeck = { minX: -13.5, maxX: 12.5, minZ: -18, maxZ: 18 };
export const UMBRAL_ZONA_ANOTACION = 4.8;
export const PUNTUACION_VICTORIA = 5;

export const estadoPuntuacion: EstadoPuntuacion = {
  p1: 0,
  p2: 0,
  ultimoToqueDe: null,
  ganador: null,
};
