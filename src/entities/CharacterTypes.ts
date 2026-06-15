export type CharacterId = "andres" | "yasser" | "esteban";

export interface CharacterStats {
  id: CharacterId;
  name: string;
  moveSpeed: number;
  maxStamina: number;
  staminaDrain: number;
  staminaRegen: number;
  jumpForce: number;
  hitRange: number;
  receptionForce: number;
  setupForce: number;
  spikeForce: number;
  tackleCooldown: number;
  tackleDuration: number;
  tackleSpeed: number;
  tackleRange: number;
  tackleStun: number;
}

export const CHARACTER_STATS: Record<CharacterId, CharacterStats> = {
  andres: {
    id: "andres",
    name: "Andres",
    moveSpeed: 7.2,
    maxStamina: 80,
    staminaDrain: 9.5,
    staminaRegen: 5.2,
    jumpForce: 13.2,
    hitRange: 2.35,
    receptionForce: 11.5,
    setupForce: 13.2,
    spikeForce: 21,
    tackleCooldown: 2.0,
    tackleDuration: 0.2,
    tackleSpeed: 15,
    tackleRange: 1.75,
    tackleStun: 1.0,
  },
  yasser: {
    id: "yasser",
    name: "Yasser",
    moveSpeed: 5.2,
    maxStamina: 125,
    staminaDrain: 6.5,
    staminaRegen: 4.2,
    jumpForce: 11.2,
    hitRange: 2.05,
    receptionForce: 12,
    setupForce: 12.6,
    spikeForce: 23,
    tackleCooldown: 1.65,
    tackleDuration: 0.28,
    tackleSpeed: 17,
    tackleRange: 2.35,
    tackleStun: 1.45,
  },
  esteban: {
    id: "esteban",
    name: "Esteban",
    moveSpeed: 6.3,
    maxStamina: 105,
    staminaDrain: 7.7,
    staminaRegen: 4.6,
    jumpForce: 12.4,
    hitRange: 2.2,
    receptionForce: 11.8,
    setupForce: 13.8,
    spikeForce: 22,
    tackleCooldown: 1.85,
    tackleDuration: 0.23,
    tackleSpeed: 16,
    tackleRange: 2.0,
    tackleStun: 1.2,
  },
};

export function getCharacterStats(characterId: CharacterId): CharacterStats {
  return CHARACTER_STATS[characterId];
}
