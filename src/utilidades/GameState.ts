export interface ArenaBounds {
    minX: number;
    maxX: number;
    minY: number;
    maxY: number;
    minZ: number;
    maxZ: number;
}

export const currentBounds: ArenaBounds = { minX: -10, maxX: 10, minY: -3, maxY: 10, minZ: -6, maxZ: 6 };