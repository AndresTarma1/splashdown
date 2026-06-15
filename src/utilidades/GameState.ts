export interface ArenaBounds {
    minX: number;
    maxX: number;
    minY: number;
    maxY: number;
    minZ: number;
    maxZ: number;
}

export interface ScoreState {
    p1: number;
    p2: number;
    lastTouchBy: 'P1' | 'P2' | null;
    winner: 'P1' | 'P2' | null;
}

export const currentBounds: ArenaBounds = { minX: -10, maxX: 10, minY: -3, maxY: 10, minZ: -6, maxZ: 6 };
export const END_ZONE_THRESHOLD = 4.8;
export const WIN_SCORE = 5;

export const scoreState: ScoreState = {
  p1: 0,
  p2: 0,
  lastTouchBy: null,
  winner: null,
};