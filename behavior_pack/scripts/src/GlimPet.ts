import { Entity } from "@minecraft/server";
import {
  DYNAMIC_PROPS,
  ENTITY_PROPS,
  SOUNDS,
  STAT_LIMITS,
} from "./constants";

/**
 * Wrapper for the Glim entity to centralize persistent Dynamic Property access
 * and synchronize visual state (Entity Properties for Molang animation controllers).
 */
export class GlimPet {
  constructor(private readonly entity: Entity) {}

  get hunger(): number {
    return (this.entity.getDynamicProperty(DYNAMIC_PROPS.hunger) as number) ?? 100;
  }

  get happiness(): number {
    return (this.entity.getDynamicProperty(DYNAMIC_PROPS.happiness) as number) ?? 50;
  }

  private clamp(value: number): number {
    return Math.max(STAT_LIMITS.min, Math.min(STAT_LIMITS.max, value));
  }

  setHunger(value: number): void {
    this.entity.setDynamicProperty(DYNAMIC_PROPS.hunger, this.clamp(value));
    this.syncMood();
  }

  get level(): number {
    return (this.entity.getDynamicProperty(DYNAMIC_PROPS.level) as number) ?? 1;
  }

  setLevel(value: number): void {
    this.entity.setDynamicProperty(DYNAMIC_PROPS.level, Math.max(1, value));
  }

  setHappiness(value: number): void {
    const oldHappiness = this.happiness;
    const newHappiness = this.clamp(value);
    this.entity.setDynamicProperty(DYNAMIC_PROPS.happiness, newHappiness);

    // Level-Up logic: Every 25 happiness points
    if (newHappiness > oldHappiness) {
      this.spawnHeartParticles();
      
      const newCalculatedLevel = Math.floor(newHappiness / 25) + 1;
      if (newCalculatedLevel > this.level) {
        this.setLevel(newCalculatedLevel);
        this.triggerLevelUpEffects();
      }
    }

    this.syncMood();
  }

  spawnHeartParticles(): void {
    try {
      const loc = this.entity.location;
      const dim = this.entity.dimension;
      dim.spawnParticle("minecraft:heart_particle", { x: loc.x, y: loc.y + 0.8, z: loc.z });
    } catch {}
  }

  triggerLevelUpEffects(): void {
    try {
      const loc = this.entity.location;
      const dim = this.entity.dimension;

      // Level up celebration particles (Totem & Happy Villager)
      for (let i = 0; i < 12; i++) {
        const offsetX = (Math.random() - 0.5) * 0.8;
        const offsetY = Math.random() * 1.0;
        const offsetZ = (Math.random() - 0.5) * 0.8;
        dim.spawnParticle("minecraft:totem_particle", {
          x: loc.x + offsetX,
          y: loc.y + offsetY,
          z: loc.z + offsetZ,
        });
        dim.spawnParticle("minecraft:villager_happy", {
          x: loc.x + offsetX,
          y: loc.y + offsetY,
          z: loc.z + offsetZ,
        });
      }

      // Level-Up victory sound
      dim.playSound("random.levelup", loc, { volume: 1.0, pitch: 1.2 });
    } catch {}
  }

  feed(restoreAmount: number, happinessGain: number): void {
    this.setHunger(this.hunger + restoreAmount);
    this.setHappiness(this.happiness + happinessGain);
    this.playSound(SOUNDS.feed);
  }

  pet(happinessGain: number): void {
    this.setHappiness(this.happiness + happinessGain);
  }

  decayHunger(amount: number): void {
    this.setHunger(this.hunger - amount);
  }

  toggleSit(): boolean {
    const isSitting = !this.isSitting;
    this.entity.setProperty(ENTITY_PROPS.isSitting, isSitting);
    
    if (isSitting) {
      this.entity.triggerEvent("portfolio:on_sit");
    } else {
      this.entity.triggerEvent("portfolio:on_stand");
    }

    this.playSound(isSitting ? SOUNDS.sit : SOUNDS.stand);
    return isSitting;
  }

  get customName(): string {
    const rawTag = this.entity.nameTag || "";
    return rawTag.replace(/^§f/, "").replace(/§r$/, "").trim();
  }

  setNameTag(name: string): void {
    const cleanName = name.trim();
    if (!cleanName) {
      this.entity.nameTag = "";
      return;
    }
    // Minimalist format: Clean white text (§f)
    this.entity.nameTag = `§f${cleanName}§r`;
  }

  playSound(soundId: string): void {
    try {
      const location = this.entity.location;
      this.entity.dimension.playSound(soundId, location, { volume: 1.0, pitch: 1.0 });
    } catch {
      // Dimension sound fallback
    }
  }

  get isSitting(): boolean {
    return (this.entity.getProperty(ENTITY_PROPS.isSitting) as boolean) ?? false;
  }

  /**
   * Recalculates visual mood based on hunger/happiness and writes it as an entity property.
   * Molang animation controllers handle the visual transition asynchronously.
   */
  private syncMood(): void {
    let mood: "idle" | "happy" | "hungry" = "idle";

    if (this.hunger <= STAT_LIMITS.hungryThreshold) {
      mood = "hungry";
    } else if (this.happiness >= STAT_LIMITS.happyThreshold) {
      mood = "happy";
    }

    this.entity.setProperty(ENTITY_PROPS.mood, mood);
  }

  static isGlim(entity: Entity | undefined | null): entity is Entity {
    return entity != null && entity.typeId === "portfolio:glim";
  }
}
