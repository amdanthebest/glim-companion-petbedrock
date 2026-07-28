import { Entity } from "@minecraft/server";
import {
  DYNAMIC_PROPS,
  ENTITY_PROPS,
  STAT_LIMITS,
} from "./constants";

/**
 * Wrapper sobre una entidad Glim que centraliza el acceso a sus
 * dynamic properties (persistentes) y sincroniza el estado visual
 * (entity properties, leídas por Molang en el render/animation controller).
 */
export class GlimPet {
  constructor(private readonly entity: Entity) {}

  get hunger(): number {
    return this.entity.getDynamicProperty(DYNAMIC_PROPS.hunger) as number ?? 100;
  }

  get happiness(): number {
    return this.entity.getDynamicProperty(DYNAMIC_PROPS.happiness) as number ?? 50;
  }

  private clamp(value: number): number {
    return Math.max(STAT_LIMITS.min, Math.min(STAT_LIMITS.max, value));
  }

  setHunger(value: number): void {
    this.entity.setDynamicProperty(DYNAMIC_PROPS.hunger, this.clamp(value));
    this.syncMood();
  }

  setHappiness(value: number): void {
    this.entity.setDynamicProperty(DYNAMIC_PROPS.happiness, this.clamp(value));
    this.syncMood();
  }

  feed(restoreAmount: number, happinessGain: number): void {
    this.setHunger(this.hunger + restoreAmount);
    this.setHappiness(this.happiness + happinessGain);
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
    return isSitting;
  }

  get isSitting(): boolean {
    return this.entity.getProperty(ENTITY_PROPS.isSitting) as boolean ?? false;
  }

  /**
   * Recalcula el mood visual en base a hambre/felicidad y lo escribe
   * como entity property. El animation/render controller (Molang) hace
   * el resto: elige animación y tinte según este valor.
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
