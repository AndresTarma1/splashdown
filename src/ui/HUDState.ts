export interface PosicionPlana {
  x: number;
  z: number;
}

export interface EstadoHUD {
  puntuacionP1: number;
  puntuacionP2: number;
  staminaP1: number;
  staminaP2: number;
  toquesP1: number;
  toquesP2: number;
  faseToqueP1: string;
  faseToqueP2: string;
  mensajeGol: string;
  ganador: string | null;
  modoCamara: string;
  posP1: PosicionPlana;
  posP2: PosicionPlana;
  posBalon: PosicionPlana;
}
