import { PoolScene } from './scene/PoolScene';
import { InputManager } from './InputManager';

export class Game {
  private scene: PoolScene;
  private input: InputManager;
  private lastTime: number = 0;
  private running: boolean = false;

  constructor(container: HTMLElement) {
    this.input = new InputManager();
    this.scene = new PoolScene(container);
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
    this.scene.update(dt, this.input);
  }

  private render(): void {
    this.scene.renderer.render(this.scene.scene, this.scene.camera);
  }
}
