import * as THREE from "three";

export interface PlayerVisualOptions {
  bodyColor: number;
  accentColor: number;
}

export interface PlayerVisuals {
  root: THREE.Group;
  body: THREE.Mesh;
}

export function createPlayerVisuals(options: PlayerVisualOptions): PlayerVisuals {
  const root = new THREE.Group();
  const bodyGeometry = new THREE.CapsuleGeometry(0.32, 0.9, 4, 8);
  const bodyMaterial = new THREE.MeshStandardMaterial({
    color: options.bodyColor,
    roughness: 0.45,
    metalness: 0.0,
  });
  const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
  body.castShadow = true;
  body.receiveShadow = true;
  root.add(body);

  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 16, 16),
    new THREE.MeshStandardMaterial({ color: options.accentColor, roughness: 0.55 }),
  );
  head.position.set(0, 0.8, 0);
  head.castShadow = true;
  head.receiveShadow = true;
  root.add(head);

  const arm = new THREE.Mesh(
    new THREE.BoxGeometry(0.8, 0.12, 0.12),
    new THREE.MeshStandardMaterial({ color: options.bodyColor, roughness: 0.5 }),
  );
  arm.position.set(0, 0.1, 0);
  arm.castShadow = true;
  arm.receiveShadow = true;
  root.add(arm);

  return { root, body };
}
