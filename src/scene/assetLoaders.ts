import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { teñirModeloPiscina } from "./modelTint";
import { updateBoundsFromWater, updateDeckBoundsFromStoneTiles } from "./poolBounds";

const cargador = new GLTFLoader();

export function cargarModeloPiscina(
  escena: THREE.Scene,
  alCargar: (modelo: THREE.Group) => void,
): void {
  cargador.load(
    "/assets/swimming_pool2.glb",
    (gltf) => {
      const modeloPiscina = gltf.scene;
      const escalaPiscina = 2.5;
      modeloPiscina.scale.set(escalaPiscina, escalaPiscina, escalaPiscina);
      modeloPiscina.position.set(0, 0, 0);

      modeloPiscina.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          child.receiveShadow = true;
          child.castShadow = true;
        }
      });
      escena.add(modeloPiscina);
      modeloPiscina.updateMatrixWorld(true);
      updateBoundsFromWater(modeloPiscina);
      updateDeckBoundsFromStoneTiles(modeloPiscina);
      teñirModeloPiscina(modeloPiscina);
      alCargar(modeloPiscina);
    },
    (xhr) => {
      console.log(`Pool: ${Math.round((xhr.loaded / xhr.total) * 100)}%`);
    },
    (error) => {
      console.error("Error al cargar el modelo:", error);
    },
  );
}

export function cargarSol(escena: THREE.Scene): THREE.Object3D | null {
  let solModelo: THREE.Object3D | null = null;
  cargador.load(
    "/assets/objects/sun.glb",
    (gltf) => {
      solModelo = gltf.scene;
      solModelo.scale.set(0.2, 0.2, 0.2);
      solModelo.position.set(14, 20, 12);

      solModelo.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          child.castShadow = false;
          child.receiveShadow = false;
          child.layers.enable(1);
          if (Array.isArray(child.material)) {
            child.material.forEach((m) => { m.fog = false; });
          } else {
            child.material.fog = false;
          }
        }
      });

      if (gltf.animations.length > 0) {
        const mezclador = new THREE.AnimationMixer(solModelo);
        const accion = mezclador.clipAction(gltf.animations[0]);
        accion.play();
      }

      escena.add(solModelo);
    },
    undefined,
    (error) => {
      console.warn("Error al cargar el sol:", error);
    },
  );
  return solModelo;
}

export function cargarRedVoleibol(escena: THREE.Scene): void {
  cargador.load(
    "/assets/volleyball_net_no_texture.glb",
    (gltf) => {
      const modelo = gltf.scene;
      modelo.scale.set(0.24, 0.1, 0.5);
      modelo.position.set(0, -1.2, 0);
      modelo.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          child.castShadow = true;
          child.receiveShadow = true;
        }
      });
      escena.add(modelo);
    },
    (xhr) => {
      console.log(`Volleyball Net: ${Math.round((xhr.loaded / xhr.total) * 100)}%`);
    },
    (error) => {
      console.error("Error al cargar la malla:", error);
    },
  );
}
