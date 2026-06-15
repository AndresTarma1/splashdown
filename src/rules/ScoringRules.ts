import { JugadorSimple } from "../entities/SimplePlayer";
import { Balon } from "../entities/Ball";
import { limitesActuales, UMBRAL_ZONA_ANOTACION } from "../utilidades/GameState";

export type Anotador = "P1" | "P2";

export interface ResultadoGol {
  anotador: Anotador;
  puntos: number;
}

export function evaluateGoal(
  balon: Balon,
  jugadorUno: JugadorSimple,
  jugadorDos: JugadorSimple,
): ResultadoGol | null {
  const golToqueSuelo = evaluatePoolFloorTouch(balon);
  if (golToqueSuelo) {
    return golToqueSuelo;
  }

  if (isTouchdownFor(balon, jugadorDos, UMBRAL_ZONA_ANOTACION)) {
    return { anotador: "P2", puntos: 3 };
  }

  if (isTouchdownFor(balon, jugadorUno, -UMBRAL_ZONA_ANOTACION)) {
    return { anotador: "P1", puntos: 3 };
  }

  return null;
}

function evaluatePoolFloorTouch(balon: Balon): ResultadoGol | null {
  if (balon.posicion.y - balon.radio > limitesActuales.minY + 0.15) {
    return null;
  }

  return {
    anotador: balon.posicion.z > 0 ? "P2" : "P1",
    puntos: 1,
  };
}

function isTouchdownFor(balon: Balon, jugador: JugadorSimple, zonaZ: number): boolean {
  const esZonaPositiva = zonaZ > 0;
  const balonEnZona = esZonaPositiva
    ? balon.posicion.z > zonaZ
    : balon.posicion.z < zonaZ;
  const jugadorEnZona = esZonaPositiva
    ? jugador.raiz.position.z > zonaZ
    : jugador.raiz.position.z < zonaZ;
  const jugadorEnAire = jugador.raiz.position.y > 0;

  return (
    balonEnZona &&
    jugadorEnZona &&
    jugadorEnAire &&
    balon.posicion.distanceTo(jugador.raiz.position) < 2.0
  );
}
