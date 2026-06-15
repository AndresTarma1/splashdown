import * as THREE from "three";
import { Balon } from "../entities/Ball";
import { EstadisticasPersonaje } from "../entities/CharacterTypes";

export type FaseToque = "idle" | "reception" | "setup" | "spike";

export interface IntencionGolpe {
  ejeX: number;
  ejeZ: number;
  camara?: THREE.PerspectiveCamera;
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

export function resolveHitBall(context: ContextoPase): boolean {
  const distancia = context.posicionJugador.distanceTo(context.balon.posicion);
  if (distancia > context.estadisticas.rangoGolpeo) {
    return false;
  }

  context.balon.velocidad.copy(calcHitVelocity(context));
  return true;
}

function calcHitVelocity(context: ContextoPase): THREE.Vector3 {
  const direccionMovimiento = getWorldDirection(context.intencion);
  const apuntadoLateral = clamp(direccionMovimiento.x, -1, 1);
  const apuntadoFrente = clamp(direccionMovimiento.z, -1, 1);

  if (context.contadorToques >= 2) {
    const dir = new THREE.Vector3(apuntadoLateral * 0.36, 0.34, context.signoAtaque);
    return dir.normalize().multiplyScalar(context.estadisticas.fuerzaRemate);
  }

  if (context.contadorToques === 1) {
    const zDirigido = Math.abs(apuntadoFrente) > 0.2
      ? apuntadoFrente * 0.45
      : -context.signoAtaque * 0.18;
    const dir = new THREE.Vector3(apuntadoLateral * 0.55, 1.08, zDirigido);
    return dir.normalize().multiplyScalar(context.estadisticas.fuerzaColocacion);
  }

  const dir = new THREE.Vector3(apuntadoLateral * 0.24, 1.24, -context.signoAtaque * 0.24);
  return dir.normalize().multiplyScalar(context.estadisticas.fuerzaRecepcion);
}

function getWorldDirection(intencion?: IntencionGolpe): THREE.Vector3 {
  if (!intencion || (intencion.ejeX === 0 && intencion.ejeZ === 0)) {
    return new THREE.Vector3();
  }

  if (!intencion.camara) {
    return new THREE.Vector3(intencion.ejeX, 0, intencion.ejeZ).normalize();
  }

  const forward = new THREE.Vector3();
  intencion.camara.getWorldDirection(forward);
  forward.y = 0;
  if (forward.lengthSq() > 0) forward.normalize();

  const right = new THREE.Vector3()
    .crossVectors(forward, new THREE.Vector3(0, 1, 0))
    .normalize();

  return new THREE.Vector3()
    .addScaledVector(forward, -intencion.ejeZ)
    .addScaledVector(right, intencion.ejeX)
    .normalize();
}

function clamp(valor: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, valor));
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
