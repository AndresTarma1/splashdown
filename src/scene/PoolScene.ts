import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { InputManager } from "../InputManager";
import { SimplePlayer } from "../entities/SimplePlayer";
import { currentBounds, scoreState, END_ZONE_THRESHOLD, WIN_SCORE } from "../utilidades/GameState";
import { Ball } from "../entities/Ball";

export class PoolScene {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  renderer: THREE.WebGLRenderer;
  controls: OrbitControls;
  poolModel: THREE.Group | null = null;
  mixer: THREE.AnimationMixer | null = null;
  character: THREE.Group | null = null;
  playerOne: SimplePlayer | null = null;
  playerTwo: SimplePlayer | null = null;
  ball: Ball | null = null;
  private cameraSide: number = 1;
  private cameraLerpSpeed: number = 2;
  private netBox: THREE.Box3 = new THREE.Box3(
    new THREE.Vector3(-6.5, -0.9, -0.2),
    new THREE.Vector3(6.5, 1.5, 0.2),
  );

  goalTimer: number = 0;
  goalSide: 'P1' | 'P2' | null = null;
  goalMessage: string = '';
  gameActive: boolean = true;
  private readonly goalPauseMs = 2500;
  private readonly ballStartPos = new THREE.Vector3(0, 5, 0);
  private readonly ballStartVel = new THREE.Vector3(0, 4, 0);

  constructor(container: HTMLElement) {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xa9ddff);
    this.scene.fog = new THREE.Fog(0xa9ddff, 24, 120);

    this.camera = new THREE.PerspectiveCamera(
      45,
      container.clientWidth / container.clientHeight,
      0.1,
      1000,
    );

    this.camera.position.set(28, 8, 0);

    const puntoCentral = new THREE.Vector3(0, 1, 0);
    this.camera.lookAt(puntoCentral);

    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.45;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(this.renderer.domElement);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.target.set(0, 0, 0);
    this.controls.enableRotate = false;
    this.controls.enableZoom = false;
    this.controls.enablePan = false;
    this.controls.update();

    this.setupLighting();
    this.loadPoolModel();
    this.cargarMalla();
    this.playerOne = new SimplePlayer({
      startX: -3.2,
      startZ: 5,
      bodyColor: 0x1d6fb5,
      accentColor: 0xeaf6ff,
      playerIndex: 0,
      maxStamina: 100,
    });
    this.playerTwo = new SimplePlayer({
      startX: 3.2,
      startZ: -5,
      bodyColor: 0xd85f57,
      accentColor: 0xffefe8,
      playerIndex: 1,
      maxStamina: 100,
    });
    this.scene.add(this.playerOne.root);
    this.scene.add(this.playerTwo.root);

