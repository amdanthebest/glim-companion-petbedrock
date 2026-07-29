import { Player } from "@minecraft/server";
import { ActionFormData, ModalFormData } from "@minecraft/server-ui";
import { GlimPet } from "./GlimPet";
import {
  FEED_HAPPINESS_GAIN,
  FEED_HUNGER_RESTORE,
  PET_HAPPINESS_GAIN,
  TEMPT_ITEMS,
} from "./constants";

/**
 * Opens the interaction UI menu for Glim when right-clicked by a player.
 * Called from minecraft:interact event handler (portfolio:on_player_interact).
 */
export async function openGlimMenu(player: Player, pet: GlimPet): Promise<void> {
  const displayName = pet.customName ? pet.customName : "Glim";
  const form = new ActionFormData()
    .title(`§f${displayName}§r`)
    .body(
      `⭐ Level: ${pet.level}\n` +
      `🍖 Hunger: ${pet.hunger}/100\n` +
      `❤ Happiness: ${pet.happiness}/100\n` +
      `📌 Status: ${pet.isSitting ? "Sitting" : "Following"}`
    )
    .button(pet.isSitting ? "Stand Up" : "Sit Down")
    .button("Pet")
    .button("Feed")
    .button("Rename")
    .button("Close");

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
      openRenameModal(player, pet);
      break;
    case 4:
    default:
      break;
  }
}

async function openRenameModal(player: Player, pet: GlimPet): Promise<void> {
  const modal = new ModalFormData()
    .title("Pet Name")
    .textField("Enter custom name:", "e.g., Toby", pet.customName);

  const response = await modal.show(player);
  if (response.canceled || !response.formValues) return;

  const newName = String(response.formValues[0]).trim();
  pet.setNameTag(newName);
  if (newName) {
    player.onScreenDisplay.setActionBar(`§fName set to: ${newName}§r`);
  } else {
    player.onScreenDisplay.setActionBar(`§fName reset to default.§r`);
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
      "Glim only eats sweet berries or glow berries."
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
