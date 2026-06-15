import { EscenaPiscina } from "./scene/PoolScene";
import { GestorEntradas } from "./InputManager";
import { HUD } from "./ui/HUD";
import { createPauseOverlay } from "./ui/PauseOverlay";
import { estadoPuntuacion } from "./utilidades/GameState";

export class Juego {
  private escena: EscenaPiscina;
  private entrada: GestorEntradas;
  private hud: HUD;
  private ultimoTiempo = 0;
  private ejecutando = false;
  private pausado = false;
  private superposicionPausa: HTMLDivElement;

  constructor(container: HTMLElement) {
    this.entrada = new GestorEntradas();
    this.escena = new EscenaPiscina(container);
    this.hud = new HUD();
    this.superposicionPausa = createPauseOverlay();

    container.appendChild(this.superposicionPausa);
    this.ejecutando = true;
    this.ultimoTiempo = performance.now();
  }

  start(): void {
    this.loop(performance.now());
  }

  private loop = (tiempo: number): void => {
    if (!this.ejecutando) return;

    const dt = Math.min((tiempo - this.ultimoTiempo) / 1000, 0.05);
    this.ultimoTiempo = tiempo;
    this.update(dt);
    this.render();
    requestAnimationFrame(this.loop);
  };

  private update(dt: number): void {
    this.entrada.update();
    this.updatePauseState();

    if (this.pausado || estadoPuntuacion.ganador) {
      this.updateHud();
      return;
    }

    this.escena.update(dt, this.entrada);
    this.updateHud();
  }

  private updatePauseState(): void {
    if (!this.entrada.consumePausePressed()) {
      return;
    }

    this.pausado = !this.pausado;
    this.superposicionPausa.style.display = this.pausado ? "flex" : "none";
  }

  private updateHud(): void {
    if (!this.escena.jugadorUno || !this.escena.jugadorDos) return;

    this.hud.update({
      puntuacionP1: estadoPuntuacion.p1,
      puntuacionP2: estadoPuntuacion.p2,
      staminaP1: this.escena.jugadorUno.porcentajeStamina,
      staminaP2: this.escena.jugadorDos.porcentajeStamina,
      toquesP1: this.escena.jugadorUno.contadorToques,
      toquesP2: this.escena.jugadorDos.contadorToques,
      faseToqueP1: this.escena.jugadorUno.faseToque,
      faseToqueP2: this.escena.jugadorDos.faseToque,
      mensajeGol: this.escena.mensajeGol,
      ganador: estadoPuntuacion.ganador,
      modoCamara: this.escena.controladorCamara.etiquetaModo,
    });
  }

  private render(): void {
    this.escena.renderizador.render(this.escena.escena, this.escena.camara);
  }
}
