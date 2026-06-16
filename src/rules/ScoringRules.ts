import { JugadorSimple } from "../entities/SimplePlayer";
import { Balon } from "../entities/Ball";
import { UMBRAL_ZONA_ANOTACION, estadoPuntuacion } from "../utilidades/GameState";

export type Anotador = "P1" | "P2";

export interface ResultadoGol {
  anotador: Anotador;
  puntos: number;
}

const ALTURA_TOQUE_AGUA = 0.4;

export function evaluateGoal(
  balon: Balon,
  _jugadorUno: JugadorSimple,
  _jugadorDos: JugadorSimple,
): ResultadoGol | null {
  if (balon.posicion.y > ALTURA_TOQUE_AGUA) return null;
  if (balon.velocidad.y > -0.5) return null;

  if (estadoPuntuacion.ultimoToqueDe === null) return null;

  const touchdown = evaluateTouchdown(balon);
  if (touchdown) return touchdown;

  if (balon.posicion.z === 0) return null;
  return {
    anotador: balon.posicion.z > 0 ? "P2" : "P1",
    puntos: 1,
  };
}

function evaluateTouchdown(balon: Balon): ResultadoGol | null {
  if (balon.velocidad.y > -5) return null;

  const enZonaP1 = balon.posicion.z >  UMBRAL_ZONA_ANOTACION;
  const enZonaP2 = balon.posicion.z < -UMBRAL_ZONA_ANOTACION;

  if (enZonaP1 && estadoPuntuacion.ultimoToqueDe === "P2") return { anotador: "P2", puntos: 3 };
  if (enZonaP2 && estadoPuntuacion.ultimoToqueDe === "P1") return { anotador: "P1", puntos: 3 };

  return null;
}
