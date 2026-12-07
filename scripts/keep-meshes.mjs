// Keep only the meshes whose node name starts with one of the given prefixes;
// drop every other mesh node, then prune materials/textures nothing uses anymore.
// Usage: node scripts/keep-meshes.mjs in.glb out.glb Prefix1 [Prefix2 ...]
//   Needs @gltf-transform/{core,extensions,functions} resolvable (not project
//   dependencies; install them in a scratch dir).
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { prune } from '@gltf-transform/functions';

const [, , input, output, ...prefixes] = process.argv;
if (!output || prefixes.length === 0) {
  console.error('Usage: node keep-meshes.mjs in.glb out.glb Prefix1 [Prefix2 ...]');
  process.exit(1);
}
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
const doc = await io.read(input);

for (const node of doc.getRoot().listNodes()) {
  if (!node.getMesh()) continue;
  const name = node.getName();
  if (prefixes.some((p) => name.startsWith(p))) console.log('keep', name);
  else node.setMesh(null);
}
await doc.transform(prune());
await io.write(output, doc);
