import * as THREE from "three";

// La red esta centrada en Z=0, se extiende en el plano XY.
const CAJA_RED = new THREE.Box3(
  new THREE.Vector3(-6.5, -0.9, -0.2),
  new THREE.Vector3( 6.5,  1.5,  0.2),
);

export function resolverColisionRed(
  posBalon: THREE.Vector3,
  velBalon: THREE.Vector3,
  radio: number,
): boolean {
  // El balon puede pasar por encima de la red libremente.
  if (posBalon.y > CAJA_RED.max.y + radio) return false;

  const cajaExpandida = new THREE.Box3(
    new THREE.Vector3(CAJA_RED.min.x - radio, CAJA_RED.min.y - radio, CAJA_RED.min.z - radio),
    new THREE.Vector3(CAJA_RED.max.x + radio, CAJA_RED.max.y + radio, CAJA_RED.max.z + radio),
  );

  if (!cajaExpandida.containsPoint(posBalon)) return false;

  // Determinar el lado usando la POSICION, no la velocidad.
  // Esto es critico: cuando el balon ya cruzo la red (z cambia de signo pero
  // sigue en la caja expandida), la velocidad puede indicar el lado equivocado.
  const estaEnLadoPositivo = posBalon.z >= 0;

  // Solo colisionar si el balon SE ACERCA a la red (va hacia z=0).
  // Si ya paso y se aleja, no rebotarlo.
  const moviendoHaciaRed =
    ( estaEnLadoPositivo && velBalon.z < 0) ||
    (!estaEnLadoPositivo && velBalon.z > 0);

  if (!moviendoHaciaRed) return false;

  velBalon.z *= -0.65;
  velBalon.x *= 0.85;

  // Empujar al mismo lado donde esta el balon (que es el lado del que vino).
  posBalon.z = estaEnLadoPositivo
    ? CAJA_RED.max.z + radio    // lado positivo: empujar hacia z+
    : CAJA_RED.min.z - radio;   // lado negativo: empujar hacia z-

  return true;
}
