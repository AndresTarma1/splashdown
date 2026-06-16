import * as THREE from "three";
import { Balon } from "../entities/Ball";
import { EstadisticasPersonaje } from "../entities/CharacterTypes";

export type FaseToque = "idle" | "reception" | "setup" | "spike";

export interface IntencionGolpe {
  ejeX: number;
  ejeZ: number;
  direccionJugador?: THREE.Vector3;
}

export interface ContextoPase {
  balon: Balon;
  posicionJugador: THREE.Vector3;
  signoAtaque: number;
  contadorToques: number;
  estadisticas: EstadisticasPersonaje;
  intencion?: IntencionGolpe;
}

const GRAVEDAD     = 18;
const SEMICANCHA   = 5.5;
const ANCHO_CANCHA = 4.5;
const ALTURA_RED   = 1.5 + 0.35; // CAJA_RED.max.y + radio balon

export function calcularVelocidadParabolica(
  inicio: THREE.Vector3,
  fin: THREE.Vector3,
  alturaArco: number,
): THREE.Vector3 {
  const dx = fin.x - inicio.x;
  const dz = fin.z - inicio.z;

  const yMax   = Math.max(inicio.y, fin.y) + alturaArco;
  const h1     = Math.max(0.1, yMax - inicio.y);
  const h2     = Math.max(0.1, yMax - fin.y);
  const t1     = Math.sqrt((2 * h1) / GRAVEDAD);
  const t2     = Math.sqrt((2 * h2) / GRAVEDAD);
  const tTotal = t1 + t2;

  if (tTotal <= 0) return new THREE.Vector3(0, 5, 0);
  return new THREE.Vector3(dx / tTotal, GRAVEDAD * t1, dz / tTotal);
}

// ---------------------------------------------------------------------------
// Recepcion: primer toque
// ---------------------------------------------------------------------------

export function resolveRecepcion(context: ContextoPase): boolean {
  const dist = context.posicionJugador.distanceTo(context.balon.posicion);
  if (dist > context.estadisticas.rangoGolpeo) return false;

  const target = new THREE.Vector3(
    context.posicionJugador.x * 0.5,
    0,
    context.posicionJugador.z * 0.3,
  );

  const dirInput = getAimDir(context);
  target.addScaledVector(dirInput, 5.0);

  if (context.posicionJugador.z > 0) target.z = Math.max(0.3, target.z);
  else                                target.z = Math.min(-0.3, target.z);

  context.balon.velocidad.copy(
    calcularVelocidadParabolica(context.balon.posicion, target, 4.5),
  );
  return true;
}

// ---------------------------------------------------------------------------
// Colocacion: segundo toque
// ---------------------------------------------------------------------------

export function resolveColocacion(context: ContextoPase): boolean {
  const dist = context.posicionJugador.distanceTo(context.balon.posicion);
  if (dist > context.estadisticas.rangoGolpeo) return false;

  const target = new THREE.Vector3(
    context.posicionJugador.x,
    0,
    context.signoAtaque * 1.5,
  );

  const dirInput = getAimDir(context);
  target.addScaledVector(dirInput, 6.0);

  context.balon.velocidad.copy(
    calcularVelocidadParabolica(context.balon.posicion, target, 5.5),
  );
  return true;
}

// ---------------------------------------------------------------------------
// Ataque (spike): tercer toque -- velocidad directa, no parabolica
// ---------------------------------------------------------------------------

/**
 * El spike usa velocidad directa (no parabolica) para que se sienta potente.
 * La bola sale rapido y casi plana hacia el campo rival; solo gana la altura
 * minima indispensable para superar la red.
 *
 *   velZ  = potencia hacia el campo rival (muy alto, ~12-16 m/s)
 *   velX  = desvio lateral segun el input (hasta ~60% de la potencia)
 *   velY  = lo justo para superar la red
 *
 * Si el jugador presiona hacia atras (alejandose de la red), el balon va
 * en esa misma direccion (hacia la propia cancha).
 */
export function resolveAtaque(context: ContextoPase): boolean {
  const dist = context.posicionJugador.distanceTo(context.balon.posicion);
  if (dist > context.estadisticas.rangoGolpeo) return false;

  const dirInput = getAimDir(context);

  // Potencia base escalada por fuerzaRemate del personaje
  const potencia = 11 + (context.estadisticas.fuerzaRemate - 18) * 0.55;

  // Componente lateral: input X en espacio mundial
  const velX = dirInput.x * potencia * 0.6;

  // Componente principal en Z.
  // "presiona hacia atras" = ejeZ apunta en sentido contrario a signoAtaque:
  //   P1 (sA=-1): atras = ejeZ > 0  =>  ejeZ * (-sA) > 0.15
  //   P2 (sA=+1): atras = ejeZ < 0  =>  ejeZ * (-sA) > 0.15
  const ejeZRaw = context.intencion?.ejeZ ?? 0;
  const presionaAtras = ejeZRaw * (-context.signoAtaque) > 0.15;
  let velZ: number;
  if (presionaAtras) {
    // El balon va hacia donde el jugador mira en Z (hacia su propia cancha)
    velZ = ejeZRaw * potencia;
  } else {
    // Ataque normal hacia el campo rival, con leve variacion por profundidad
    const profBoost = 1.0 + dirInput.z * -0.25;
    velZ = context.signoAtaque * potencia * THREE.MathUtils.clamp(profBoost, 0.6, 1.3);
  }

  // Velocidad vertical minima para superar la red.
  const alturaNecesaria = Math.max(0.2, ALTURA_RED - context.balon.posicion.y + 0.3);
  const velY = Math.sqrt(2 * GRAVEDAD * alturaNecesaria);

  context.balon.velocidad.set(velX, velY, velZ);
  return true;
}

// ---------------------------------------------------------------------------
// Helper: direccion de apuntado en ESPACIO MUNDIAL
// ---------------------------------------------------------------------------

function getAimDir(context: ContextoPase): THREE.Vector3 {
  const dir = new THREE.Vector3();
  if (!context.intencion) return dir;
  dir.set(context.intencion.ejeX, 0, context.intencion.ejeZ);
  if (dir.lengthSq() > 0.01) dir.normalize();
  return dir;
}
