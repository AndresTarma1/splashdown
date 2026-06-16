import { crearRaizHUD, instalarEstilosHUD } from "./hudMarkup";
import { EstadoHUD, PosicionPlana } from "./HUDState";
import { updateTouchDots } from "./touchIndicators";
import { limitesActuales, limitesDeck } from "../utilidades/GameState";

export class HUD {
  private readonly elemPuntuacionP1: HTMLSpanElement;
  private readonly elemPuntuacionP2: HTMLSpanElement;
  private readonly barraStaminaP1: HTMLDivElement;
  private readonly barraStaminaP2: HTMLDivElement;
  private readonly puntosP1: HTMLDivElement[];
  private readonly puntosP2: HTMLDivElement[];
  private readonly etiquetaToqueP1: HTMLSpanElement;
  private readonly etiquetaToqueP2: HTMLSpanElement;
  private readonly superposicionGol: HTMLDivElement;
  private readonly subGol: HTMLDivElement;
  private readonly superposicionGanador: HTMLDivElement;
  private readonly tituloGanador: HTMLDivElement;
  private readonly etiquetaCamara: HTMLSpanElement;
  private readonly minimapaCancha: HTMLDivElement;
  private readonly minimapaP1: HTMLDivElement;
  private readonly minimapaP2: HTMLDivElement;
  private readonly minimapaBalon: HTMLDivElement;

  constructor() {
    instalarEstilosHUD();

    const raiz = crearRaizHUD();
    document.body.appendChild(raiz);

    this.elemPuntuacionP1 = obtenerElementoHUD("hud-score-p1", HTMLSpanElement);
    this.elemPuntuacionP2 = obtenerElementoHUD("hud-score-p2", HTMLSpanElement);
    this.barraStaminaP1 = obtenerElementoHUD("hud-stamina-p1", HTMLDivElement);
    this.barraStaminaP2 = obtenerElementoHUD("hud-stamina-p2", HTMLDivElement);
    this.superposicionGol = obtenerElementoHUD("hud-goal", HTMLDivElement);
    this.subGol = obtenerElementoHUD("hud-goal-sub", HTMLDivElement);
    this.superposicionGanador = obtenerElementoHUD("hud-winner", HTMLDivElement);
    this.tituloGanador = obtenerElementoHUD("hud-winner-title", HTMLDivElement);
    this.etiquetaCamara = obtenerElementoHUD("hud-cam-label", HTMLSpanElement);

    const contenedorPuntosP1 = obtenerElementoHUD("hud-touch-p1", HTMLDivElement);
    const contenedorPuntosP2 = obtenerElementoHUD("hud-touch-p2", HTMLDivElement);
    this.puntosP1 = Array.from(contenedorPuntosP1.querySelectorAll(".hud-touch-dot"));
    this.puntosP2 = Array.from(contenedorPuntosP2.querySelectorAll(".hud-touch-dot"));
    this.etiquetaToqueP1 = obtenerHijoRequerido(contenedorPuntosP1, ".hud-touch-label");
    this.etiquetaToqueP2 = obtenerHijoRequerido(contenedorPuntosP2, ".hud-touch-label");

    const botonReinicio = obtenerElementoHUD("hud-restart-btn", HTMLButtonElement);
    botonReinicio.addEventListener("click", () => {
      location.reload();
    });

    this.minimapaCancha = obtenerElementoHUD("hud-minimap-court", HTMLDivElement);
    this.minimapaP1     = obtenerElementoHUD("hud-minimap-p1", HTMLDivElement);
    this.minimapaP2     = obtenerElementoHUD("hud-minimap-p2", HTMLDivElement);
    this.minimapaBalon  = obtenerElementoHUD("hud-minimap-ball", HTMLDivElement);
  }

