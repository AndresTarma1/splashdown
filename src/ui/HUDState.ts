export interface HUDState {
  p1Score: number;
  p2Score: number;
  p1Stamina: number;
  p2Stamina: number;
  p1TouchCount: number;
  p2TouchCount: number;
  p1TouchPhase: string;
  p2TouchPhase: string;
  goalMessage: string;
  winner: string | null;
}
