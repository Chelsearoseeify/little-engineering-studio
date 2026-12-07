// Split the single-mesh office chair into named meshes by geometry island,
// so lib/assets.ts can map each group to a material role.
// Usage: node scripts/split-office-chair.mjs in.glb out.glb
//   Needs @gltf-transform/core resolvable (not a project dependency; install it in a scratch dir).
// Then: scripts/optimize-model.sh out.glb public/models/office-chair.glb
import { NodeIO } from '@gltf-transform/core';

const [, , input, output] = process.argv;
const io = new NodeIO();
const doc = await io.read(input);
const root = doc.getRoot();
const srcMesh = root.listMeshes()[0];
const prim = srcMesh.listPrimitives()[0];
const node = root.listNodes().find((n) => n.getMesh() === srcMesh);
const parent = root.listNodes().find((n) => n.listChildren().includes(node));
const world = node.getWorldMatrix();

const pos = prim.getAttribute('POSITION');
const nrm = prim.getAttribute('NORMAL');
const uv = prim.getAttribute('TEXCOORD_0');
const idx = prim.getIndices().getArray();
const toWorld = (i) => {
  const [x, y, z] = pos.getElement(i, []);
  const m = world;
  return [m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14]];
};

// Weld by position, union-find over triangles.
const keyOf = new Map();
const weld = [];
for (let i = 0; i < pos.getCount(); i++) {
  const k = toWorld(i).map((c) => c.toFixed(2)).join(',');
  if (!keyOf.has(k)) keyOf.set(k, keyOf.size);
  weld.push(keyOf.get(k));
}
const par = [...Array(keyOf.size).keys()];
const find = (x) => { while (par[x] !== x) x = par[x] = par[par[x]]; return x; };
for (let t = 0; t < idx.length; t += 3) {
  const r = find(weld[idx[t + 1]]);
  par[find(weld[idx[t]])] = r;
  par[find(weld[idx[t + 2]])] = r;
}
const islands = new Map();
for (let t = 0; t < idx.length; t += 3) {
  const r = find(weld[idx[t]]);
  if (!islands.has(r)) islands.set(r, []);
  islands.get(r).push(t);
}

// Classify islands (world units = cm, y up, chair front = +z).
const groups = { Seat: [], Back: [], Frame: [] };
for (const tris of islands.values()) {
  const vs = tris.flatMap((t) => [0, 1, 2].map((k) => toWorld(idx[t + k])));
  const min = [0, 1, 2].map((a) => Math.min(...vs.map((v) => v[a])));
  const max = [0, 1, 2].map((a) => Math.max(...vs.map((v) => v[a])));
  const w = max[0] - min[0];
  if (tris.length > 300 && w > 40 && min[1] > 35 && max[1] < 50) groups.Seat.push(...tris);
  else if (tris.length > 300 && w > 40 && max[1] > 90) groups.Back.push(...tris);
  else groups.Frame.push(...tris);
}

const material = prim.getMaterial();
for (const [name, tris] of Object.entries(groups)) {
  const remap = new Map();
  const order = [];
  const indices = new Uint32Array(tris.length * 3);
  tris.forEach((t, n) => {
    for (let k = 0; k < 3; k++) {
      const v = idx[t + k];
      if (!remap.has(v)) { remap.set(v, order.length); order.push(v); }
      indices[n * 3 + k] = remap.get(v);
    }
  });
  const take = (acc, size) => {
    const out = new Float32Array(order.length * size);
    order.forEach((v, i) => out.set(acc.getElement(v, []), i * size));
    return doc.createAccessor().setType(acc.getType()).setArray(out);
  };
  const p = doc.createPrimitive()
    .setAttribute('POSITION', take(pos, 3))
    .setAttribute('NORMAL', take(nrm, 3))
    .setAttribute('TEXCOORD_0', take(uv, 2))
    .setIndices(doc.createAccessor().setType('SCALAR').setArray(indices))
    .setMaterial(material);
  const mesh = doc.createMesh(name).addPrimitive(p);
  const child = doc.createNode(name).setMesh(mesh)
    .setTranslation(node.getTranslation()).setRotation(node.getRotation()).setScale(node.getScale());
  parent.addChild(child);
  console.log(name, tris.length, 'tris');
}
node.dispose();
srcMesh.dispose();
await io.write(output, doc);
