export type IdPersonaje = "andres" | "yasser" | "esteban";

export interface EstadisticasPersonaje {
  id: IdPersonaje;
  nombre: string;
  velocidadMovimiento: number;
  staminaMaxima: number;
  drenajeStamina: number;
  regeneracionStamina: number;
  fuerzaSalto: number;
  rangoGolpeo: number;
  fuerzaRecepcion: number;
  fuerzaColocacion: number;
  fuerzaRemate: number;
  enfriamientoTacleo: number;
  duracionTacleo: number;
  velocidadTacleo: number;
  rangoTacleo: number;
  aturdimientoTacleo: number;
}

export const ESTADISTICAS_PERSONAJE: Record<IdPersonaje, EstadisticasPersonaje> = {
  andres: {
    id: "andres",
    nombre: "Andres",
    velocidadMovimiento: 7.2,
    staminaMaxima: 80,
    drenajeStamina: 9.5,
    regeneracionStamina: 5.2,
    fuerzaSalto: 13.2,
    rangoGolpeo: 2.35,
    fuerzaRecepcion: 11.5,
    fuerzaColocacion: 13.2,
    fuerzaRemate: 21,
    enfriamientoTacleo: 2.0,
    duracionTacleo: 0.2,
    velocidadTacleo: 15,
    rangoTacleo: 1.75,
    aturdimientoTacleo: 1.0,
  },
  yasser: {
    id: "yasser",
    nombre: "Yasser",
    velocidadMovimiento: 5.2,
    staminaMaxima: 125,
    drenajeStamina: 6.5,
    regeneracionStamina: 4.2,
    fuerzaSalto: 11.2,
    rangoGolpeo: 2.05,
    fuerzaRecepcion: 12,
    fuerzaColocacion: 12.6,
    fuerzaRemate: 23,
    enfriamientoTacleo: 1.65,
    duracionTacleo: 0.28,
    velocidadTacleo: 17,
    rangoTacleo: 2.35,
    aturdimientoTacleo: 1.45,
  },
  esteban: {
    id: "esteban",
    nombre: "Esteban",
    velocidadMovimiento: 6.3,
    staminaMaxima: 105,
    drenajeStamina: 7.7,
    regeneracionStamina: 4.6,
    fuerzaSalto: 12.4,
    rangoGolpeo: 2.2,
    fuerzaRecepcion: 11.8,
    fuerzaColocacion: 13.8,
    fuerzaRemate: 22,
    enfriamientoTacleo: 1.85,
    duracionTacleo: 0.23,
    velocidadTacleo: 16,
    rangoTacleo: 2.0,
    aturdimientoTacleo: 1.2,
  },
};

export function obtenerEstadisticasPersonaje(idPersonaje: IdPersonaje): EstadisticasPersonaje {
  return ESTADISTICAS_PERSONAJE[idPersonaje];
}
