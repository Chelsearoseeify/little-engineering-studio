// Split the "Personal Computer" model into one file per object, so each can be
// placed on its own. The source groups meshes by material (case, keyboard,
// lights, screen), each mixing several objects; this sorts every geometry
// island by where it sits and writes one .glb per object.
// Usage: node scripts/split-computer.mjs in.glb outDir
//   → outDir/computer-{tower,monitor,keyboard,cables}.glb
//   Needs @gltf-transform/{core,extensions,functions} resolvable (not project
//   dependencies; install them in a scratch dir).
// Then: scripts/optimize-model.sh outDir/computer-<part>.glb public/models/computer-<part>.glb
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { prune } from '@gltf-transform/functions';

const [, , input, outDir] = process.argv;
if (!outDir) {
  console.error('Usage: node split-computer.mjs in.glb outDir');
  process.exit(1);
}

const GROUPS = ['tower', 'monitor', 'keyboard', 'cables'];

/** Island bounds (source world space, ~2× real size) → object. */
function classify({ min, max }) {
  const span = [0, 1, 2].map((a) => max[a] - min[a]);
  const center = [0, 1, 2].map((a) => (min[a] + max[a]) / 2);
  if (span[0] > 0.6 && span[2] > 0.3 && span[1] > 0.2) return 'cables'; // run from the tower up to the monitor / keyboard (the flat keyboard base is wide too)
  if (center[0] < -0.5) return 'tower'; // case, ports, front LEDs
  if (center[2] > 0.25 && max[1] < 0.05) return 'keyboard'; // base, keys, LEDs
  return 'monitor'; // bezel, stand, screen, back ports
}

const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);

for (const group of GROUPS) {
  const doc = await io.read(input);
  const root = doc.getRoot();
  const buffer = root.listBuffers()[0];
  let tris = 0;

  for (const node of root.listNodes()) {
    const mesh = node.getMesh();
    if (!mesh) continue;
    const w = node.getWorldMatrix();
    const keep = [];

    for (const prim of mesh.listPrimitives()) {
      const pos = prim.getAttribute('POSITION');
      const idx = prim.getIndices().getArray();
      const world = (i) => {
        const [x, y, z] = pos.getElement(i, []);
        return [0, 1, 2].map((r) => w[r] * x + w[4 + r] * y + w[8 + r] * z + w[12 + r]);
      };

      // Islands: weld by position, union-find over triangles.
      const keyOf = new Map();
      const weld = [];
      for (let i = 0; i < pos.getCount(); i++) {
        const k = world(i).map((c) => c.toFixed(4)).join();
        if (!keyOf.has(k)) keyOf.set(k, keyOf.size);
        weld.push(keyOf.get(k));
      }
      const parent = [...Array(keyOf.size).keys()];
      const find = (x) => {
        while (parent[x] !== x) x = parent[x] = parent[parent[x]];
        return x;
      };
      for (let t = 0; t < idx.length; t += 3) {
        parent[find(weld[idx[t]])] = find(weld[idx[t + 1]]);
        parent[find(weld[idx[t + 2]])] = find(weld[idx[t + 1]]);
      }
      const bounds = new Map();
      for (let t = 0; t < idx.length; t += 3) {
        const r = find(weld[idx[t]]);
        if (!bounds.has(r)) bounds.set(r, { min: [Infinity, Infinity, Infinity], max: [-Infinity, -Infinity, -Infinity] });
        const b = bounds.get(r);
        for (const v of [idx[t], idx[t + 1], idx[t + 2]]) {
          const p = world(v);
          for (let a = 0; a < 3; a++) {
            b.min[a] = Math.min(b.min[a], p[a]);
            b.max[a] = Math.max(b.max[a], p[a]);
          }
        }
      }

      // Triangles of this group, with a compacted vertex set.
      const tri = [];
      for (let t = 0; t < idx.length; t += 3) {
        if (classify(bounds.get(find(weld[idx[t]]))) === group) tri.push(idx[t], idx[t + 1], idx[t + 2]);
      }
      if (tri.length === 0) continue;
      const remap = new Map();
      const newIdx = new Uint32Array(tri.map((v) => (remap.has(v) ? remap.get(v) : (remap.set(v, remap.size), remap.size - 1))));
      const used = [...remap.keys()];

      const out = doc.createPrimitive().setMaterial(prim.getMaterial()).setMode(prim.getMode());
      for (const semantic of prim.listSemantics()) {
        const src = prim.getAttribute(semantic);
        const size = src.getElementSize();
        const ArrayType = src.getArray().constructor;
        const arr = new ArrayType(used.length * size);
        used.forEach((v, i) => arr.set(src.getElement(v, []), i * size));
        out.setAttribute(
          semantic,
          doc.createAccessor().setType(src.getType()).setArray(arr).setNormalized(src.getNormalized()).setBuffer(buffer),
        );
      }
      out.setIndices(doc.createAccessor().setType('SCALAR').setArray(newIdx).setBuffer(buffer));
      keep.push(out);
      tris += newIdx.length / 3;
    }

    // Replace the mesh with this group's part; name it after the source mesh (material roles key off it).
    for (const prim of mesh.listPrimitives()) mesh.removePrimitive(prim);
    if (keep.length) keep.forEach((p) => mesh.addPrimitive(p));
    else node.setMesh(null);
  }

  await doc.transform(prune());
  const file = `${outDir}/computer-${group}.glb`;
  await io.write(file, doc);
  console.log(`${group}: ${tris} tris → ${file}`);
}
