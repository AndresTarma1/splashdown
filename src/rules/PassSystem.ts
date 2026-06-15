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

export function getTouchPhase(contadorToques: number): FaseToque {
  if (contadorToques === 0) return "idle";
  if (contadorToques === 1) return "reception";
  if (contadorToques === 2) return "setup";
  return "spike";
}

const SEMICANCHA = 5.5;
const ANCHO_CANCHA = 4.5;

export function resolvePaseAlto(context: ContextoPase): boolean {
  const distancia = context.posicionJugador.distanceTo(context.balon.posicion);
  if (distancia > context.estadisticas.rangoGolpeo) return false;

  const target = getAimTargetPase(context);
  const dx = target.x - context.balon.posicion.x;
  const dz = target.z - context.balon.posicion.z;
  const dist = Math.sqrt(dx * dx + dz * dz);

  const g = 18;
  const H = Math.min(4.5, Math.max(2.0, dist * 0.55));
  const theta = Math.atan2(H * 2, Math.max(dist, 0.01));
  const speed = context.estadisticas.fuerzaColocacion;

  const vh = Math.cos(theta) * speed;
  const vy = Math.sin(theta) * speed;

  context.balon.velocidad.set(
    dist > 0.3 ? (dx / dist) * vh : 0,
    vy,
    dist > 0.3 ? (dz / dist) * vh : 0,
  );
  return true;
}

export function resolveAtaque(context: ContextoPase): boolean {
  const distancia = context.posicionJugador.distanceTo(context.balon.posicion);
  if (distancia > context.estadisticas.rangoGolpeo) return false;

  const target = getAimTargetAtaque(context);
  const dx = target.x - context.balon.posicion.x;
  const dz = target.z - context.balon.posicion.z;
  const dist = Math.sqrt(dx * dx + dz * dz);

  const angulo = 12 * Math.PI / 180;
  const speed = context.estadisticas.fuerzaRemate;

  const vh = dist > 0.01 ? Math.cos(angulo) * speed : 0;
  const vy = Math.sin(angulo) * speed;

  context.balon.velocidad.set(
    dist > 0.01 ? (dx / dist) * vh : 0,
    vy,
    dist > 0.01 ? (dz / dist) * vh : 0,
  );
  return true;
}

function getAimTargetPase(context: ContextoPase): THREE.Vector3 {
  const { posicionJugador, intencion } = context;
  const JUEGO = 2.5;

  const dirH = new THREE.Vector3();

  if (intencion?.direccionJugador) {
    const forward = intencion.direccionJugador;
    const right = new THREE.Vector3()
      .crossVectors(forward, new THREE.Vector3(0, 1, 0))
      .normalize();

    dirH.addScaledVector(forward, intencion.ejeZ).addScaledVector(right, intencion.ejeX);

    if (dirH.lengthSq() > 0.01) {
      dirH.normalize();
    }
  }

  const destX = posicionJugador.x + dirH.x * JUEGO;
  const destZ = posicionJugador.z + dirH.z * JUEGO;

  return new THREE.Vector3(
    Math.max(-ANCHO_CANCHA, Math.min(ANCHO_CANCHA, destX)),
    0,
    Math.max(-SEMICANCHA, Math.min(SEMICANCHA, destZ)),
  );
}

function getAimTargetAtaque(context: ContextoPase): THREE.Vector3 {
  const { posicionJugador, signoAtaque, intencion } = context;
  const JUEGO = 3.0;

  const dirH = new THREE.Vector3();

  if (intencion?.direccionJugador) {
    const forward = intencion.direccionJugador;
    const right = new THREE.Vector3()
      .crossVectors(forward, new THREE.Vector3(0, 1, 0))
      .normalize();

    dirH.addScaledVector(forward, intencion.ejeZ).addScaledVector(right, intencion.ejeX);

    if (dirH.lengthSq() < 0.01) {
      dirH.set(0, 0, signoAtaque);
    }
    dirH.normalize();
  } else {
    dirH.set(0, 0, signoAtaque);
  }

  const destX = posicionJugador.x + dirH.x * JUEGO;
  const destZ = posicionJugador.z + dirH.z * JUEGO;

  return new THREE.Vector3(
    Math.max(-ANCHO_CANCHA, Math.min(ANCHO_CANCHA, destX)),
    0.5,
    Math.max(-SEMICANCHA, Math.min(SEMICANCHA, destZ)),
  );
}

export function applyBallMagnet(
  balon: Balon,
  posicionesJugador: THREE.Vector3[],
  dt: number,
): void {
  const rangoMax = 3.5;
  const traccionMax = 0.8;

  let jugadorMasCercano: THREE.Vector3 | null = null;
  let distMasCercana = rangoMax;

  for (const pos of posicionesJugador) {
    const dist = pos.distanceTo(balon.posicion);
    if (dist < distMasCercana && dist < rangoMax && dist > 0.3) {
      distMasCercana = dist;
      jugadorMasCercano = pos;
    }
  }

  if (!jugadorMasCercano) return;

  const fuerza = traccionMax * (1 - distMasCercana / rangoMax) * dt;
  const dir = new THREE.Vector3().copy(jugadorMasCercano).sub(balon.posicion).normalize();
  balon.velocidad.addScaledVector(dir, fuerza);
}
