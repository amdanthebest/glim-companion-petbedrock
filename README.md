# Glim — Companion Pet Add-On

Add-on de Minecraft Bedrock hecho como pieza de portafolio, enfocado en
demostrar dominio del stack completo de desarrollo: **behavior JSON
data-driven**, **Molang** y **Scripting API en TypeScript**.

Glim es un zorro espíritu domable con un sistema de hambre/felicidad
persistente, IA propia, y una animación/render controller que reacciona
en tiempo real al estado del jugador con la mascota.

## Por qué este proyecto

Está pensado para cubrir, en un solo add-on chico pero completo, las áreas
que un equipo de Marketplace suele evaluar:

- **Diseño de entidad JSON**: components, component groups, properties
  sincronizadas cliente/servidor, eventos.
- **Molang aplicado de verdad**: animation controllers que leen
  `query.property()` para decidir estado, render controller que tiñe
  la textura según mood, animaciones proceduraless (`math.sin`,
  `query.anim_time`, `query.modified_move_speed`).
- **Scripting API (TypeScript)**: estado persistente vía dynamic
  properties, UI nativa (`ActionFormData`), manejo de inventario,
  arquitectura en módulos (no todo en un archivo).
- **Pipeline real**: `tsc` para typecheck, `esbuild` para bundle,
  script de empaquetado a `.mcaddon`.

## Features

- 🦊 IA: sigue al dueño, se deja tentar con bayas, deambula, mira al jugador.
- 🍓 Sistema de hambre/felicidad persistente entre sesiones (dynamic properties).
- 🪑 Se puede sentar/levantar (toca al zorro para abrir el menú).
- 😊 Cambia de animación y tinte de textura según su estado de ánimo (Molang puro, sin scripting).
- 🎛️ Menú de interacción con `ActionFormData`: sentar, acariciar, alimentar.
- 🥚 Spawn egg custom — no aparece por generación natural, control total para testear.

## Estructura del proyecto

```
companion-pet/
├── behavior_pack/
│   ├── entities/glim.json              # Componentes, IA, properties, eventos
│   ├── items/glim_spawn_egg.json
│   ├── loot_tables/entities/glim.json
│   ├── scripts/src/                    # Fuente TypeScript
│   │   ├── main.ts                     # Entry point, registro de eventos
│   │   ├── GlimPet.ts                  # Wrapper de estado (dynamic properties)
│   │   ├── ui.ts                       # Menú ActionFormData
│   │   └── constants.ts
│   └── manifest.json
├── resource_pack/
│   ├── entity/glim.entity.json         # Client entity: geometry/textura/anims
│   ├── models/entity/glim.geo.json     # Modelo low-poly
│   ├── animations/glim.animation.json  # Idle/walk/sit/happy, Molang
│   ├── animation_controllers/          # Máquina de estados (Molang)
│   ├── render_controllers/             # Tinte dinámico según mood
│   └── manifest.json
├── build.sh                            # Compila y empaqueta a .mcaddon
├── package.json
└── tsconfig.json
```

## Cómo correrlo

Requiere Node.js 18+.

```bash
npm install
npm run build       # compila TS -> behavior_pack/scripts/main.js
./build.sh           # opcional: genera dist/companion_pet.mcaddon instalable
```

Para desarrollo iterativo (recompila en cada cambio):

```bash
npm run watch
```

Luego copia (o symlink) `behavior_pack/` y `resource_pack/` a las carpetas
`development_behavior_packs` / `development_resource_packs` de Minecraft,
o instala directamente `dist/companion_pet.mcaddon` generado por `build.sh`.

Activa ambos packs en un mundo con **Beta APIs** habilitadas (necesario
para la Scripting API), invoca `/give @s portfolio:glim_spawn_egg` y
plántalo.

## Decisiones técnicas destacables

- **Mood centralizado server-side**: `GlimPet.syncMood()` es la única
  fuente de verdad que decide el mood; se escribe una vez como entity
  property y todo el lado visual (animation controller + render
  controller) reacciona solo, sin que el script tenga que tocar nada
  de Molang directamente. Separación limpia server/client.
- **`system.runInterval` en vez de tick handler manual** para el
  decaimiento de hambre — evita iterar todas las entidades del mundo
  cada tick innecesariamente.
- **Dynamic properties para persistencia real**: el hambre/felicidad
  sobrevive a un reload del mundo, a diferencia de guardar estado en
  memoria.
- **`@minecraft/server` y `@minecraft/server-ui` como external** en el
  bundle de esbuild: son módulos que provee el runtime de Minecraft,
  no deben bundlearse.

## Próximos pasos (roadmap del portafolio)

- [ ] Reproducción de sonidos custom en eventos clave (alimentar, sentar)
- [ ] Partículas al subir de nivel de felicidad
- [ ] Sistema de "regalo diario" con `system.runTimeout` persistente vía scoreboard
- [ ] Tests automatizados con `@minecraft/server-gametest`

## Licencia

MIT — libre de usar como referencia de portafolio.
