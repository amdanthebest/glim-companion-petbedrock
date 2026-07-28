import { system, world } from "@minecraft/server";
import { GlimPet } from "./GlimPet";
import { openGlimMenu } from "./ui";
import {
  DYNAMIC_PROPS,
  HUNGER_DECAY_AMOUNT,
  HUNGER_DECAY_INTERVAL_TICKS,
} from "./constants";

/**
 * Al nacer/spawnear, inicializa las dynamic properties si es la primera vez
 * que existe esta entidad (evita resetear stats en un reload del mundo).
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
});

/**
 * Interacción del jugador (click derecho) -> abre el menú de gestión.
 * Disparado por el evento portfolio:on_player_interact definido en glim.json,
 * que a su vez viene del componente minecraft:interact.
 */
world.afterEvents.playerInteractWithEntity.subscribe((event) => {
  const { player, target } = event;
  if (!GlimPet.isGlim(target)) return;

  const pet = new GlimPet(target);
  // El form es async; no bloqueamos el hilo principal del juego.
  openGlimMenu(player, pet);
});

/**
 * Loop de decaimiento de hambre. Usamos system.runInterval en vez de
 * un tick handler manual: más barato y con throttling incorporado.
 */
system.runInterval(() => {
  for (const entity of world.getDimension("overworld").getEntities({
    type: "portfolio:glim",
  })) {
    const pet = new GlimPet(entity);
    pet.decayHunger(HUNGER_DECAY_AMOUNT);
  }
}, HUNGER_DECAY_INTERVAL_TICKS);

console.warn("[Glim] Scripting API cargada correctamente.");
