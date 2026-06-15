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

const GRAVEDAD = 18;
const SEMICANCHA = 5.5;
const ANCHO_CANCHA = 4.5;

/**
 * Calcula la velocidad inicial para una trayectoria parabólica precisa.
 */
function calcularVelocidadParabolica(
  inicio: THREE.Vector3,
  fin: THREE.Vector3,
  alturaArco: number
): THREE.Vector3 {
  const dx = fin.x - inicio.x;
  const dz = fin.z - inicio.z;
  const distHorizontal = Math.sqrt(dx * dx + dz * dz);

  // Altura pico relativa al punto más alto entre inicio y fin
  const yMax = Math.max(inicio.y, fin.y) + alturaArco;
  const h1 = Math.max(0.1, yMax - inicio.y);
  const h2 = Math.max(0.1, yMax - fin.y);

  const t1 = Math.sqrt((2 * h1) / GRAVEDAD);
  const t2 = Math.sqrt((2 * h2) / GRAVEDAD);
  const tTotal = t1 + t2;

  if (tTotal <= 0) return new THREE.Vector3(0, 5, 0);

  const vx = dx / tTotal;
  const vz = dz / tTotal;
  const vy = GRAVEDAD * t1;

  return new THREE.Vector3(vx, vy, vz);
}

export function resolveRecepcion(context: ContextoPase): boolean {
  const dist = context.posicionJugador.distanceTo(context.balon.posicion);
  if (dist > context.estadisticas.rangoGolpeo) return false;

  // Objetivo inteligente base: Un poco hacia arriba y hacia el centro de su propia red
  const target = new THREE.Vector3(
    context.posicionJugador.x * 0.5,
    0,
    context.posicionJugador.z * 0.3 // Se acerca a la red (Z=0)
  );

  // Aplicar desplazamiento por input (Opción A: Mucha más fuerza al joystick)
  const dirInput = getAimDir(context);
  // Aumentamos de 2.0 a 5.0 para que el jugador pueda desviar el balón casi a cualquier parte
  target.addScaledVector(dirInput, 5.0);

  const vel = calcularVelocidadParabolica(context.balon.posicion, target, 4.5);
  context.balon.velocidad.copy(vel);
  return true;
}

export function resolveColocacion(context: ContextoPase): boolean {
  const dist = context.posicionJugador.distanceTo(context.balon.posicion);
  if (dist > context.estadisticas.rangoGolpeo) return false;

  // Objetivo ideal base: Punto dulce para el remate (cerca de la red)
  const target = new THREE.Vector3(
    context.posicionJugador.x, 
    0, 
    context.signoAtaque * 1.5 // Cerca de la red en su lado
  );

  const dirInput = getAimDir(context);
  // Aumentamos de 3.0 a 6.0 para permitir pases atrás o cambios de banda agresivos
  target.addScaledVector(dirInput, 6.0);

  const vel = calcularVelocidadParabolica(context.balon.posicion, target, 5.5);
  context.balon.velocidad.copy(vel);
  return true;
}

export function resolveAtaque(context: ContextoPase): boolean {
  const dist = context.posicionJugador.distanceTo(context.balon.posicion);
  if (dist > context.estadisticas.rangoGolpeo) return false;

  // Objetivo: Campo rival profundo
  const target = new THREE.Vector3(0, 0, context.signoAtaque * 6.0);

  const dirInput = getAimDir(context);
  if (dirInput.lengthSq() > 0.01) {
    target.set(
      context.posicionJugador.x + dirInput.x * 8,
      0,
      context.posicionJugador.z + dirInput.z * 8
    );
  }

  // Límites de cancha
  target.x = Math.max(-ANCHO_CANCHA, Math.min(ANCHO_CANCHA, target.x));
  target.z = Math.max(-SEMICANCHA, Math.min(SEMICANCHA, target.z));

  // El remate es más directo (arco bajo) y rápido
  const vel = calcularVelocidadParabolica(context.balon.posicion, target, 1.0);
  vel.multiplyScalar(context.estadisticas.fuerzaRemate / 15); // Escalar según stat
  context.balon.velocidad.copy(vel);
  return true;
}

function getAimDir(context: ContextoPase): THREE.Vector3 {
  const dir = new THREE.Vector3();
  if (!context.intencion?.direccionJugador) return dir;

  const { direccionJugador: forward } = context.intencion;
  const right = new THREE.Vector3()
    .crossVectors(forward, new THREE.Vector3(0, 1, 0))
    .negate()
    .normalize();

  dir.addScaledVector(forward, -context.intencion.ejeZ).addScaledVector(right, context.intencion.ejeX);
  if (dir.lengthSq() > 0.01) dir.normalize();
  return dir;
}
