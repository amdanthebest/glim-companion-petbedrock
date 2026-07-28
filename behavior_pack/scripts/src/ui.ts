import { Player } from "@minecraft/server";
import { ActionFormData } from "@minecraft/server-ui";
import { GlimPet } from "./GlimPet";
import {
  FEED_HAPPINESS_GAIN,
  FEED_HUNGER_RESTORE,
  PET_HAPPINESS_GAIN,
  TEMPT_ITEMS,
} from "./constants";

/**
 * Abre el menú de interacción con Glim para el jugador dado.
 * Se llama desde el handler de minecraft:interact (evento afterEvents.entityInteract
 * disparado por portfolio:on_player_interact en el JSON de la entidad).
 */
export async function openGlimMenu(player: Player, pet: GlimPet): Promise<void> {
  const form = new ActionFormData()
    .title("Glim")
    .body(
      `Hambre: ${pet.hunger}/100\n` +
      `Felicidad: ${pet.happiness}/100\n` +
      `Estado: ${pet.isSitting ? "Sentado" : "De pie"}`
    )
    .button(pet.isSitting ? "Levantar" : "Sentar")
    .button("Acariciar")
    .button("Alimentar (necesita bayas en mano)")
    .button("Cerrar");

  const response = await form.show(player);
  if (response.canceled || response.selection === undefined) return;

  switch (response.selection) {
    case 0:
      pet.toggleSit();
      break;
    case 1:
      pet.pet(PET_HAPPINESS_GAIN);
      break;
    case 2:
      tryFeed(player, pet);
      break;
    case 3:
    default:
      break;
  }
}

function tryFeed(player: Player, pet: GlimPet): void {
  const inventory = player.getComponent("minecraft:inventory");
  const container = inventory?.container;
  if (!container) return;

  const slotIndex = player.selectedSlotIndex;
  const item = container.getItem(slotIndex);

  if (!item || !TEMPT_ITEMS.has(item.typeId)) {
    player.onScreenDisplay.setActionBar(
      "Glim solo come sweet berries o glow berries."
    );
    return;
  }

  pet.feed(FEED_HUNGER_RESTORE, FEED_HAPPINESS_GAIN);

  const newAmount = item.amount - 1;
  if (newAmount <= 0) {
    container.setItem(slotIndex, undefined);
  } else {
    item.amount = newAmount;
    container.setItem(slotIndex, item);
  }
}
