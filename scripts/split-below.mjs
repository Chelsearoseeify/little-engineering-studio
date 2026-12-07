// Split one mesh in two by geometry island: islands entirely below a height go
// to "<node>_Low", the rest to "<node>_High" — e.g. desk legs vs. tabletop, so
// each can get its own material role.
// Usage: node scripts/split-below.mjs in.glb out.glb <nodeName> <worldY>
//   worldY is in the file's own units (inspect first, e.g. with gltf-transform inspect).
//   Needs @gltf-transform/{core,extensions} resolvable (not project dependencies).
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';

const [, , input, output, nodeName, yArg] = process.argv;
const limit = Number(yArg);
if (!nodeName || Number.isNaN(limit)) {
  console.error('Usage: node split-below.mjs in.glb out.glb <nodeName> <worldY>');
  process.exit(1);
}
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
const doc = await io.read(input);
const node = doc.getRoot().listNodes().find((n) => n.getName() === nodeName && n.getMesh());
if (!node) throw new Error(`No mesh node named ${nodeName}`);
const parent = node.getParentNode();
const prim = node.getMesh().listPrimitives()[0];
const m = node.getWorldMatrix();
const pos = prim.getAttribute('POSITION');
const idx = prim.getIndices().getArray();
const world = (i) => {
  const [x, y, z] = pos.getElement(i, []);
  return [m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14]];
};
const worldY = (i) => world(i)[1];

// Weld by world position (rounded relative to the model size), union-find triangles into islands.
const ys = [...Array(pos.getCount()).keys()].map(worldY);
const precision = (Math.max(...ys) - Math.min(...ys)) * 1e-4;
const keys = new Map();
const weld = [];
for (let i = 0; i < pos.getCount(); i++) {
  const k = world(i).map((c) => Math.round(c / precision)).join();
  if (!keys.has(k)) keys.set(k, keys.size);
  weld.push(keys.get(k));
}
const par = [...Array(keys.size).keys()];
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

const groups = { High: [], Low: [] };
for (const tris of islands.values()) {
  const maxY = Math.max(...tris.flatMap((t) => [0, 1, 2].map((k) => worldY(idx[t + k]))));
  groups[maxY <= limit + 1e-3 ? 'Low' : 'High'].push(...tris);
}

for (const [suffix, tris] of Object.entries(groups)) {
  if (!tris.length) continue;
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
  const out = doc.createPrimitive().setMaterial(prim.getMaterial())
    .setIndices(doc.createAccessor().setType('SCALAR').setArray(indices));
  for (const semantic of prim.listSemantics()) {
    const acc = prim.getAttribute(semantic);
    const size = acc.getElementSize();
    const arr = new Float32Array(order.length * size);
    order.forEach((v, i) => arr.set(acc.getElement(v, []), i * size));
    out.setAttribute(semantic, doc.createAccessor().setType(acc.getType()).setArray(arr));
  }
  const name = `${nodeName}_${suffix}`;
  const child = doc.createNode(name).setMesh(doc.createMesh(name).addPrimitive(out))
    .setTranslation(node.getTranslation()).setRotation(node.getRotation()).setScale(node.getScale());
  (parent ?? doc.getRoot().listScenes()[0]).addChild(child);
  console.log(name, tris.length, 'tris');
}
const old = node.getMesh();
node.dispose();
old.dispose();
await io.write(output, doc);
