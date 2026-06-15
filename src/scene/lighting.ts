import * as THREE from "three";

export function setupPoolLighting(scene: THREE.Scene): void {
  const hemi = new THREE.HemisphereLight(0xc9f0ff, 0x23476f, 1.6);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xffffff, 4.4);
  sun.position.set(14, 20, 12);
  sun.castShadow = true;
  sun.shadow.mapSize.width = 2048;
  sun.shadow.mapSize.height = 2048;
  sun.shadow.camera.left = -20;
  sun.shadow.camera.right = 20;
  sun.shadow.camera.top = 20;
  sun.shadow.camera.bottom = -20;
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 50;
  scene.add(sun);

  const fill = new THREE.DirectionalLight(0x5bb6ff, 1.5);
  fill.position.set(-12, 10, -10);
  scene.add(fill);

  const ambient = new THREE.AmbientLight(0xcfeaff, 0.55);
  scene.add(ambient);

  const bounce = new THREE.PointLight(0x66ccff, 1.1, 36, 2);
  bounce.position.set(0, 4, 4);
  scene.add(bounce);
}
