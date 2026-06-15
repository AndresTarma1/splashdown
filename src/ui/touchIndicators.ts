const TOUCH_CLASS_BY_COUNT = ["", "active-1", "active-2", "active-3"];
const PHASE_LABELS: Record<string, string> = {
  idle: "IDLE",
  reception: "RECEP",
  setup: "SET",
  spike: "SPIKE",
};

export function updateTouchDots(
  dots: HTMLDivElement[],
  count: number,
  label: HTMLSpanElement,
  phase: string,
): void {
  dots.forEach((dot, index) => {
    dot.className = "hud-touch-dot";
    if (index < count) {
      dot.classList.add(TOUCH_CLASS_BY_COUNT[count] || "");
    }
  });

  label.textContent = PHASE_LABELS[phase] || phase.toUpperCase();
}
