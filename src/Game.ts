import { EscenaPiscina } from "./scene/PoolScene";
import { GestorEntradas } from "./InputManager";
import { ConfigJuego } from "./types";

export class Juego {
  private escena: EscenaPiscina;
  private entrada: GestorEntradas;
  private ultimoTiempo = 0;
  private ejecutando = false;

  constructor(container: HTMLElement, config: ConfigJuego) {
    this.entrada = new GestorEntradas();
    this.escena = new EscenaPiscina(container, config);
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
    this.escena.update(dt, this.entrada);
  }

  private render(): void {
    this.escena.renderizador.render(this.escena.escena, this.escena.camara);
  }
}
