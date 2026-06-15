import * as THREE from "three";

export function configurarIluminacionPiscina(escena: THREE.Scene): void {
  const hemi = new THREE.HemisphereLight(0xc9f0ff, 0x23476f, 1.6);
  escena.add(hemi);

  const sol = new THREE.DirectionalLight(0xffffff, 4.4);
  sol.position.set(14, 20, 12);
  sol.castShadow = true;
  sol.shadow.mapSize.width = 2048;
  sol.shadow.mapSize.height = 2048;
  sol.shadow.camera.left = -20;
  sol.shadow.camera.right = 20;
  sol.shadow.camera.top = 20;
  sol.shadow.camera.bottom = -20;
  sol.shadow.camera.near = 1;
  sol.shadow.camera.far = 50;
  sol.shadow.bias = -0.001;
  escena.add(sol);

  const relleno = new THREE.DirectionalLight(0x5bb6ff, 1.5);
  relleno.position.set(-12, 10, -10);
  escena.add(relleno);

  const ambiente = new THREE.AmbientLight(0xcfeaff, 0.55);
  escena.add(ambiente);

  const rebote = new THREE.PointLight(0x66ccff, 1.1, 36, 2);
  rebote.position.set(0, 4, 4);
  escena.add(rebote);
}
