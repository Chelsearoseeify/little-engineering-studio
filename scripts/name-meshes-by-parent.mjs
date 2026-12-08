// Rename each mesh node after its parent node. Sketchfab exports often name
// every mesh node after its material ("defaultMaterial"), while the parent
// carries the real part name ("SM_mouseWheel_L"), so roles can't be mapped.
// Usage: node scripts/name-meshes-by-parent.mjs in.glb out.glb
//   Needs @gltf-transform/{core,extensions} resolvable (not project
//   dependencies; install them in a scratch dir).
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';

const [, , input, output] = process.argv;
if (!output) {
  console.error('Usage: node name-meshes-by-parent.mjs in.glb out.glb');
  process.exit(1);
}
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
const doc = await io.read(input);
const root = doc.getRoot();

for (const node of root.listNodes()) {
  const mesh = node.getMesh();
  if (!mesh) continue;
  const parent = root.listNodes().find((n) => n.listChildren().includes(node));
  if (!parent) continue;
  console.log(`${node.getName()} -> ${parent.getName()}`);
  node.setName(parent.getName());
  mesh.setName(parent.getName());
}
await io.write(output, doc);
