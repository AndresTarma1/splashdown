import { createHudRoot, installHudStyles } from "./hudMarkup";
import { HUDState } from "./HUDState";
import { updateTouchDots } from "./touchIndicators";

export class HUD {
  private readonly p1ScoreEl: HTMLSpanElement;
  private readonly p2ScoreEl: HTMLSpanElement;
  private readonly p1StaminaBar: HTMLDivElement;
  private readonly p2StaminaBar: HTMLDivElement;
  private readonly p1Dots: HTMLDivElement[];
  private readonly p2Dots: HTMLDivElement[];
  private readonly p1TouchLabel: HTMLSpanElement;
  private readonly p2TouchLabel: HTMLSpanElement;
  private readonly goalOverlay: HTMLDivElement;
  private readonly goalSub: HTMLDivElement;
  private readonly winnerOverlay: HTMLDivElement;
  private readonly winnerTitle: HTMLDivElement;

  constructor() {
    installHudStyles();

    const root = createHudRoot();
    document.body.appendChild(root);

    this.p1ScoreEl = getHudElement("hud-score-p1", HTMLSpanElement);
    this.p2ScoreEl = getHudElement("hud-score-p2", HTMLSpanElement);
    this.p1StaminaBar = getHudElement("hud-stamina-p1", HTMLDivElement);
    this.p2StaminaBar = getHudElement("hud-stamina-p2", HTMLDivElement);
    this.goalOverlay = getHudElement("hud-goal", HTMLDivElement);
    this.goalSub = getHudElement("hud-goal-sub", HTMLDivElement);
    this.winnerOverlay = getHudElement("hud-winner", HTMLDivElement);
    this.winnerTitle = getHudElement("hud-winner-title", HTMLDivElement);

    const p1DotsContainer = getHudElement("hud-touch-p1", HTMLDivElement);
    const p2DotsContainer = getHudElement("hud-touch-p2", HTMLDivElement);
    this.p1Dots = Array.from(p1DotsContainer.querySelectorAll(".hud-touch-dot"));
    this.p2Dots = Array.from(p2DotsContainer.querySelectorAll(".hud-touch-dot"));
    this.p1TouchLabel = getRequiredChild(p1DotsContainer, ".hud-touch-label");
    this.p2TouchLabel = getRequiredChild(p2DotsContainer, ".hud-touch-label");

    const restartBtn = getHudElement("hud-restart-btn", HTMLButtonElement);
    restartBtn.addEventListener("click", () => {
      location.reload();
    });
  }

  update(state: HUDState): void {
    this.p1ScoreEl.textContent = String(state.p1Score);
    this.p2ScoreEl.textContent = String(state.p2Score);

    this.updateStaminaBar(this.p1StaminaBar, state.p1Stamina);
    this.updateStaminaBar(this.p2StaminaBar, state.p2Stamina);
    updateTouchDots(this.p1Dots, state.p1TouchCount, this.p1TouchLabel, state.p1TouchPhase);
    updateTouchDots(this.p2Dots, state.p2TouchCount, this.p2TouchLabel, state.p2TouchPhase);

    this.goalOverlay.classList.toggle("show", !!state.goalMessage);
    this.goalSub.textContent = state.goalMessage;

    this.winnerOverlay.classList.toggle("show", !!state.winner);
    if (state.winner) {
      const isP1 = state.winner === "P1";
      this.winnerTitle.textContent = `${isP1 ? "P1" : "P2"} Wins!`;
      this.winnerTitle.style.color = isP1 ? "#4a9eff" : "#ff6b6b";
    }
  }

  private updateStaminaBar(bar: HTMLDivElement, staminaPercent: number): void {
    const stamina = Math.max(0, Math.min(100, staminaPercent * 100));
    bar.style.width = `${stamina}%`;
    bar.classList.toggle("low", stamina < 25);
  }
}

function getHudElement<T extends HTMLElement>(
  id: string,
  elementType: { new (): T },
): T {
  const element = document.getElementById(id);
  if (!(element instanceof elementType)) {
    throw new Error(`HUD element #${id} is missing or has the wrong type.`);
  }
  return element;
}

function getRequiredChild<T extends HTMLElement>(root: HTMLElement, selector: string): T {
  const element = root.querySelector(selector);
  if (!(element instanceof HTMLElement)) {
    throw new Error(`HUD child ${selector} is missing.`);
  }
  return element as T;
}
