#!/usr/bin/env bash
# Optimize a downloaded .glb for the web.
#   scripts/optimize-model.sh <input.glb> <output.glb> [textureSize=256]
# - meshopt-compressed geometry (decoded natively by drei's useGLTF)
# - textures shrunk to 256 px WebP (we re-material in code, textures are rarely used)
# - legacy spec-gloss materials converted to metal-rough
# - meshes kept separate (--join false) so parts can be mapped to material roles
set -euo pipefail
in="$1"; out="$2"; size="${3:-256}"
tmp="$(mktemp -d)/model.glb"
# Convert legacy specular-glossiness materials (no longer supported by three.js) to metal-roughness
pnpm dlx @gltf-transform/cli metalrough "$in" "$tmp"
pnpm dlx @gltf-transform/cli optimize "$tmp" "$out" \
  --compress meshopt \
  --texture-compress webp --texture-size "$size" \
  --join false --flatten false --instance false --simplify false
ls -lh "$in" "$out" | awk '{print $5, $9}'
