import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { InputManager } from "../InputManager";
import { SimplePlayer } from "../entities/SimplePlayer";
import { Ball } from "../entities/Ball";
import { NpcController } from "../entities/NpcController";
import { scoreState, WIN_SCORE } from "../utilidades/GameState";
import { loadPoolModel, loadVolleyballNet } from "./assetLoaders";
import { setupPoolLighting } from "./lighting";
import { resolveNetCollision } from "../physics/NetCollision";
import { evaluateGoal, Scorer } from "../rules/ScoringRules";
import { TackleSystem } from "../rules/TackleSystem";

export class PoolScene {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  renderer: THREE.WebGLRenderer;
  controls: OrbitControls;
  poolModel: THREE.Group | null = null;
  mixer: THREE.AnimationMixer | null = null;
  playerOne: SimplePlayer | null = null;
  playerTwo: SimplePlayer | null = null;
  ball: Ball | null = null;

  goalTimer = 0;
  goalSide: Scorer | null = null;
  goalMessage = "";
  gameActive = true;

  private npcController: NpcController | null = null;
  private readonly tackleSystem = new TackleSystem();
  private cameraSide = 1;
  private readonly cameraLerpSpeed = 2;
  private readonly goalPauseMs = 2500;

  constructor(container: HTMLElement) {
    this.scene = this.createScene();
    this.camera = this.createCamera(container);
    this.renderer = this.createRenderer(container);
    this.controls = this.createControls();

    setupPoolLighting(this.scene);
    loadPoolModel(this.scene, (model) => {
      this.poolModel = model;
    });
    loadVolleyballNet(this.scene);
    this.createPlayers();
    this.ball = new Ball(this.scene);

    window.addEventListener("resize", () => this.onResize(container));
  }

  update(dt: number, input: InputManager): void {
    this.controls.update();

    if (!this.gameActive) {
      this.updateGoalPause(dt, input);
      return;
    }

    const wasP1Tackling = (this.playerOne?.tackleActiveTimer ?? 0) > 0;
    const wasP2Tackling = (this.playerTwo?.tackleActiveTimer ?? 0) > 0;

    this.handlePlayerOneInput(dt, input);
    this.handlePlayerTwoInput(dt, input);
    this.resolveTackleOutcomes(wasP1Tackling, wasP2Tackling);
    this.updateBallAndRules(dt, input);
    this.updateCamera(dt);
    this.mixer?.update(dt);
  }

