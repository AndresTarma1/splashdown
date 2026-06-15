import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { tintPoolModel } from "./modelTint";
import { updateBoundsFromPoolWater } from "./poolBounds";

const loader = new GLTFLoader();

export function loadPoolModel(
  scene: THREE.Scene,
  onLoaded: (model: THREE.Group) => void,
): void {
  loader.load(
    "/assets/swimming_pool.glb",
    (gltf) => {
      const poolModel = gltf.scene;
      const poolScale = 3.5;
      poolModel.scale.set(poolScale, poolScale, poolScale);
      poolModel.position.set(0, 0, 0);

      scene.add(poolModel);
      poolModel.updateMatrixWorld(true);
      updateBoundsFromPoolWater(poolModel);
      tintPoolModel(poolModel);
      onLoaded(poolModel);
    },
    (xhr) => {
      console.log(`Pool: ${Math.round((xhr.loaded / xhr.total) * 100)}%`);
    },
    (error) => {
      console.error("Error al cargar el modelo:", error);
    },
  );
}

export function loadVolleyballNet(scene: THREE.Scene): void {
  loader.load(
    "/assets/volleyball_net_no_texture.glb",
    (gltf) => {
      const model = gltf.scene;
      model.scale.set(0.24, 0.1, 0.5);
      model.position.set(0, -0.9, 0);
      scene.add(model);
    },
    (xhr) => {
      console.log(`Volleyball Net: ${Math.round((xhr.loaded / xhr.total) * 100)}%`);
    },
    (error) => {
      console.error("Error al cargar la malla:", error);
    },
  );
}
