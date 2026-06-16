/**
 * Shared types for main menu, Game and EscenaPiscina.
 */

/** Pool width in world units (used by WaterSurface) */
export const ANCHO_PISCINA = 12;

/** Playable characters */
export type Personaje = "andres" | "yasser" | "esteban";

/** Game modes */
export type ModoJuego = "vs-ia" | "1v1";

/** Configuration chosen in the main menu */
export interface ConfigJuego {
  modo: ModoJuego;
  personajeP1: Personaje;
  personajeP2: Personaje;
}
