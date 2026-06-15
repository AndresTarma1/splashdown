import * as THREE from 'three';
import { ANCHO_PISCINA } from '../types';

export class WaterSurface {
  mesh: THREE.Mesh;
  time: number = 0;

  constructor() {
    const geo = new THREE.PlaneGeometry(ANCHO_PISCINA, 0.5, 64, 4);
    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uColor: { value: new THREE.Color(0x1a8fc4) },
      },
      vertexShader: `
        uniform float uTime;
        varying float vHeight;
        void main() {
          vec3 pos = position;
          float wave = sin(pos.x * 3.0 + uTime * 2.0) * 0.08
                     + sin(pos.x * 5.0 + uTime * 1.5) * 0.04;
          pos.z += wave;
          vHeight = wave;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        varying float vHeight;
        void main() {
          gl_FragColor = vec4(uColor, 0.6);
        }
      `,
      transparent: true,
      side: THREE.DoubleSide,
    });
    this.mesh = new THREE.Mesh(geo, mat);
    this.mesh.rotation.x = -Math.PI / 2;
    this.mesh.position.y = 0;
  }

  update(dt: number): void {
    this.time += dt;
    (this.mesh.material as THREE.ShaderMaterial).uniforms.uTime.value = this.time;
  }
}
