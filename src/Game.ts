import { PoolScene } from "./scene/PoolScene";
import { InputManager } from "./InputManager";
import { HUD } from "./ui/HUD";
import { createPauseOverlay } from "./ui/PauseOverlay";
import { scoreState } from "./utilidades/GameState";

export class Game {
  private scene: PoolScene;
  private input: InputManager;
  private hud: HUD;
  private lastTime = 0;
  private running = false;
  private paused = false;
  private pauseOverlay: HTMLDivElement;

  constructor(container: HTMLElement) {
    this.input = new InputManager();
    this.scene = new PoolScene(container);
    this.hud = new HUD();
    this.pauseOverlay = createPauseOverlay();

    container.appendChild(this.pauseOverlay);
    this.running = true;
    this.lastTime = performance.now();
  }

  start(): void {
    this.loop(performance.now());
  }

  private loop = (time: number): void => {
    if (!this.running) return;

    const dt = Math.min((time - this.lastTime) / 1000, 0.05);
    this.lastTime = time;
    this.update(dt);
    this.render();
    requestAnimationFrame(this.loop);
  };

  private update(dt: number): void {
    this.input.update();
    this.updatePauseState();

    if (this.paused) {
      return;
    }

    this.scene.update(dt, this.input);
    this.updateHud();
  }

  private updatePauseState(): void {
    if (!this.input.consumePausePressed()) {
      return;
    }

    this.paused = !this.paused;
    this.pauseOverlay.style.display = this.paused ? "flex" : "none";
  }

  private updateHud(): void {
    if (!this.scene.playerOne || !this.scene.playerTwo) {
      return;
    }

    this.hud.update({
      p1Score: scoreState.p1,
      p2Score: scoreState.p2,
      p1Stamina: this.scene.playerOne.staminaPercent,
      p2Stamina: this.scene.playerTwo.staminaPercent,
      p1TouchCount: this.scene.playerOne.touchCount,
      p2TouchCount: this.scene.playerTwo.touchCount,
      p1TouchPhase: this.scene.playerOne.touchPhase,
      p2TouchPhase: this.scene.playerTwo.touchPhase,
      goalMessage: this.scene.goalMessage,
      winner: scoreState.winner,
    });
  }

  private render(): void {
    this.scene.renderer.render(this.scene.scene, this.scene.camera);
  }
}
