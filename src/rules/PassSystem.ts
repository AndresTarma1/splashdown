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

function getAimDir(context: ContextoPase): THREE.Vector3 {
  const dir = new THREE.Vector3();
  if (!context.intencion?.direccionJugador) return dir;

  const { direccionJugador: forward } = context.intencion;
  const right = new THREE.Vector3()
    .crossVectors(forward, new THREE.Vector3(0, 1, 0))
    .negate()
    .normalize();

  dir.addScaledVector(forward, context.intencion.ejeZ).addScaledVector(right, context.intencion.ejeX);
  if (dir.lengthSq() > 0.01) dir.normalize();
  return dir;
}

function getAimTargetPase(context: ContextoPase): THREE.Vector3 {
  const dir = getAimDir(context);

  if (dir.lengthSq() > 0) {
    const dirRayo = new THREE.Vector3(dir.x, 0.3, dir.z).normalize();
    const rayo = new THREE.Raycaster(context.posicionJugador, dirRayo);
    const plano = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    const punto = new THREE.Vector3();
    rayo.ray.intersectPlane(plano, punto);

    punto.x = Math.max(-ANCHO_CANCHA, Math.min(ANCHO_CANCHA, punto.x));
    punto.z = Math.max(-SEMICANCHA, Math.min(SEMICANCHA, punto.z));
    punto.y = 0;
    return punto;
  }

  return new THREE.Vector3(
    Math.max(-ANCHO_CANCHA, Math.min(ANCHO_CANCHA, context.posicionJugador.x)),
    0,
    Math.max(-SEMICANCHA, Math.min(SEMICANCHA, context.posicionJugador.z)),
  );
}

function getAimTargetAtaque(context: ContextoPase): THREE.Vector3 {
  const dir = getAimDir(context);

  if (dir.lengthSq() < 0.01) {
    dir.set(0, 0, context.signoAtaque);
  }

  const dirRayo = new THREE.Vector3(dir.x, 0.05, dir.z).normalize();
  const rayo = new THREE.Raycaster(context.posicionJugador, dirRayo);
  const plano = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const punto = new THREE.Vector3();
  rayo.ray.intersectPlane(plano, punto);

  punto.x = Math.max(-ANCHO_CANCHA, Math.min(ANCHO_CANCHA, punto.x));
  punto.z = Math.max(-SEMICANCHA, Math.min(SEMICANCHA, punto.z));
  punto.y = 0.5;
  return punto;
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
