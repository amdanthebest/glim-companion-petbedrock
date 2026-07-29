#!/usr/bin/env bash
# Compiles TypeScript and packages BP+RP into a single double-clickable .mcaddon.
set -euo pipefail

cd "$(dirname "$0")"

echo "→ Compiling TypeScript..."
npm run build

echo "→ Cleaning previous build..."
rm -rf dist
mkdir -p dist

echo "→ Packaging behavior_pack..."
cd behavior_pack && zip -r -q ../dist/behavior_pack.mcpack . -x "*.DS_Store" && cd ..

echo "→ Packaging resource_pack..."
cd resource_pack && zip -r -q ../dist/resource_pack.mcpack . -x "*.DS_Store" && cd ..

echo "→ Combining into .mcaddon..."
cd dist
zip -q glim_pet.mcaddon behavior_pack.mcpack resource_pack.mcpack
cd ..

echo "✓ Done: dist/glim_pet.mcaddon"
