// Make the monitor's foot smaller and flatter, in place.
// The stand (foot + neck) is one geometry island of Cube_PC_0, in the mesh's
// local space (z up, ±1 = screen half-width). The foot is everything between
// FOOT.bottom and FOOT.top; wide vertices there (the foot) are scaled toward the
// stand's axis and the slab is flattened toward the desk; narrow ones (the
// neck's bottom ring) only follow the new top, so the neck stretches down to
// meet it. The screen doesn't move.
// Usage: node scripts/reshape-monitor-base.mjs in.glb out.glb
//   in = public/models/computer-monitor.glb (meshopt). Needs
//   @gltf-transform/{core,extensions,functions} + meshoptimizer resolvable
//   (not project dependencies; install them in a scratch dir).
// Then: scripts/optimize-model.sh out.glb public/models/computer-monitor.glb
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dequantize } from '@gltf-transform/functions';
import { MeshoptDecoder } from 'meshoptimizer';

/** Foot slab in mesh-local z, and how much to shrink it. */
const FOOT = { bottom: -0.778, top: -0.684, centerY: 0.013 };
const WIDTH_SCALE = 0.68;
const THICKNESS_SCALE = 0.4;
/** Vertices farther than this from the stand's axis belong to the foot, not the neck. */
const NECK_RADIUS = 0.2;
const EPS = 1e-3;

const [, , input, output] = process.argv;
if (!output) {
  console.error('Usage: node reshape-monitor-base.mjs in.glb out.glb');
  process.exit(1);
}
await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder });
const doc = await io.read(input);
await doc.transform(dequantize());

const node = doc.getRoot().listNodes().find((n) => n.getName() === 'Cube_PC_0');
const prim = node.getMesh().listPrimitives()[0];
const pos = prim.getAttribute('POSITION');

let foot = 0;
let neck = 0;
const p = [];
for (let i = 0; i < pos.getCount(); i++) {
  pos.getElement(i, p);
  const [x, y, z] = p;
  // Only the stand reaches below the screen's bottom edge (z ≈ -0.38).
  if (z > FOOT.top + EPS || z < FOOT.bottom - EPS) continue;
  const newZ = FOOT.bottom + (z - FOOT.bottom) * THICKNESS_SCALE;
  const radius = Math.hypot(x, y - FOOT.centerY);
  if (radius > NECK_RADIUS) {
    pos.setElement(i, [x * WIDTH_SCALE, FOOT.centerY + (y - FOOT.centerY) * WIDTH_SCALE, newZ]);
    foot++;
  } else {
    pos.setElement(i, [x, y, newZ]);
    neck++;
  }
}
console.log(`foot vertices: ${foot}, neck vertices moved down: ${neck}`);
// Write uncompressed; optimize-model.sh re-applies meshopt.
for (const ext of doc.getRoot().listExtensionsUsed()) if (ext.extensionName === 'EXT_meshopt_compression') ext.dispose();
await io.write(output, doc);
