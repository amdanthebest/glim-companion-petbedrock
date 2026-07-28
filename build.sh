#!/usr/bin/env bash
# Compila el TypeScript y empaqueta BP+RP en un único .mcaddon
# instalable con doble click en dispositivos con Minecraft Bedrock.
set -euo pipefail

cd "$(dirname "$0")"

echo "→ Compilando TypeScript..."
npm run build

echo "→ Limpiando build anterior..."
rm -rf dist
mkdir -p dist

echo "→ Empaquetando behavior_pack..."
cd behavior_pack && zip -r -q ../dist/behavior_pack.mcpack . -x "*.DS_Store" && cd ..

echo "→ Empaquetando resource_pack..."
cd resource_pack && zip -r -q ../dist/resource_pack.mcpack . -x "*.DS_Store" && cd ..

echo "→ Combinando en .mcaddon..."
cd dist
zip -q companion_pet.mcaddon behavior_pack.mcpack resource_pack.mcpack
cd ..

echo "✓ Listo: dist/companion_pet.mcaddon"
