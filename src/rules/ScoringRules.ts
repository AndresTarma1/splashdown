import { JugadorSimple } from "../entities/SimplePlayer";
import { Balon } from "../entities/Ball";
import { UMBRAL_ZONA_ANOTACION, estadoPuntuacion } from "../utilidades/GameState";

export type Anotador = "P1" | "P2";

export interface ResultadoGol {
  anotador: Anotador;
  puntos: number;
}

/**
 * Altura (centro del balon) por debajo de la cual se considera que toco el agua.
 * El agua esta en y=0; el balon tiene radio ~0.35, asi que y<=0.4 significa
 * que el fondo del balon ya esta tocando la superficie.
 */
const ALTURA_TOQUE_AGUA = 0.4;

/**
 * Evalua si hay un gol en el frame actual.
 *
 * Condicion de disparo: balon descendiendo (vel.y < -0.5) y tocando el agua (y <= 0.4).
 * Prioridad:
 *   1. Touchdown (3 pts): velocidad de bajada alta + cayo en la end zone rival.
 *   2. Toque de agua normal (1 pt): cualquier lugar del campo rival.
 *
 * Solo puntua si el balon fue tocado al menos una vez (ultimoToqueDe != null),
 * para evitar que el saque inicial cuente antes de que empiece el rally.
 */
export function evaluateGoal(
  balon: Balon,
  _jugadorUno: JugadorSimple,
  _jugadorDos: JugadorSimple,
): ResultadoGol | null {
  // El balon debe estar en la superficie del agua y descendiendo.
  if (balon.posicion.y > ALTURA_TOQUE_AGUA) return null;
  if (balon.velocidad.y > -0.5) return null;

  // Exigir al menos un toque para que no cuente el saque inicial libre.
  if (estadoPuntuacion.ultimoToqueDe === null) return null;

  // 1. Touchdown: spike potente en la end zone rival
  const touchdown = evaluateTouchdown(balon);
  if (touchdown) return touchdown;

  // 2. Toque de agua normal: el lado donde cayo pierde el punto.
  //    z > 0 = campo de P1  =>  P2 anota.
  //    z < 0 = campo de P2  =>  P1 anota.
  if (balon.posicion.z === 0) return null; // exactamente en la red, ignorar
  return {
    anotador: balon.posicion.z > 0 ? "P2" : "P1",
    puntos: 1,
  };
}

/**
 * Touchdown: balon que cae con fuerza en la end zone rival tras un spike del
 * equipo atacante correcto.  Vale 3 puntos.
 */
function evaluateTouchdown(balon: Balon): ResultadoGol | null {
  // Velocidad de bajada minima para que cuente como spike potente.
  if (balon.velocidad.y > -5) return null;

  const enZonaP1 = balon.posicion.z >  UMBRAL_ZONA_ANOTACION;  // end zone de P1 (z+)
  const enZonaP2 = balon.posicion.z < -UMBRAL_ZONA_ANOTACION;  // end zone de P2 (z-)

  if (enZonaP1 && estadoPuntuacion.ultimoToqueDe === "P2") return { anotador: "P2", puntos: 3 };
  if (enZonaP2 && estadoPuntuacion.ultimoToqueDe === "P1") return { anotador: "P1", puntos: 3 };

  return null;
}
