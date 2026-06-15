const CLASE_TOQUE_POR_CONTEO = ["", "active-1", "active-2", "active-3"];
const ETIQUETAS_FASE: Record<string, string> = {
  idle: "IDLE",
  reception: "RECEP",
  setup: "SET",
  spike: "SPIKE",
};

export function updateTouchDots(
  puntos: HTMLDivElement[],
  conteo: number,
  etiqueta: HTMLSpanElement,
  fase: string,
): void {
  puntos.forEach((punto, indice) => {
    punto.className = "hud-touch-dot";
    if (indice < conteo) {
      punto.classList.add(CLASE_TOQUE_POR_CONTEO[conteo] || "");
    }
  });

  etiqueta.textContent = ETIQUETAS_FASE[fase] || fase.toUpperCase();
}