    this.ball = new Ball(this.scene);
    window.addEventListener("resize", () => this.onResize(container));
  }

  private loadCharacter(): void {
    const loader = new GLTFLoader();
    loader.load(
      "/assets/persons/YasserFinal.glb",
      (gltf) => {
        this.character = gltf.scene;
        this.character.position.set(0, 0.5, 0);
        this.character.scale.set(1, 1, 1);

        this.character.traverse((child) => {
          if (child instanceof THREE.Mesh) {
            child.castShadow = true;
            child.receiveShadow = true;
          }
        });

        this.scene.add(this.character);

        this.mixer = new THREE.AnimationMixer(this.character);
        const clip = THREE.AnimationClip.findByName(gltf.animations, "Nadar");
        if (clip) {
          this.mixer.clipAction(clip).play();
        }
      },
      (xhr) => {
        console.log(`Yasser: ${Math.round((xhr.loaded / xhr.total) * 100)}%`);
      },
      (error) => {
        console.error("Error al cargar Yasser:", error);
      },
    );
  }

  private loadPoolModel(): void {
    const loader = new GLTFLoader();
    loader.load(
      "/assets/swimming_pool.glb",
      (gltf) => {
        this.poolModel = gltf.scene;
        const escalaPiscina = 3.5;
        this.poolModel.scale.set(escalaPiscina, escalaPiscina, escalaPiscina);
        this.poolModel.position.set(0, 0, 0);

        this.scene.add(this.poolModel);
        this.poolModel.updateMatrixWorld(true);

        let mallaAgua: THREE.Mesh | null = null;

        this.poolModel.traverse((child) => {
          if (child instanceof THREE.Mesh && child.name.toLowerCase().includes("water")) {
            mallaAgua = child as THREE.Mesh;
          }
        });

        if (mallaAgua !== null) {
          const cajaMundialAgua = new THREE.Box3();
          cajaMundialAgua.setFromObject(mallaAgua);

          const min = cajaMundialAgua.min;
          const max = cajaMundialAgua.max;

          const radioJugador = 0.32;

          currentBounds.minX = min.x + radioJugador;
          currentBounds.maxX = max.x - radioJugador;
          currentBounds.minY = min.y;
          currentBounds.maxY = 12;
          currentBounds.minZ = min.z + radioJugador;
          currentBounds.maxZ = max.z - radioJugador;

          console.log("Límites del foso calculados:", {
            minX: currentBounds.minX,
            maxX: currentBounds.maxX,
            minY: currentBounds.minY,
            minZ: currentBounds.minZ,
            maxZ: currentBounds.maxZ
          });
        } else {
          currentBounds.minX = -4.5;
          currentBounds.maxX = 4.5;
          currentBounds.minY = -2.5;
          currentBounds.maxY = 12;
          currentBounds.minZ = -6;
          currentBounds.maxZ = 6;
        }
        this.tintPoolModel(this.poolModel);
      },
      (xhr) => {
        console.log(`Pool: ${Math.round((xhr.loaded / xhr.total) * 100)}%`);
      },
      (error) => {
        console.error("Error al cargar el modelo:", error);
      },
    );
  }

  private cargarMalla(): void {
    const loader = new GLTFLoader();
    loader.load(
      "/assets/volleyball_net_no_texture.glb",
      (gltf) => {
        const model = gltf.scene;
        model.scale.set(0.24, 0.1, 0.5);
        model.position.set(0, -0.9, 0);

        this.scene.add(model);
      },
      (xhr) => {
        console.log(
          `Volleyball Net: ${Math.round((xhr.loaded / xhr.total) * 100)}%`,
        );
      },
      (error) => {
        console.error("Error al cargar la malla:", error);
      },
    );
  }

  private tintPoolModel(model: THREE.Group): void {
    model.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) {
        return;
      }

      if (Array.isArray(child.material)) {
        child.material = child.material.map((material) =>
          this.tintPoolMaterial(child.name, material),
        );
      } else {
        child.material = this.tintPoolMaterial(child.name, child.material);
      }
    });
  }

  private tintPoolMaterial(
    meshName: string,
    material: THREE.Material,
  ): THREE.Material {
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

  private setupLighting(): void {
    const hemi = new THREE.HemisphereLight(0xc9f0ff, 0x23476f, 1.6);
    this.scene.add(hemi);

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
    this.scene.add(sun);

    const fill = new THREE.DirectionalLight(0x5bb6ff, 1.5);
    fill.position.set(-12, 10, -10);
    this.scene.add(fill);

    const ambient = new THREE.AmbientLight(0xcfeaff, 0.55);
    this.scene.add(ambient);

    const bounce = new THREE.PointLight(0x66ccff, 1.1, 36, 2);
    bounce.position.set(0, 4, 4);
    this.scene.add(bounce);
  }

  private checkNetCollision(ballPos: THREE.Vector3, ballVel: THREE.Vector3, radius: number): boolean {
    if (ballPos.y > this.netBox.max.y + radius) return false;
    const bb = new THREE.Box3(
      new THREE.Vector3(this.netBox.min.x - radius, this.netBox.min.y - radius, this.netBox.min.z - radius),
      new THREE.Vector3(this.netBox.max.x + radius, this.netBox.max.y + radius, this.netBox.max.z + radius),
    );
    if (bb.containsPoint(ballPos)) {
      ballVel.x *= -0.5;
      ballVel.z *= -0.5;
      return true;
    }
    return false;
  }

  update(dt: number, input: InputManager): void {
    this.controls.update();

    if (!this.gameActive) {
      this.goalTimer -= dt * 1000;
      if (this.goalTimer <= 0) {
        this.resetAfterGoal();
      }
      if (this.mixer) this.mixer.update(dt);
      return;
    }

    if (this.playerOne) this.playerOne.update(dt, input.getP1MoveAxisX(), input.getP1MoveAxisZ(), input.consumeJumpP1Pressed(), this.camera);
    if (this.playerTwo) this.playerTwo.update(dt, input.getP2MoveAxisX(), input.getP2MoveAxisZ(), input.consumeJumpP2Pressed(), this.camera);

    if (this.ball && this.playerOne && this.playerTwo) {
      const prevZ = this.ball.position.z;
      this.ball.update(dt);

      this.checkNetCollision(this.ball.position, this.ball.velocity, this.ball.radius);

      const crossedNet = (prevZ < 0 && this.ball.position.z >= 0) || (prevZ > 0 && this.ball.position.z <= 0);
      if (crossedNet) {
        this.playerOne.resetTouches();
        this.playerTwo.resetTouches();
      }

      const p2InAir = this.playerTwo ? this.playerTwo.root.position.y > 0 : false;
      if (this.ball.position.z > END_ZONE_THRESHOLD && this.playerTwo && this.playerTwo.root.position.z > END_ZONE_THRESHOLD && p2InAir) {
        const dist = this.ball.position.distanceTo(this.playerTwo.root.position);
        if (dist < 2.0) {
          this.recordGoal('P2');
          return;
        }
      }
      const p1InAir = this.playerOne ? this.playerOne.root.position.y > 0 : false;
      if (this.ball.position.z < -END_ZONE_THRESHOLD && this.playerOne && this.playerOne.root.position.z < -END_ZONE_THRESHOLD && p1InAir) {
        const dist = this.ball.position.distanceTo(this.playerOne.root.position);
        if (dist < 2.0) {
          this.recordGoal('P1');
          return;
        }
      }

      if (input.consumeHitP1Pressed() && this.playerOne.touchCount < 3) {
        if (this.playerOne.tryHitBall(this.ball)) {
          scoreState.lastTouchBy = 'P1';
          this.playerTwo.resetTouches();
        }
      }
      if (input.consumeHitP2Pressed() && this.playerTwo.touchCount < 3) {
        if (this.playerTwo.tryHitBall(this.ball)) {
          scoreState.lastTouchBy = 'P2';
          this.playerOne.resetTouches();
        }
      }

      const lado = this.ball.position.z < 0 ? -1 : 1;
      this.cameraSide += (lado - this.cameraSide) * Math.min(1, this.cameraLerpSpeed * dt);

      const camZ = this.cameraSide * 2;
      this.camera.position.z += (camZ - this.camera.position.z) * Math.min(1, this.cameraLerpSpeed * dt);

      this.controls.target.set(0, 1, 0);
      this.camera.lookAt(0, 1, 0);
    } else {
      this.controls.target.set(0, 1, 0);
      this.camera.lookAt(0, 1, 0);
    }

    if (this.mixer) this.mixer.update(dt);
  }

  private recordGoal(scorer: 'P1' | 'P2'): void {
    if (scorer === 'P1') {
      scoreState.p1++;
    } else {
      scoreState.p2++;
    }

    if (scoreState.p1 >= WIN_SCORE) {
      scoreState.winner = 'P1';
    } else if (scoreState.p2 >= WIN_SCORE) {
      scoreState.winner = 'P2';
    }

    this.goalSide = scorer;
    this.goalMessage = `${scorer === 'P1' ? 'P1' : 'P2'} scores!`;
    this.goalTimer = this.goalPauseMs;
    this.gameActive = false;
  }

  private resetAfterGoal(): void {
    if (this.ball) {
      this.ball.velocity.copy(this.ballStartVel);
      this.ball.position.copy(this.ballStartPos);
    }
    if (this.playerOne) this.playerOne.resetForGoal();
    if (this.playerTwo) this.playerTwo.resetForGoal();
    scoreState.lastTouchBy = null;
    this.goalSide = null;
    this.goalMessage = '';
    this.gameActive = true;
  }

  private onResize(container: HTMLElement): void {
    const w = container.clientWidth;
    const h = container.clientHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }
}