  update(estado: EstadoHUD): void {
    this.elemPuntuacionP1.textContent = String(estado.puntuacionP1);
    this.elemPuntuacionP2.textContent = String(estado.puntuacionP2);

    this.updateStaminaBar(this.barraStaminaP1, estado.staminaP1);
    this.updateStaminaBar(this.barraStaminaP2, estado.staminaP2);
    updateTouchDots(this.puntosP1, estado.toquesP1, this.etiquetaToqueP1, estado.faseToqueP1);
    updateTouchDots(this.puntosP2, estado.toquesP2, this.etiquetaToqueP2, estado.faseToqueP2);

    this.superposicionGol.classList.toggle("show", !!estado.mensajeGol);
    this.subGol.textContent = estado.mensajeGol;
    this.etiquetaCamara.textContent = estado.modoCamara;

    this.superposicionGanador.classList.toggle("show", !!estado.ganador);
    if (estado.ganador) {
      const esP1 = estado.ganador === "P1";
      this.tituloGanador.textContent = `${esP1 ? "P1" : "P2"} GANA!`;
      this.tituloGanador.style.color = esP1 ? "#4a9eff" : "#ff6b6b";
    }

    this.actualizarMinimapa(estado);
  }

  /** Minimapa sencillo: vista cenital (X,Z) de toda la zona transitable. */
  private actualizarMinimapa(estado: EstadoHUD): void {
    // El rectangulo de la cancha (area de agua) se redibuja cada frame
    // relativo al area total del deck: es un costo minimo y evita quedarse
    // con los limites de fallback si el modelo aun no habia cargado.
    const left   = this.normalizar(limitesActuales.minX, limitesDeck.minX, limitesDeck.maxX) * 100;
    const right  = this.normalizar(limitesActuales.maxX, limitesDeck.minX, limitesDeck.maxX) * 100;
    const top    = this.normalizar(limitesActuales.minZ, limitesDeck.minZ, limitesDeck.maxZ) * 100;
    const bottom = this.normalizar(limitesActuales.maxZ, limitesDeck.minZ, limitesDeck.maxZ) * 100;

    this.minimapaCancha.style.left   = `${left}%`;
    this.minimapaCancha.style.width  = `${Math.max(0, right - left)}%`;
    this.minimapaCancha.style.top    = `${top}%`;
    this.minimapaCancha.style.height = `${Math.max(0, bottom - top)}%`;

    this.colocarPunto(this.minimapaP1, estado.posP1);
    this.colocarPunto(this.minimapaP2, estado.posP2);
    this.colocarPunto(this.minimapaBalon, estado.posBalon);
  }

  private colocarPunto(elemento: HTMLDivElement, pos: PosicionPlana): void {
    const left = this.normalizar(pos.x, limitesDeck.minX, limitesDeck.maxX) * 100;
    const top  = this.normalizar(pos.z, limitesDeck.minZ, limitesDeck.maxZ) * 100;
    elemento.style.left = `${left}%`;
    elemento.style.top  = `${top}%`;
  }

  private normalizar(valor: number, min: number, max: number): number {
    const rango = max - min;
    if (rango <= 0) return 0.5;
    return Math.max(0, Math.min(1, (valor - min) / rango));
  }

  private updateStaminaBar(barra: HTMLDivElement, porcentajeStamina: number): void {
    const stamina = Math.max(0, Math.min(100, porcentajeStamina * 100));
    barra.style.width = `${stamina}%`;
    barra.classList.toggle("low", stamina < 25);
  }
}

function obtenerElementoHUD<T extends HTMLElement>(
  id: string,
  tipoElemento: { new (): T },
): T {
  const elemento = document.getElementById(id);
  if (!(elemento instanceof tipoElemento)) {
    throw new Error(`HUD element #${id} is missing or has the wrong type.`);
  }
  return elemento;
}

function obtenerHijoRequerido<T extends HTMLElement>(raiz: HTMLElement, selector: string): T {
  const elemento = raiz.querySelector(selector);
  if (!(elemento instanceof HTMLElement)) {
    throw new Error(`HUD child ${selector} is missing.`);
  }
  return elemento as T;
}
