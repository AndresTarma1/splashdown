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
    font-family: 'Segoe UI', system-ui, sans-serif;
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
    filter: drop-shadow(0 2px 8px rgba(0,0,0,0.4));
  }
  .hud-score-box {
    background: rgba(10,10,10,0.75);
    backdrop-filter: blur(8px);
    border: 1px solid rgba(255,255,255,0.08);
    padding: 6px 18px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2px;
    min-width: 56px;
  }
  .hud-score-box:first-child { border-radius: 8px 0 0 8px; border-right: none; }
  .hud-score-box:last-child  { border-radius: 0 8px 8px 0; border-left: none; }
  .hud-score-label {
    font-size: 9px;
    letter-spacing: 2px;
    text-transform: uppercase;
    color: #666;
  }
  .hud-score-label.p1 { color: #6ac4ff; }
  .hud-score-label.p2 { color: #ff8a8a; }
  .hud-score-num {
    font-size: 30px;
    font-weight: 700;
    color: #eee;
    line-height: 1;
  }
  .hud-score-sep {
    background: rgba(10,10,10,0.75);
    backdrop-filter: blur(8px);
    border: 1px solid rgba(255,255,255,0.08);
    border-left: none; border-right: none;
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
    background: rgba(10,10,10,0.6);
    backdrop-filter: blur(6px);
    border: 1px solid rgba(255,255,255,0.06);
    border-radius: 4px;
    padding: 2px 8px;
  }

  /* ── Paneles de jugador ───────────────────────────────── */
  .hud-player-panel {
    position: absolute;
    bottom: 24px;
    background: rgba(10,10,10,0.65);
    backdrop-filter: blur(10px);
    border: 1px solid rgba(255,255,255,0.08);
    border-radius: 10px;
    padding: 10px 14px;
    min-width: 150px;
    display: flex;
    flex-direction: column;
    gap: 8px;
    filter: drop-shadow(0 2px 10px rgba(0,0,0,0.35));
  }
  .hud-player-panel.left  { left:  24px; }
  .hud-player-panel.right { right: 24px; }

  .hud-player-name {
    font-size: 11px;
    letter-spacing: 3px;
    text-transform: uppercase;
    color: #888;
    border-bottom: 1px solid rgba(255,255,255,0.06);
    padding-bottom: 6px;
  }
  .hud-player-name .name-p1 { color: #6ac4ff; }
  .hud-player-name .name-p2 { color: #ff8a8a; }

  /* Stamina */
  .hud-stamina-wrap {
    width: 100%;
    height: 6px;
    background: rgba(255,255,255,0.06);
    border-radius: 3px;
    overflow: hidden;
  }
  .hud-stamina-fill {
    height: 100%;
    border-radius: 3px;
    transition: width 0.15s ease-out;
  }
  .hud-stamina-fill.p1     { background: linear-gradient(90deg, #4a9eff, #6ac4ff); }
  .hud-stamina-fill.p2     { background: linear-gradient(90deg, #ff5555, #ff8a8a); }
  .hud-stamina-fill.low    { background: linear-gradient(90deg, #ff8800, #ffbb33); }

  /* Touch counter */
  .hud-touch-dots {
    display: flex;
    gap: 5px;
    align-items: center;
  }
  .hud-touch-dot {
    width: 9px; height: 9px;
    background: rgba(255,255,255,0.06);
    border: 1px solid rgba(255,255,255,0.1);
    border-radius: 50%;
    transition: background 0.12s, border-color 0.12s, box-shadow 0.12s;
  }
  .hud-touch-dot.active-1 { background: #eee; border-color: #eee; box-shadow: 0 0 4px rgba(255,255,255,0.3); }
  .hud-touch-dot.active-2 { background: #fa0; border-color: #fa0; box-shadow: 0 0 4px rgba(255,170,0,0.4); }
  .hud-touch-dot.active-3 { background: #f44; border-color: #f44; box-shadow: 0 0 4px rgba(255,68,68,0.4); }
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
    transform: translate(-50%, -50%) scale(0.95);
    pointer-events: none;
    opacity: 0;
    transition: opacity 0.25s ease-out, transform 0.25s ease-out;
    text-align: center;
    background: rgba(10,10,10,0.8);
    backdrop-filter: blur(12px);
    border: 1px solid rgba(255,255,255,0.12);
    border-radius: 14px;
    padding: 16px 40px;
  }
  .hud-goal-overlay.show { opacity: 1; transform: translate(-50%, -50%) scale(1); }
  .hud-goal-text {
    font-size: 52px;
    font-weight: 800;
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
    background: rgba(0,0,0,0.85);
    backdrop-filter: blur(6px);
    opacity: 0;
    transition: opacity 0.4s ease-out;
    pointer-events: auto;
    gap: 12px;
  }
  .hud-winner-overlay.show { opacity: 1; }
  .hud-winner-title {
    font-size: 48px;
    font-weight: 800;
    color: #eee;
    letter-spacing: 6px;
    text-transform: uppercase;
    border: 2px solid rgba(255,255,255,0.15);
    border-radius: 12px;
    padding: 10px 32px;
    background: rgba(255,255,255,0.04);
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
    font-weight: 700;
    color: #eee;
    background: rgba(255,255,255,0.06);
    border: 1px solid rgba(255,255,255,0.12);
    border-radius: 8px;
    letter-spacing: 3px;
    text-transform: uppercase;
    cursor: pointer;
    pointer-events: auto;
    transition: background 0.15s, border-color 0.15s;
  }
  .hud-winner-restart:hover {
    background: rgba(255,255,255,0.1);
    border-color: rgba(255,255,255,0.25);
  }

  /* ── Minimapa ─────────────────────────────────────────── */
  .hud-minimap {
    position: absolute;
    top: 16px;
    right: 16px;
    width: 96px;
    height: 130px;
    background: rgba(10,10,10,0.65);
    backdrop-filter: blur(8px);
    border: 1px solid rgba(255,255,255,0.1);
    border-radius: 6px;
    overflow: hidden;
  }
  .hud-minimap-court {
    position: absolute;
    border: 1px solid rgba(255,255,255,0.18);
    background: rgba(106,196,255,0.05);
  }
  .hud-minimap-net {
    position: absolute;
    left: 4px; right: 4px;
    top: 50%;
    height: 1px;
    background: rgba(255,255,255,0.3);
  }
  .hud-minimap-dot {
    position: absolute;
    width: 8px; height: 8px;
    border-radius: 50%;
    transform: translate(-50%, -50%);
    box-shadow: 0 0 4px rgba(0,0,0,0.7);
    transition: left 0.05s linear, top 0.05s linear;
  }
  .hud-minimap-dot.p1   { background: #6ac4ff; }
  .hud-minimap-dot.p2   { background: #ff8a8a; }
  .hud-minimap-dot.ball { width: 5px; height: 5px; background: #ffe066; }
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
        <span class="hud-touch-label">INACTIVO</span>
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
        <span class="hud-touch-label">INACTIVO</span>
      </div>
    </div>

    <div class="hud-goal-overlay" id="hud-goal">
      <div class="hud-goal-text">PUNTO!</div>
      <div class="hud-goal-sub" id="hud-goal-sub"></div>
    </div>

    <div class="hud-winner-overlay" id="hud-winner">
      <div class="hud-winner-title" id="hud-winner-title"></div>
      <div class="hud-winner-sub">FIN DEL JUEGO</div>
      <button class="hud-winner-restart" id="hud-restart-btn">JUGAR DE NUEVO</button>
    </div>

    <div class="hud-minimap" id="hud-minimap">
      <div class="hud-minimap-court" id="hud-minimap-court"></div>
      <div class="hud-minimap-net"></div>
      <div class="hud-minimap-dot p1" id="hud-minimap-p1"></div>
      <div class="hud-minimap-dot p2" id="hud-minimap-p2"></div>
      <div class="hud-minimap-dot ball" id="hud-minimap-ball"></div>
    </div>
  `;
  return raiz;
}
