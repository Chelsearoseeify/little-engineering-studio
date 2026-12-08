// Shrink a heavy Sketchfab model part by part, keeping parts separate so they
// can be mapped to material roles.
// - Every mesh node is named after its part: the ancestor right under the
//   Collada/Sketchfab scene group (e.g. "mouse_wheel_3"), so scan chunks of one
//   part ("Object_10", "Object_11"…) share a name.
// - UVs and normals dropped (we re-material in code; Asset.tsx recomputes normals),
//   chunks of a part joined, vertices welded by position so the parts are one
//   connected surface the simplifier can collapse.
// - Each part simplified to at most `budget` triangles (meshopt).
// Usage: node scripts/simplify-parts.mjs in.glb out.glb [budget=2500] [error=0.01]
//   `error` caps how far simplification may move the surface (fraction of the
//   part's size); raise it for parts that stop short of the budget.
//   Needs @gltf-transform/{core,extensions,functions} and meshoptimizer
//   resolvable (not project dependencies; install them in a scratch dir).
//   Then run scripts/optimize-model.sh on the result.
import { NodeIO, PropertyType } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dedup, flatten, join, prune, simplifyPrimitive, weld } from '@gltf-transform/functions';
import { MeshoptSimplifier } from 'meshoptimizer';

const [, , input, output, budgetArg, errorArg] = process.argv;
if (!output) {
  console.error('Usage: node simplify-parts.mjs in.glb out.glb [budget=2500] [error=0.01]');
  process.exit(1);
}
const budget = Number(budgetArg ?? 2500);
const error = Number(errorArg ?? 0.01);
await MeshoptSimplifier.ready;

const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
const doc = await io.read(input);
const root = doc.getRoot();
const parentOf = (node) => root.listNodes().find((n) => n.listChildren().includes(node));

// 1. Name mesh nodes after their part; one material per part so join() merges the chunks.
const partMaterial = new Map();
for (const node of root.listNodes()) {
  const mesh = node.getMesh();
  if (!mesh) continue;
  let part = node;
  for (let p = parentOf(part); p && !/collada|sketchfab|root/i.test(p.getName()); p = parentOf(p)) part = p;
  const name = part.getName();
  node.setName(name);
  mesh.setName(name);
  for (const prim of mesh.listPrimitives()) {
    for (const semantic of prim.listSemantics()) if (semantic.startsWith('TEXCOORD') || semantic === 'NORMAL') prim.setAttribute(semantic, null);
    if (!partMaterial.has(name)) partMaterial.set(name, prim.getMaterial()?.clone().setName(name));
    prim.setMaterial(partMaterial.get(name));
  }
}

// 2. Join chunks (materials left out of dedup: they keep parts apart), weld (smooth normals across chunk seams, required for simplify).
await doc.transform(flatten(), dedup({ propertyTypes: [PropertyType.ACCESSOR, PropertyType.MESH] }), join({ keepNamed: false }), weld());

// 3. Simplify each part to the budget.
const tris = (prim) => (prim.getIndices()?.getCount() ?? prim.getAttribute('POSITION').getCount()) / 3;
for (const mesh of root.listMeshes()) {
  for (const prim of mesh.listPrimitives()) {
    const before = tris(prim);
    if (before > budget) simplifyPrimitive(prim, { simplifier: MeshoptSimplifier, ratio: budget / before, error });
    console.log(`${mesh.getName().padEnd(20)} ${String(before).padStart(9)} → ${tris(prim)}`);
  }
}

await doc.transform(prune());
await io.write(output, doc);
