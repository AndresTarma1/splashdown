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
    velocidadMovimiento: 5.6,
    staminaMaxima: 70,
    drenajeStamina: 11.0,
    regeneracionStamina: 4.8,
    fuerzaSalto: 6.2,
    rangoGolpeo: 2.3,
    fuerzaRecepcion: 10.5,
    fuerzaColocacion: 12.5,
    fuerzaRemate: 18,
    enfriamientoTacleo: 2.3,
    duracionTacleo: 0.18,
    velocidadTacleo: 12,
    rangoTacleo: 1.5,
    aturdimientoTacleo: 0.8,
  },
  yasser: {
    id: "yasser",
    nombre: "Yasser",
    velocidadMovimiento: 3.0,
    staminaMaxima: 145,
    drenajeStamina: 5.0,
    regeneracionStamina: 4.0,
    fuerzaSalto: 3.8,
    rangoGolpeo: 2.0,
    fuerzaRecepcion: 13.0,
    fuerzaColocacion: 11.8,
    fuerzaRemate: 26,
    enfriamientoTacleo: 1.3,
    duracionTacleo: 0.32,
    velocidadTacleo: 9,
    rangoTacleo: 2.7,
    aturdimientoTacleo: 1.9,
  },
  esteban: {
    id: "esteban",
    nombre: "Esteban",
    velocidadMovimiento: 4.4,
    staminaMaxima: 105,
    drenajeStamina: 7.5,
    regeneracionStamina: 5.5,
    fuerzaSalto: 5.0,
    rangoGolpeo: 2.4,
    fuerzaRecepcion: 11.8,
    fuerzaColocacion: 15.0,
    fuerzaRemate: 21,
    enfriamientoTacleo: 1.85,
    duracionTacleo: 0.23,
    velocidadTacleo: 11,
    rangoTacleo: 2.0,
    aturdimientoTacleo: 1.2,
  },
};

export function obtenerEstadisticasPersonaje(idPersonaje: IdPersonaje): EstadisticasPersonaje {
  return ESTADISTICAS_PERSONAJE[idPersonaje];
}
