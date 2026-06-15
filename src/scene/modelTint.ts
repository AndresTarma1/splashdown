import * as THREE from "three";

export function teñirModeloPiscina(modeloPiscina: THREE.Group): void {
  modeloPiscina.traverse((child) => {
    if (!(child instanceof THREE.Mesh)) {
      return;
    }

    if (Array.isArray(child.material)) {
      child.material = child.material.map((material) =>
        teñirMaterialPiscina(child.name, material),
      );
    } else {
      child.material = teñirMaterialPiscina(child.name, child.material);
    }
  });
}

function teñirMaterialPiscina(nombreMalla: string, material: THREE.Material): THREE.Material {
  const clon = material.clone() as THREE.Material & {
    color?: THREE.Color;
    emissive?: THREE.Color;
    emissiveIntensity?: number;
    roughness?: number;
    metalness?: number;
    transparent?: boolean;
    opacity?: number;
  };
  const nombre = `${nombreMalla} ${material.name}`.toLowerCase();

  if (clon.color) {
    if (nombre.includes("water")) {
      clon.color = new THREE.Color(0x2f9fe6);
    } else if (nombre.includes("edge")) {
      clon.color = new THREE.Color(0xe8f4ff);
    } else if (nombre.includes("tile") || nombre.includes("pool")) {
      clon.color = new THREE.Color(0x6ec3ff);
    } else if (nombre.includes("stone")) {
      clon.color = new THREE.Color(0xb9c2cc);
    } else if (nombre.includes("floor")) {
      clon.color = new THREE.Color(0x2f3f56);
    }
  }

  if (clon.roughness !== undefined) {
    clon.roughness = nombre.includes("water") ? 0.12 : 0.82;
  }
  if (clon.metalness !== undefined) {
    clon.metalness = 0.0;
  }
  if (nombre.includes("water") && clon.emissive) {
    clon.emissive = new THREE.Color(0x0d3558);
    clon.emissiveIntensity = 0.18;
  }
  if (nombre.includes("water") && clon.transparent !== undefined) {
    clon.transparent = true;
    clon.opacity = 0.95;
  }

  clon.needsUpdate = true;
  return clon;
}
