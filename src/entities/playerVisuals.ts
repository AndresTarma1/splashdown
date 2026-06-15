import * as THREE from "three";
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import type { IdPersonaje } from "./CharacterTypes";

const cargadorGLB = new GLTFLoader();

const RUTAS_PERSONAJES: Record<IdPersonaje, string> = {
  andres: "/assets/persons/Andres.glb",
  yasser: "/assets/persons/Yasser.glb",
  esteban: "/assets/persons/Esteban.glb",
};

export interface VisualesJugador {
  raiz: THREE.Group;
  cuerpo: THREE.Mesh;
  mezclador: THREE.AnimationMixer;
  animaciones: Map<string, THREE.AnimationClip>;
}

export function cargarVisualesJugador(personaje: IdPersonaje): Promise<VisualesJugador> {
  return new Promise((resolve, reject) => {
    const ruta = RUTAS_PERSONAJES[personaje];
    if (!ruta) {
      reject(new Error(`Unknown character: ${personaje}`));
      return;
    }

    cargadorGLB.load(
      ruta,
      (glb) => {
        const raiz = glb.scene;

        const mezclador = new THREE.AnimationMixer(raiz);
        const animaciones = new Map<string, THREE.AnimationClip>();
        for (const clip of glb.animations) {
          animaciones.set(clip.name, clip);
        }

        let cuerpo: THREE.Mesh | null = null;
        raiz.traverse((child) => {
          if (child instanceof THREE.Mesh) {
            child.castShadow = true;
            child.receiveShadow = true;
            if (!cuerpo) cuerpo = child;
          }
        });

        if (!cuerpo) {
          reject(new Error(`No mesh found in ${ruta}`));
          return;
        }

        resolve({ raiz, cuerpo, mezclador, animaciones });
      },
      undefined,
      (error) => reject(error),
    );
  });
}
