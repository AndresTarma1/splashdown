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
    "/assets/swimming_pool.glb",
    (gltf) => {
      const modeloPiscina = gltf.scene;
      const escalaPiscina = 3.5;
      modeloPiscina.scale.set(escalaPiscina, escalaPiscina, escalaPiscina);
      modeloPiscina.position.set(0, 0, 0);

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
      modelo.position.set(0, -0.9, 0);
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
