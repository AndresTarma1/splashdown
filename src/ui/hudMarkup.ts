/* ============================================================
   HUD — estilo flat, cuadrado, sin degradados
   ============================================================ */
export const ESTILO_HUD = `
  #splashdown-hud {
    position: absolute;
    top: 0; left: 0; right: 0; bottom: 0;
    pointer-events: none;
    user-select: none;
    z-index: 10;
  }

  /* ── Marcador central ─────────────────────────────────── */
  .hud-score {
    position: absolute;
    top: 16px;
    left: 50%;
    transform: translateX(-50%);
    display: flex;
    align-items: stretch;
    gap: 0;
  }
  .hud-score-box {
    background: #111;
    border: 2px solid #333;
    padding: 6px 18px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2px;
    min-width: 56px;
  }
  .hud-score-box:first-child { border-right: 0; }
  .hud-score-box:last-child  { border-left:  0; }
  .hud-score-label {
    font-size: 9px;
    letter-spacing: 2px;
    text-transform: uppercase;
    color: #666;
  }
  .hud-score-label.p1 { color: #4af; }
  .hud-score-label.p2 { color: #f66; }
  .hud-score-num {
    font-size: 30px;
    font-weight: bold;
    color: #eee;
    line-height: 1;
  }
  .hud-score-sep {
    background: #111;
    border: 2px solid #333;
    border-left: 0; border-right: 0;
    padding: 6px 10px;
    font-size: 24px;
    color: #444;
    display: flex;
    align-items: center;
  }
  .hud-cam-label {
    position: absolute;
    top: calc(100% + 6px);
    left: 50%;
    transform: translateX(-50%);
    font-size: 10px;
    letter-spacing: 2px;
    color: #555;
    text-transform: uppercase;
    background: #111;
    border: 1px solid #333;
    padding: 2px 8px;
  }

  /* ── Paneles de jugador ───────────────────────────────── */
  .hud-player-panel {
    position: absolute;
    bottom: 24px;
    background: #111;
    border: 2px solid #333;
    padding: 10px 14px;
    min-width: 150px;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .hud-player-panel.left  { left:  24px; }
  .hud-player-panel.right { right: 24px; }

  .hud-player-name {
    font-size: 11px;
    letter-spacing: 3px;
    text-transform: uppercase;
    color: #888;
    border-bottom: 1px solid #2a2a2a;
    padding-bottom: 6px;
  }
  .hud-player-name .name-p1 { color: #4af; }
  .hud-player-name .name-p2 { color: #f66; }

  /* Stamina */
  .hud-stamina-wrap {
    width: 100%;
    height: 6px;
    background: #222;
    border: 1px solid #333;
  }
  .hud-stamina-fill {
    height: 100%;
    transition: width 0.1s;
  }
  .hud-stamina-fill.p1     { background: #4af; }
  .hud-stamina-fill.p2     { background: #f66; }
  .hud-stamina-fill.low    { background: #fa0; }

  /* Touch counter */
  .hud-touch-dots {
    display: flex;
    gap: 5px;
    align-items: center;
  }
  .hud-touch-dot {
    width: 9px; height: 9px;
    background: #2a2a2a;
    border: 1px solid #444;
  }
  .hud-touch-dot.active-1 { background: #eee; border-color: #eee; }
  .hud-touch-dot.active-2 { background: #fa0; border-color: #fa0; }
  .hud-touch-dot.active-3 { background: #f44; border-color: #f44; }
  .hud-touch-label {
    font-size: 9px;
    color: #555;
    margin-left: 4px;
    letter-spacing: 1px;
    text-transform: uppercase;
  }

  /* ── Mensaje de gol ───────────────────────────────────── */
  .hud-goal-overlay {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    pointer-events: none;
    opacity: 0;
    transition: opacity 0.2s;
    text-align: center;
    background: #111;
    border: 3px solid #eee;
    padding: 14px 36px;
  }
  .hud-goal-overlay.show { opacity: 1; }
  .hud-goal-text {
    font-size: 52px;
    font-weight: bold;
    color: #eee;
    letter-spacing: 8px;
  }
  .hud-goal-sub {
    font-size: 14px;
    color: #888;
    margin-top: 6px;
    letter-spacing: 2px;
    text-transform: uppercase;
  }

  /* ── Pantalla de ganador ──────────────────────────────── */
  .hud-winner-overlay {
    position: absolute;
    top: 0; left: 0; right: 0; bottom: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    background: rgba(0,0,0,0.88);
    opacity: 0;
    transition: opacity 0.4s;
    pointer-events: auto;
    gap: 12px;
  }
  .hud-winner-overlay.show { opacity: 1; }
  .hud-winner-title {
    font-size: 48px;
    font-weight: bold;
    color: #eee;
    letter-spacing: 6px;
    text-transform: uppercase;
    border: 3px solid #eee;
    padding: 10px 32px;
  }
  .hud-winner-sub {
    font-size: 14px;
    color: #555;
    letter-spacing: 4px;
    text-transform: uppercase;
  }
  .hud-winner-restart {
    margin-top: 20px;
    padding: 10px 28px;
    font-size: 13px;
    font-weight: bold;
    color: #eee;
    background: #111;
    border: 2px solid #555;
    letter-spacing: 3px;
    text-transform: uppercase;
    cursor: pointer;
    pointer-events: auto;
    transition: border-color 0.15s, color 0.15s;
  }
  .hud-winner-restart:hover {
    border-color: #eee;
    color: #fff;
  }
`;

