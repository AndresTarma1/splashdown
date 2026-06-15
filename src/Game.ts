import { PoolScene } from './scene/PoolScene';
import { InputManager } from './InputManager';
import { HUD } from './ui/HUD';
import { scoreState } from './utilidades/GameState';

export class Game {
  private scene: PoolScene;
  private input: InputManager;
  private hud: HUD;
  private lastTime: number = 0;
  private running: boolean = false;
  private paused: boolean = false;
  private pauseOverlay: HTMLDivElement;

  constructor(container: HTMLElement) {
    this.input = new InputManager();
    this.scene = new PoolScene(container);
    this.hud = new HUD();
    
    // Crear elemento de interfaz de pausa
    this.pauseOverlay = document.createElement('div');
    this.pauseOverlay.style.position = 'absolute';
    this.pauseOverlay.style.top = '0';
    this.pauseOverlay.style.left = '0';
    this.pauseOverlay.style.width = '100%';
    this.pauseOverlay.style.height = '100%';
    this.pauseOverlay.style.backgroundColor = 'rgba(0, 0, 0, 0.55)';
    this.pauseOverlay.style.display = 'none';
    this.pauseOverlay.style.flexDirection = 'column';
    this.pauseOverlay.style.justifyContent = 'center';
    this.pauseOverlay.style.alignItems = 'center';
    this.pauseOverlay.style.color = '#ffffff';
    this.pauseOverlay.style.fontFamily = '"Outfit", "Inter", sans-serif';
    this.pauseOverlay.style.fontSize = '32px';
    this.pauseOverlay.style.fontWeight = 'bold';
    this.pauseOverlay.style.zIndex = '1000';
    this.pauseOverlay.style.backdropFilter = 'blur(6px)';
    (this.pauseOverlay.style as unknown as Record<string, string>)['webkitBackdropFilter'] = 'blur(6px)';
    
    this.pauseOverlay.innerHTML = `
      <div style="background: rgba(18, 30, 49, 0.9); padding: 35px 55px; border-radius: 20px; border: 2.5px solid #5bb6ff; text-align: center; box-shadow: 0 10px 40px rgba(0,0,0,0.6); animation: fadeIn 0.25s ease-out;">
        <div style="color: #5bb6ff; font-size: 34px; margin-bottom: 12px; text-transform: uppercase; letter-spacing: 3px; font-weight: 900; text-shadow: 0 0 15px rgba(91,182,255,0.4);">JUEGO PAUSADO</div>
        <div style="font-size: 16px; font-weight: normal; color: #a9ddff; opacity: 0.95;">Presiona ESC o START para reanudar el partido</div>
      </div>
      <style>
        @keyframes fadeIn {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }
      </style>
    `;
    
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

    if (this.input.consumePausePressed()) {
      this.paused = !this.paused;
      this.pauseOverlay.style.display = this.paused ? 'flex' : 'none';
    }

    if (this.paused) {
      return; // Omitir actualización de físicas / juego cuando está pausado
    }

    this.scene.update(dt, this.input);

    if (this.scene.playerOne && this.scene.playerTwo) {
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
  }

  private render(): void {
    this.scene.renderer.render(this.scene.scene, this.scene.camera);
  }
}
