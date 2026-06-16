import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { teñirModeloPiscina } from "./modelTint";
import { updateBoundsFromWater } from "./poolBounds";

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
