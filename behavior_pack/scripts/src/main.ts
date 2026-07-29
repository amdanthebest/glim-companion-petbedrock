import { system, world } from "@minecraft/server";
import { GlimPet } from "./GlimPet";
import { openGlimMenu } from "./ui";
import {
  DYNAMIC_PROPS,
  HUNGER_DECAY_AMOUNT,
  HUNGER_DECAY_INTERVAL_TICKS,
} from "./constants";

/**
 * Initializes entity dynamic properties on spawn if it's the first time
 * the entity is created (prevents resetting stats on world reloads).
 */
world.afterEvents.entitySpawn.subscribe((event) => {
  const { entity } = event;
  if (!GlimPet.isGlim(entity)) return;

  if (entity.getDynamicProperty(DYNAMIC_PROPS.hunger) === undefined) {
    entity.setDynamicProperty(DYNAMIC_PROPS.hunger, 100);
  }
  if (entity.getDynamicProperty(DYNAMIC_PROPS.happiness) === undefined) {
    entity.setDynamicProperty(DYNAMIC_PROPS.happiness, 50);
  }
  if (entity.getDynamicProperty(DYNAMIC_PROPS.level) === undefined) {
    entity.setDynamicProperty(DYNAMIC_PROPS.level, 1);
  }

  // Automatically tame to closest player on spawn so follow behavior works smoothly
  try {
    const players = entity.dimension.getPlayers({ location: entity.location, maxDistance: 10 });
    if (players.length > 0) {
      const tameable = entity.getComponent("minecraft:tameable");
      if (tameable) {
        tameable.tame(players[0]);
      }
    }
  } catch {}
});

/**
 * Player right-click interaction -> opens the pet management UI form.
 * Triggered by portfolio:on_player_interact event defined in glim.json.
 */
world.afterEvents.playerInteractWithEntity.subscribe((event) => {
  const { player, target } = event;
  if (!GlimPet.isGlim(target)) return;

  const pet = new GlimPet(target);
  openGlimMenu(player, pet);
});

/**
 * Hunger decay loop. Uses system.runInterval instead of a manual per-tick handler
 * for optimum performance and built-in throttling.
 */
system.runInterval(() => {
  for (const entity of world.getDimension("overworld").getEntities({
    type: "portfolio:glim",
  })) {
    const pet = new GlimPet(entity);
    pet.decayHunger(HUNGER_DECAY_AMOUNT);
  }
}, HUNGER_DECAY_INTERVAL_TICKS);

console.warn("[Glim] Scripting API loaded successfully.");
