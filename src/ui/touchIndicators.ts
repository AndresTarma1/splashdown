const CLASE_TOQUE_POR_CONTEO = ["", "active-1", "active-2", "active-3"];
const ETIQUETAS_FASE: Record<string, string> = {
  idle: "INACTIVO",
  reception: "RECEP",
  setup: "SET",
  spike: "REMATE",
};

export function updateTouchDots(
  puntos: HTMLDivElement[],
  conteo: number,
  etiqueta: HTMLSpanElement,
  fase: string,
): void {
  // Clampar a [0, 3] para que CLASE_TOQUE_POR_CONTEO nunca devuelva undefined/"".
  const conteoSeguro = Math.max(0, Math.min(conteo, 3));
  puntos.forEach((punto, indice) => {
    punto.className = "hud-touch-dot";
    if (indice < conteoSeguro) {
      const clase = CLASE_TOQUE_POR_CONTEO[conteoSeguro];
      if (clase) punto.classList.add(clase);
    }
  });

  etiqueta.textContent = ETIQUETAS_FASE[fase] || fase.toUpperCase();
}
