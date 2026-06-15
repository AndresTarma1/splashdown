interface HUDState {
  p1Score: number;
  p2Score: number;
  p1Stamina: number;
  p2Stamina: number;
  p1TouchCount: number;
  p2TouchCount: number;
  p1TouchPhase: string;
  p2TouchPhase: string;
  goalMessage: string;
  winner: string | null;
}

export class HUD {
  private readonly root: HTMLDivElement;
  private readonly p1ScoreEl: HTMLSpanElement;
  private readonly p2ScoreEl: HTMLSpanElement;
  private readonly p1StaminaBar: HTMLDivElement;
  private readonly p2StaminaBar: HTMLDivElement;
  private readonly p1Dots: HTMLDivElement[];
  private readonly p2Dots: HTMLDivElement[];
  private readonly goalOverlay: HTMLDivElement;
  private readonly winnerOverlay: HTMLDivElement;

  constructor() {
    const style = document.createElement('style');
    style.textContent = `
      #splashdown-hud {
        position: absolute;
        top: 0; left: 0; right: 0; bottom: 0;
        pointer-events: none;
        font-family: 'Segoe UI', system-ui, sans-serif;
        user-select: none;
        z-index: 10;
      }
      .hud-score {
        position: absolute;
        top: 20px;
        left: 50%;
        transform: translateX(-50%);
        display: flex;
        align-items: center;
        gap: 24px;
        background: rgba(0,0,0,0.55);
        padding: 8px 24px;
        border-radius: 12px;
        backdrop-filter: blur(6px);
      }
      .hud-score .score {
        font-size: 32px;
        font-weight: 800;
        color: #fff;
        min-width: 40px;
        text-align: center;
      }
      .hud-score .score-p1 { color: #4a9eff; }
      .hud-score .score-p2 { color: #ff6b6b; }
      .hud-score .colon { color: rgba(255,255,255,0.4); font-size: 28px; font-weight: 300; }

      .hud-player-panel {
        position: absolute;
        bottom: 30px;
        display: flex;
        flex-direction: column;
        gap: 6px;
        background: rgba(0,0,0,0.55);
        padding: 12px 18px;
        border-radius: 10px;
        backdrop-filter: blur(6px);
        min-width: 160px;
      }
      .hud-player-panel.left { left: 30px; }
      .hud-player-panel.right { right: 30px; }

      .hud-player-name {
        font-size: 14px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 1px;
        color: #fff;
      }
      .hud-player-name .name-p1 { color: #4a9eff; }
      .hud-player-name .name-p2 { color: #ff6b6b; }

      .hud-stamina-wrap {
        width: 100%;
        height: 10px;
        background: rgba(255,255,255,0.12);
        border-radius: 5px;
        overflow: hidden;
      }
      .hud-stamina-fill {
        height: 100%;
        border-radius: 5px;
        transition: width 0.1s ease;
      }
      .hud-stamina-fill.p1 { background: linear-gradient(90deg, #4a9eff, #2d7de0); }
      .hud-stamina-fill.p2 { background: linear-gradient(90deg, #ff6b6b, #e04545); }
      .hud-stamina-fill.low { background: linear-gradient(90deg, #ffd93d, #ff6b35); }

      .hud-touch-dots {
        display: flex;
        gap: 6px;
        align-items: center;
      }
      .hud-touch-dot {
        width: 10px;
        height: 10px;
        border-radius: 50%;
        background: rgba(255,255,255,0.2);
        transition: all 0.15s ease;
        border: 1.5px solid rgba(255,255,255,0.15);
      }
      .hud-touch-dot.active-1 { background: #fff; border-color: #fff; box-shadow: 0 0 6px rgba(255,255,255,0.6); }
      .hud-touch-dot.active-2 { background: #ffd93d; border-color: #ffd93d; box-shadow: 0 0 6px rgba(255,217,61,0.6); }
      .hud-touch-dot.active-3 { background: #ff4757; border-color: #ff4757; box-shadow: 0 0 6px rgba(255,71,87,0.6); }
      .hud-touch-label {
        font-size: 11px;
        color: rgba(255,255,255,0.5);
        margin-left: 4px;
        font-weight: 500;
        text-transform: uppercase;
      }

      .hud-goal-overlay {
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        pointer-events: none;
        opacity: 0;
        transition: opacity 0.3s ease;
        text-align: center;
      }
      .hud-goal-overlay.show { opacity: 1; }
      .hud-goal-text {
        font-size: 72px;
        font-weight: 900;
        color: #fff;
        text-shadow: 0 0 40px rgba(255,255,255,0.5), 0 4px 20px rgba(0,0,0,0.6);
        letter-spacing: 6px;
        animation: goalPulse 0.6s ease-in-out infinite alternate;
      }
      @keyframes goalPulse {
        from { transform: scale(1); }
        to { transform: scale(1.08); }
      }
      .hud-goal-sub {
        font-size: 20px;
        color: rgba(255,255,255,0.7);
        margin-top: 8px;
        text-shadow: 0 2px 10px rgba(0,0,0,0.5);
        font-weight: 600;
      }

      .hud-winner-overlay {
        position: absolute;
        top: 0; left: 0; right: 0; bottom: 0;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        background: rgba(0,0,0,0.75);
        backdrop-filter: blur(8px);
        opacity: 0;
        transition: opacity 0.5s ease;
        pointer-events: auto;
      }
      .hud-winner-overlay.show { opacity: 1; }
      .hud-winner-title {
        font-size: 56px;
        font-weight: 900;
        color: #fff;
        text-shadow: 0 0 40px rgba(255,255,255,0.3);
        margin-bottom: 8px;
      }
      .hud-winner-sub {
        font-size: 22px;
        color: rgba(255,255,255,0.7);
        font-weight: 500;
      }
      .hud-winner-restart {
        margin-top: 32px;
        padding: 12px 32px;
        font-size: 16px;
        font-weight: 700;
        color: #fff;
        background: rgba(255,255,255,0.15);
        border: 2px solid rgba(255,255,255,0.3);
        border-radius: 8px;
        cursor: pointer;
        pointer-events: auto;
        transition: all 0.2s ease;
      }
      .hud-winner-restart:hover {
        background: rgba(255,255,255,0.25);
        border-color: rgba(255,255,255,0.5);
      }
    `;
    document.head.appendChild(style);

    this.root = document.createElement('div');
    this.root.id = 'splashdown-hud';

    this.root.innerHTML = `
      <div class="hud-score">
        <span class="score score-p1" id="hud-score-p1">0</span>
        <span class="colon">:</span>
        <span class="score score-p2" id="hud-score-p2">0</span>
      </div>

      <div class="hud-player-panel left">
        <div class="hud-player-name"><span class="name-p1">P1</span></div>
        <div class="hud-stamina-wrap"><div class="hud-stamina-fill p1" id="hud-stamina-p1" style="width:100%"></div></div>
        <div class="hud-touch-dots" id="hud-touch-p1">
          <div class="hud-touch-dot"></div>
          <div class="hud-touch-dot"></div>
          <div class="hud-touch-dot"></div>
          <span class="hud-touch-label">IDLE</span>
        </div>
      </div>

      <div class="hud-player-panel right">
        <div class="hud-player-name"><span class="name-p2">P2</span></div>
        <div class="hud-stamina-wrap"><div class="hud-stamina-fill p2" id="hud-stamina-p2" style="width:100%"></div></div>
        <div class="hud-touch-dots" id="hud-touch-p2">
          <div class="hud-touch-dot"></div>
          <div class="hud-touch-dot"></div>
          <div class="hud-touch-dot"></div>
          <span class="hud-touch-label">IDLE</span>
        </div>
      </div>

      <div class="hud-goal-overlay" id="hud-goal">
        <div class="hud-goal-text">GOAL!</div>
        <div class="hud-goal-sub" id="hud-goal-sub"></div>
      </div>

      <div class="hud-winner-overlay" id="hud-winner">
        <div class="hud-winner-title" id="hud-winner-title"></div>
        <div class="hud-winner-sub">Game Over</div>
        <button class="hud-winner-restart" id="hud-restart-btn">Play Again</button>
      </div>
    `;

    document.body.appendChild(this.root);

    this.p1ScoreEl = document.getElementById('hud-score-p1') as HTMLSpanElement;
    this.p2ScoreEl = document.getElementById('hud-score-p2') as HTMLSpanElement;
    this.p1StaminaBar = document.getElementById('hud-stamina-p1') as HTMLDivElement;
    this.p2StaminaBar = document.getElementById('hud-stamina-p2') as HTMLDivElement;
    this.goalOverlay = document.getElementById('hud-goal') as HTMLDivElement;
    this.winnerOverlay = document.getElementById('hud-winner') as HTMLDivElement;

    const p1DotsContainer = document.getElementById('hud-touch-p1') as HTMLDivElement;
    const p2DotsContainer = document.getElementById('hud-touch-p2') as HTMLDivElement;
    this.p1Dots = Array.from(p1DotsContainer.querySelectorAll('.hud-touch-dot'));
    this.p2Dots = Array.from(p2DotsContainer.querySelectorAll('.hud-touch-dot'));
    this.p1TouchLabel = p1DotsContainer.querySelector('.hud-touch-label') as HTMLSpanElement;
    this.p2TouchLabel = p2DotsContainer.querySelector('.hud-touch-label') as HTMLSpanElement;

    const restartBtn = document.getElementById('hud-restart-btn') as HTMLButtonElement;
    restartBtn.addEventListener('click', () => {
      location.reload();
    });
  }