export function instalarEstilosHUD(): void {
  if (document.getElementById("splashdown-hud-style")) return;
  const estilo = document.createElement("style");
  estilo.id = "splashdown-hud-style";
  estilo.textContent = ESTILO_HUD;
  document.head.appendChild(estilo);
}

export function crearRaizHUD(): HTMLDivElement {
  const raiz = document.createElement("div");
  raiz.id = "splashdown-hud";
  raiz.innerHTML = `
    <div class="hud-score">
      <div class="hud-score-box">
        <span class="hud-score-label p1">P1</span>
        <span class="hud-score-num" id="hud-score-p1">0</span>
      </div>
      <div class="hud-score-sep">:</div>
      <div class="hud-score-box">
        <span class="hud-score-label p2">P2</span>
        <span class="hud-score-num" id="hud-score-p2">0</span>
      </div>
      <span class="hud-cam-label" id="hud-cam-label"></span>
    </div>

    <div class="hud-player-panel left">
      <div class="hud-player-name"><span class="name-p1">P1</span></div>
      <div class="hud-stamina-wrap">
        <div class="hud-stamina-fill p1" id="hud-stamina-p1" style="width:100%"></div>
      </div>
      <div class="hud-touch-dots" id="hud-touch-p1">
        <div class="hud-touch-dot"></div>
        <div class="hud-touch-dot"></div>
        <div class="hud-touch-dot"></div>
        <span class="hud-touch-label">IDLE</span>
      </div>
    </div>

    <div class="hud-player-panel right">
      <div class="hud-player-name"><span class="name-p2">P2</span></div>
      <div class="hud-stamina-wrap">
        <div class="hud-stamina-fill p2" id="hud-stamina-p2" style="width:100%"></div>
      </div>
      <div class="hud-touch-dots" id="hud-touch-p2">
        <div class="hud-touch-dot"></div>
        <div class="hud-touch-dot"></div>
        <div class="hud-touch-dot"></div>
        <span class="hud-touch-label">IDLE</span>
      </div>
    </div>

    <div class="hud-goal-overlay" id="hud-goal">
      <div class="hud-goal-text">POINT!</div>
      <div class="hud-goal-sub" id="hud-goal-sub"></div>
    </div>

    <div class="hud-winner-overlay" id="hud-winner">
      <div class="hud-winner-title" id="hud-winner-title"></div>
      <div class="hud-winner-sub">GAME OVER</div>
      <button class="hud-winner-restart" id="hud-restart-btn">PLAY AGAIN</button>
    </div>
  `;
  return raiz;
}
