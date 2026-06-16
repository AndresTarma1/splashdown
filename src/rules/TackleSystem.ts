import * as THREE from "three";
import { JugadorSimple } from "../entities/SimplePlayer";
import { Balon } from "../entities/Ball";
import { estadoPuntuacion } from "../utilidades/GameState";
import { Anotador } from "./ScoringRules";

export class SistemaTacleo {
  private p1TacleoExitoso = false;
  private p2TacleoExitoso = false;

  startTackle(
    jugador: JugadorSimple,
    ejeX: number,
    ejeZ: number,
    etiqueta: Anotador,
    camara?: THREE.PerspectiveCamera,
  ): void {
    if (!jugador.tryTackle(ejeX, ejeZ, camara)) {
      return;
    }

    this.setSuccess(etiqueta, false);
  }

  resolve(
    balon: Balon,
    jugadorUno: JugadorSimple,
    jugadorDos: JugadorSimple,
    estabaP1Tacleando: boolean,
    estabaP2Tacleando: boolean,
  ): void {
    this.resolveIndividualTackle({
      balon,
      atacante: jugadorUno,
      defensor: jugadorDos,
      estabaTacleando: estabaP1Tacleando,
      etiqueta: "P1",
      falloBalonZ: 5.0,
    });

    this.resolveIndividualTackle({
      balon,
      atacante: jugadorDos,
      defensor: jugadorUno,
      estabaTacleando: estabaP2Tacleando,
      etiqueta: "P2",
      falloBalonZ: -5.0,
    });
  }

  private resolveIndividualTackle(opciones: {
    balon: Balon;
    atacante: JugadorSimple;
    defensor: JugadorSimple;
    estabaTacleando: boolean;
    etiqueta: Anotador;
    falloBalonZ: number;
  }): void {
    const estaTacleando = opciones.atacante.temporizadorTacleoActivo > 0;
    if (estaTacleando && this.isSuccessful(opciones.balon, opciones.atacante, opciones.defensor)) {
      opciones.defensor.temporizadorAturdimiento = 1.2;
      opciones.balon.velocidad.set(0, 5, -opciones.atacante.signoAtaque * 14);
      opciones.atacante.temporizadorTacleoActivo = 0;
      this.setSuccess(opciones.etiqueta, true);
      estadoPuntuacion.ultimoToqueDe = opciones.etiqueta;
      opciones.defensor.resetTouches();
      return;
    }

    if (opciones.estabaTacleando && !estaTacleando && !this.getSuccess(opciones.etiqueta)) {
      opciones.balon.posicion.set(0, 4, opciones.falloBalonZ);
      opciones.balon.velocidad.set(0, 1, 0);
      this.setSuccess(opciones.etiqueta, false);
    }
  }

  private isSuccessful(balon: Balon, atacante: JugadorSimple, defensor: JugadorSimple): boolean {
    const distanciaJugadores = atacante.raiz.position.distanceTo(defensor.raiz.position);
    const distanciaDefensorBalon = defensor.raiz.position.distanceTo(balon.posicion);
    return distanciaJugadores < 2.0 && distanciaDefensorBalon < 2.5;
  }

  private getSuccess(etiqueta: Anotador): boolean {
    return etiqueta === "P1" ? this.p1TacleoExitoso : this.p2TacleoExitoso;
  }

  private setSuccess(etiqueta: Anotador, valor: boolean): void {
    if (etiqueta === "P1") {
      this.p1TacleoExitoso = valor;
    } else {
      this.p2TacleoExitoso = valor;
    }
  }
}
