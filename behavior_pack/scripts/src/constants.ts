/**
 * Constantes centralizadas: identificadores, límites de stats y timings.
 * Mantener todo aquí evita "magic strings" repetidos por el código.
 */

export const GLIM_TYPE_ID = "portfolio:glim";

export const TEMPT_ITEMS = new Set([
  "minecraft:sweet_berries",
  "minecraft:glow_berries",
]);

export const DYNAMIC_PROPS = {
  hunger: "portfolio:hunger",
  happiness: "portfolio:happiness",
} as const;

export const ENTITY_PROPS = {
  mood: "portfolio:mood",
  isSitting: "portfolio:is_sitting",
} as const;

export const STAT_LIMITS = {
  min: 0,
  max: 100,
  hungryThreshold: 25,
  happyThreshold: 70,
} as const;

/** Cada cuántos ticks decae el hambre (20 ticks = 1 segundo real). */
export const HUNGER_DECAY_INTERVAL_TICKS = 20 * 30; // cada 30s
export const HUNGER_DECAY_AMOUNT = 2;
export const FEED_HUNGER_RESTORE = 30;
export const FEED_HAPPINESS_GAIN = 15;
export const PET_HAPPINESS_GAIN = 8;
