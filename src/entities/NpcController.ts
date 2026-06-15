import * as THREE from "three";
import { JugadorSimple } from "./SimplePlayer";
import { Balon } from "./Ball";

export class ControladorNPC {
  private jugador: JugadorSimple;
  private retrasoReaccion = 0.06;
  private temporizadorReaccion = 0.06;
  private enfriamientoGolpe = 0;
  private ultimaDecision = { axisX: 0, axisZ: 0, jump: false, hit: false, tackle: false };

  constructor(jugador: JugadorSimple) {
    this.jugador = jugador;
  }

  update(
    dt: number,
    balon: Balon,
    oponente: JugadorSimple,
  ): { axisX: number; axisZ: number; jump: boolean; hit: boolean; tackle: boolean } {
    this.enfriamientoGolpe = Math.max(0, this.enfriamientoGolpe - dt);
    this.temporizadorReaccion += dt;
    if (this.temporizadorReaccion >= this.retrasoReaccion) {
      this.temporizadorReaccion = 0;
      this.ultimaDecision = this.evaluate(balon, oponente);
    }
    return this.ultimaDecision;
  }

  private evaluate(
    balon: Balon,
    oponente: JugadorSimple,
  ): { axisX: number; axisZ: number; jump: boolean; hit: boolean; tackle: boolean } {
    const npc = this.jugador.raiz.position;
    const posBalon = balon.posicion;
    const velBalon = balon.velocidad;

    const enMiLado = posBalon.z < 0;
    const viniendoHaciaMi = velBalon.z < -0.3 && posBalon.z < 1.5;

    let axisX = 0;
    let axisZ = 0;
    let jump = false;
    let hit = false;
    let tackle = false;

    if (enMiLado || viniendoHaciaMi) {
      const velocidad = velBalon.length();
      const anticipacion = velocidad > 5 ? 0.6 : 0.3;
      const tx = posBalon.x + velBalon.x * anticipacion;
      const tz = posBalon.z + velBalon.z * anticipacion;

      const dx = tx - npc.x;
      const dz = tz - npc.z;
      if (Math.abs(dx) > 0.2) axisX = dx > 0 ? 1 : -1;
      if (Math.abs(dz) > 0.2) axisZ = dz > 0 ? 1 : -1;

      const dist = npc.distanceTo(posBalon);
      if (dist < 2.8 && posBalon.y > 0.5 && npc.y < 0.1) jump = true;
      if (this.enfriamientoGolpe <= 0 && dist < 2.2 && posBalon.y > -0.5 && posBalon.y < 3.0) {
        hit = true;
        this.enfriamientoGolpe = 0.35;
      }
    } else {
      const dx = posBalon.x * 0.6 - npc.x;
      const dz = -1.5 - npc.z;
      if (Math.abs(dx) > 0.3) axisX = dx > 0 ? 1 : -1;
      if (Math.abs(dz) > 0.3) axisZ = dz > 0 ? 1 : -1;

      if (posBalon.z > -2.5 && posBalon.y > 0.8 && npc.z > -2.0 && Math.abs(posBalon.x - npc.x) < 2.0) {
        jump = true;
      }
    }

    if (enMiLado) {
      const distOponenteBalon = oponente.raiz.position.distanceTo(posBalon);
      const distNpcOponente = npc.distanceTo(oponente.raiz.position);
      if (distOponenteBalon < 2.5 && distNpcOponente < 3.5 && this.jugador.enfriamientoTacleo <= 0) {
        tackle = Math.random() < 0.75;
      }
    }

    return { axisX, axisZ, jump, hit, tackle };
  }
}
