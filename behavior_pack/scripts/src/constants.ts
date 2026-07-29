/**
 * Centralized constants: Identifiers, stat limits, and timings.
 * Avoids hardcoded magic strings across the codebase.
 */

export const GLIM_TYPE_ID = "portfolio:glim";

export const TEMPT_ITEMS = new Set([
  "minecraft:sweet_berries",
  "minecraft:glow_berries",
]);

export const DYNAMIC_PROPS = {
  hunger: "portfolio:hunger",
  happiness: "portfolio:happiness",
  level: "portfolio:level",
} as const;

export const ENTITY_PROPS = {
  mood: "portfolio:mood",
  isSitting: "portfolio:is_sitting",
} as const;

export const SOUNDS = {
  feed: "mob.glim.feed",
  sit: "mob.glim.sit",
  stand: "mob.glim.stand",
} as const;

export const STAT_LIMITS = {
  min: 0,
  max: 100,
  hungryThreshold: 25,
  happyThreshold: 70,
} as const;

/** Interval in ticks for hunger decay (20 ticks = 1 second). */
export const HUNGER_DECAY_INTERVAL_TICKS = 20 * 30; // Every 30s
export const HUNGER_DECAY_AMOUNT = 2;
export const FEED_HUNGER_RESTORE = 30;
export const FEED_HAPPINESS_GAIN = 15;
export const PET_HAPPINESS_GAIN = 8;
