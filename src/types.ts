
export const ANCHO_PISCINA = 12;

export type Personaje = "andres" | "yasser" | "esteban";

export type ModoJuego = "vs-ia" | "1v1";

export interface ConfigJuego {
  modo: ModoJuego;
  personajeP1: Personaje;
  personajeP2: Personaje;
}