  private p1TouchLabel!: HTMLSpanElement;
  private p2TouchLabel!: HTMLSpanElement;

  update(state: HUDState): void {
    this.p1ScoreEl.textContent = String(state.p1Score);
    this.p2ScoreEl.textContent = String(state.p2Score);

    const p1Stamina = Math.max(0, Math.min(100, state.p1Stamina * 100));
    const p2Stamina = Math.max(0, Math.min(100, state.p2Stamina * 100));
    this.p1StaminaBar.style.width = `${p1Stamina}%`;
    this.p2StaminaBar.style.width = `${p2Stamina}%`;
    this.p1StaminaBar.classList.toggle('low', p1Stamina < 25);
    this.p2StaminaBar.classList.toggle('low', p2Stamina < 25);

    this.updateTouchDots(this.p1Dots, state.p1TouchCount, this.p1TouchLabel, state.p1TouchPhase);
    this.updateTouchDots(this.p2Dots, state.p2TouchCount, this.p2TouchLabel, state.p2TouchPhase);

    this.goalOverlay.classList.toggle('show', !!state.goalMessage);
    const goalSub = document.getElementById('hud-goal-sub') as HTMLDivElement;
    goalSub.textContent = state.goalMessage;

    const showWinner = !!state.winner;
    this.winnerOverlay.classList.toggle('show', showWinner);
    if (state.winner) {
      const titleEl = document.getElementById('hud-winner-title') as HTMLDivElement;
      const isP1 = state.winner === 'P1';
      titleEl.textContent = `${isP1 ? 'P1' : 'P2'} Wins!`;
      titleEl.style.color = isP1 ? '#4a9eff' : '#ff6b6b';
    }
  }

  private updateTouchDots(dots: HTMLDivElement[], count: number, label: HTMLSpanElement, phase: string): void {
    const classMap = ['', 'active-1', 'active-2', 'active-3'];
    dots.forEach((dot, i) => {
      dot.className = 'hud-touch-dot';
      if (i < count) {
        dot.classList.add(classMap[count] || '');
      }
    });
    const phaseMap: Record<string, string> = { idle: 'IDLE', reception: 'RECEP', setup: 'SET', spike: 'SPIKE' };
    label.textContent = phaseMap[phase] || phase.toUpperCase();
  }
}