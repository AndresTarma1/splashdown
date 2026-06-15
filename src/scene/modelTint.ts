import * as THREE from "three";

export function tintPoolModel(model: THREE.Group): void {
  model.traverse((child) => {
    if (!(child instanceof THREE.Mesh)) {
      return;
    }

    if (Array.isArray(child.material)) {
      child.material = child.material.map((material) =>
        tintPoolMaterial(child.name, material),
      );
    } else {
      child.material = tintPoolMaterial(child.name, child.material);
    }
  });
}

function tintPoolMaterial(meshName: string, material: THREE.Material): THREE.Material {
  const clone = material.clone() as THREE.Material & {
    color?: THREE.Color;
    emissive?: THREE.Color;
    emissiveIntensity?: number;
    roughness?: number;
    metalness?: number;
    transparent?: boolean;
    opacity?: number;
  };
  const name = `${meshName} ${material.name}`.toLowerCase();

  if (clone.color) {
    if (name.includes("water")) {
      clone.color = new THREE.Color(0x2f9fe6);
    } else if (name.includes("edge")) {
      clone.color = new THREE.Color(0xe8f4ff);
    } else if (name.includes("tile") || name.includes("pool")) {
      clone.color = new THREE.Color(0x6ec3ff);
    } else if (name.includes("stone")) {
      clone.color = new THREE.Color(0xb9c2cc);
    } else if (name.includes("floor")) {
      clone.color = new THREE.Color(0x2f3f56);
    }
  }

  if (clone.roughness !== undefined) {
    clone.roughness = name.includes("water") ? 0.12 : 0.82;
  }
  if (clone.metalness !== undefined) {
    clone.metalness = 0.0;
  }
  if (name.includes("water") && clone.emissive) {
    clone.emissive = new THREE.Color(0x0d3558);
    clone.emissiveIntensity = 0.18;
  }
  if (name.includes("water") && clone.transparent !== undefined) {
    clone.transparent = true;
    clone.opacity = 0.95;
  }

  clone.needsUpdate = true;
  return clone;
}