  private createScene(): THREE.Scene {
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xa9ddff);
    scene.fog = new THREE.Fog(0xa9ddff, 24, 120);
    return scene;
  }

  private createCamera(container: HTMLElement): THREE.PerspectiveCamera {
    const camera = new THREE.PerspectiveCamera(
      45,
      container.clientWidth / container.clientHeight,
      0.1,
      1000,
    );
    camera.position.set(28, 8, 0);
    camera.lookAt(new THREE.Vector3(0, 1, 0));
    return camera;
  }

  private createRenderer(container: HTMLElement): THREE.WebGLRenderer {
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.45;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);
    return renderer;
  }

  private createControls(): OrbitControls {
    const controls = new OrbitControls(this.camera, this.renderer.domElement);
    controls.target.set(0, 0, 0);
    controls.enableRotate = false;
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.update();
    return controls;
  }

  private createPlayers(): void {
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

    this.npcController = new NpcController(this.playerTwo);
    this.scene.add(this.playerOne.root);
    this.scene.add(this.playerTwo.root);
  }

  private updateGoalPause(dt: number, input: InputManager): void {
    this.clearBufferedGameplayInput(input);
    this.goalTimer -= dt * 1000;
    if (this.goalTimer <= 0) {
      this.resetAfterGoal();
    }
    this.mixer?.update(dt);
  }

  private clearBufferedGameplayInput(input: InputManager): void {
    input.consumeJumpP1Pressed();
    input.consumeJumpP2Pressed();
    input.consumeHitP1Pressed();
    input.consumeHitP2Pressed();
    input.consumeTackleP1Pressed();
    input.consumeTackleP2Pressed();
  }

  private handlePlayerOneInput(dt: number, input: InputManager): void {
    if (!this.playerOne) {
      return;
    }

    if (input.consumeTackleP1Pressed()) {
      this.tackleSystem.startTackle(
        this.playerOne,
        input.getP1MoveAxisX(),
        input.getP1MoveAxisZ(),
        "P1",
        this.camera,
      );
    }

    this.playerOne.update(
      dt,
      input.getP1MoveAxisX(),
      input.getP1MoveAxisZ(),
      input.consumeJumpP1Pressed(),
      this.camera,
    );
  }

  private handlePlayerTwoInput(dt: number, input: InputManager): void {
    if (!this.playerTwo || !this.ball) {
      return;
    }

    if (this.npcController && this.playerOne) {
      this.updateNpcPlayer(dt);
      return;
    }

    if (input.consumeTackleP2Pressed()) {
      this.tackleSystem.startTackle(
        this.playerTwo,
        input.getP2MoveAxisX(),
        input.getP2MoveAxisZ(),
        "P2",
        this.camera,
      );
    }

    this.playerTwo.update(
      dt,
      input.getP2MoveAxisX(),
      input.getP2MoveAxisZ(),
      input.consumeJumpP2Pressed(),
      this.camera,
    );
  }

  private updateNpcPlayer(dt: number): void {
    if (!this.npcController || !this.playerOne || !this.playerTwo || !this.ball) {
      return;
    }

    const npcInput = this.npcController.update(dt, this.ball, this.playerOne);
    if (npcInput.tackle) {
      this.tackleSystem.startTackle(
        this.playerTwo,
        npcInput.axisX,
        npcInput.axisZ,
        "P2",
        this.camera,
      );
    }

    this.playerTwo.update(dt, npcInput.axisX, npcInput.axisZ, npcInput.jump, this.camera);
    if (npcInput.hit && this.playerTwo.touchCount < 3 && this.playerTwo.tryHitBall(this.ball)) {
      scoreState.lastTouchBy = "P2";
      this.playerOne.resetTouches();
    }
  }

  private resolveTackleOutcomes(wasP1Tackling: boolean, wasP2Tackling: boolean): void {
    if (!this.ball || !this.playerOne || !this.playerTwo) {
      return;
    }

    this.tackleSystem.resolve(
      this.ball,
      this.playerOne,
      this.playerTwo,
      wasP1Tackling,
      wasP2Tackling,
    );
  }

  private updateBallAndRules(dt: number, input: InputManager): void {
    if (!this.ball || !this.playerOne || !this.playerTwo) {
      return;
    }

    const previousZ = this.ball.position.z;
    this.ball.update(dt);
    resolveNetCollision(this.ball.position, this.ball.velocity, this.ball.radius);

    if (this.didCrossNet(previousZ, this.ball.position.z)) {
      this.playerOne.resetTouches();
      this.playerTwo.resetTouches();
    }

    const goal = evaluateGoal(this.ball, this.playerOne, this.playerTwo);
    if (goal) {
      this.recordGoal(goal.scorer, goal.points);
      return;
    }

    if (input.consumeHitP1Pressed() && this.playerOne.touchCount < 3) {
      if (this.playerOne.tryHitBall(this.ball)) {
        scoreState.lastTouchBy = "P1";
        this.playerTwo.resetTouches();
      }
    }
  }

  private didCrossNet(previousZ: number, currentZ: number): boolean {
    return (previousZ < 0 && currentZ >= 0) || (previousZ > 0 && currentZ <= 0);
  }

  private updateCamera(dt: number): void {
    if (this.ball) {
      const targetSide = this.ball.position.z < 0 ? -1 : 1;
      this.cameraSide += (targetSide - this.cameraSide) * Math.min(1, this.cameraLerpSpeed * dt);
      const camZ = this.cameraSide * 2;
      this.camera.position.z += (camZ - this.camera.position.z) * Math.min(1, this.cameraLerpSpeed * dt);
    }

    this.controls.target.set(0, 1, 0);
    this.camera.lookAt(0, 1, 0);
  }

  private recordGoal(scorer: Scorer, points = 1): void {
    if (scorer === "P1") {
      scoreState.p1 += points;
    } else {
      scoreState.p2 += points;
    }

    if (scoreState.p1 >= WIN_SCORE) {
      scoreState.winner = "P1";
    } else if (scoreState.p2 >= WIN_SCORE) {
      scoreState.winner = "P2";
    }

    this.goalSide = scorer;
    this.goalMessage = `${scorer} scores ${points} pt${points > 1 ? "s" : ""}!`;
    this.goalTimer = this.goalPauseMs;
    this.gameActive = false;
  }

  private resetAfterGoal(): void {
    if (this.ball) {
      if (this.goalSide === "P2") {
        this.ball.velocity.set(0, 2, -0.5);
        this.ball.position.set(1.5, 6, -3);
      } else {
        this.ball.velocity.set(0, 2, 0.5);
        this.ball.position.set(-1.5, 6, 3);
      }
    }

    this.playerOne?.resetForGoal();
    this.playerTwo?.resetForGoal();
    scoreState.lastTouchBy = null;
    this.goalSide = null;
    this.goalMessage = "";
    this.gameActive = true;
  }

  private onResize(container: HTMLElement): void {
    const width = container.clientWidth;
    const height = container.clientHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }
}
