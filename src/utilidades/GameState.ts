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

export const limitesActuales: LimitesEscenario = { minX: -10, maxX: 10, minY: -3, maxY: 10, minZ: -6, maxZ: 6 };
export const UMBRAL_ZONA_ANOTACION = 4.8;
export const PUNTUACION_VICTORIA = 5;

export const estadoPuntuacion: EstadoPuntuacion = {
  p1: 0,
  p2: 0,
  ultimoToqueDe: null,
  ganador: null,
};
