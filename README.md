# Glim Personal Pet — Minecraft Bedrock Companion Add-On

A production-grade Minecraft Bedrock Add-on built to showcase end-to-end add-on development mastery: **Data-driven Entity JSON Architecture**, **Molang Reactivity**, and **Scripting API in TypeScript**.

Featuring **Glim**, an interactive spirit fox companion equipped with persistent stat management (hunger & happiness), dynamic leveling, clean sitting state management, particle effects, custom audio events, and multi-language support (English, Spanish).

---

## 🚀 Product Overview

- **Fox Companion Model & AI**: Custom Fox entity model that follows the owner seamlessly with automatic teleportation fallback.
- **Strict Sitting Control**: When ordered to sit via the UI, all AI behaviors (follow, stroll, tempt, look around) freeze strictly to ensure the pet stays on spot.
- **Persistent Progression & Leveling**: Hunger, happiness, and level survive world reloads and session restarts via Dynamic Properties.
- **Visual & Audio Feedback**:
  - Heart particles on feeding/petting.
  - Level-Up celebrations featuring **Totem & Happy Villager particle bursts** + triumph sound.
  - Custom audio events for feeding, sitting, and standing.
- **Minimalist Name System**: Clean, white-text (`§f`) floating tag display.
- **Marketplace-Ready UI & i18n**: Fully localized in English (`en_US`), Spanish Europe (`es_ES`), and Spanish Latin America (`es_MX`).

---

## 🛠️ Technical Architecture & Key Decisions

1. **Clean Client/Server Separation (Server-Side Mood Sync)**:
   - `GlimPet.syncMood()` calculates the pet's mood server-side and writes it to an Entity Property (`portfolio:mood`).
   - Client-side Molang controllers (`animation_controllers` & `render_controllers`) react asynchronously to state changes without clogging the server script loop.

2. **Performance-Optimized State Decay**:
   - Uses `system.runInterval` instead of an expensive per-tick listener, running hunger decay checks every 30 seconds for zero performance footprint.

3. **Persistent Dynamic Properties**:
   - Entity stats (`portfolio:hunger`, `portfolio:happiness`, `portfolio:level`) are saved using `setDynamicProperty()` directly on the entity instance.

4. **Modular TypeScript Architecture**:
   - Strict typings (`tsconfig.json`), separated constants, modular UI controllers (`ui.ts`), and OOP entity wrapper (`GlimPet.ts`).
   - Externalized `@minecraft/server` & `@minecraft/server-ui` dependencies built via `esbuild`.

---

## 📂 Project Structure

```
companion-pet/
├── behavior_pack/
│   ├── entities/glim.json              # Entity behavior, AI components & properties
│   ├── items/glim_spawn_egg.json       # Custom spawn egg item definition
│   ├── loot_tables/entities/glim.json  # Entity loot table
│   ├── scripts/src/                    # TypeScript source files
│   │   ├── main.ts                     # Entry point & event listeners
│   │   ├── GlimPet.ts                  # Persistent state wrapper
│   │   ├── ui.ts                       # ActionFormData & ModalFormData UI
│   │   └── constants.ts                # Configuration & sound IDs
│   └── manifest.json                   # Behavior pack manifest (v1.0.7)
├── resource_pack/
│   ├── entity/glim.entity.json         # Client entity definition & controllers
│   ├── models/entity/glim.geo.json     # 3D geometry model
│   ├── animations/glim.animation.json  # Procedural Molang animations
│   ├── animation_controllers/          # State machine logic
│   ├── sound_definitions.json          # Audio event mappings
│   ├── texts/                          # i18n localization (en_US, es_ES, es_MX)
│   └── manifest.json                   # Resource pack manifest (v1.0.7)
├── build.sh                            # Packaging script
├── package.json                        # NPM build pipeline
└── tsconfig.json                       # TypeScript configuration
```

---

## 📦 Requirements & Installation

### Requirements
- **Minecraft Bedrock Edition** v1.21.0 or higher.
- **World Settings**: **Beta APIs / Experimental Features** enabled (required for Scripting API).
- **Node.js** 18+ (for development/building).

### How to Build & Install

1. Install dependencies:
   ```bash
   npm install
   ```

2. Compile TypeScript:
   ```bash
   npm run build
   ```

3. Package into `.mcaddon`:
   ```bash
   # Linux/macOS
   ./build.sh

   # Windows (PowerShell)
   npm run build
   ```

4. Double-click **`dist/glim_pet.mcaddon`** to import directly into Minecraft.
5. In game, spawn the pet using `/give @s portfolio:glim_spawn_egg`.

---

## 📄 License

MIT License — Free to use as a portfolio reference.
