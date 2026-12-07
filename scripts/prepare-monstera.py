"""
Prepare "Monstera B02" (MozzarellaARC, CC BY 4.0) for the studio's flat-color style.

- Pot/soil/stems are one welded mesh. Each triangle is classified by where it
  sits (model space, z up, pot axis at x = y = 0): outer wall, rim and bottom
  -> Pot; the disc inside the rim -> Soil; everything rising from the soil ->
  Stems. Each group becomes its own named mesh. (Texture color was tried
  first: unreliable, the atlas is smeared and the soil has pale stones.)
- Leaves keep only their silhouette: their texture is replaced by a mask
  (alpha = leaf cutout, RGB = near-white with faint vein shading), so in code
  the leaf color multiplies it and alphaTest cuts the monstera holes.
- Normal / roughness textures are dropped (unused; optimize prunes them).

Usage (then run scripts/optimize-model.sh on the output):
    python3 -I scripts/prepare-monstera.py in.glb out.glb
Needs Pillow + numpy.
"""

import io
import json
import struct
import sys

import numpy as np
from PIL import Image

POT_MESH = 'SM_MZRa_Monstera_B02_MI_MZRa_Monstera_B02b_0'
LEAF_MESH = 'SM_MZRa_Monstera_B02_MI_MZRa_Monstera_B02a_0'

src, dst = sys.argv[1], sys.argv[2]
data = open(src, 'rb').read()
json_len = struct.unpack_from('<I', data, 12)[0]
gltf = json.loads(data[20:20 + json_len])
bin_start = 20 + json_len + 8
binary = bytearray(data[bin_start:bin_start + struct.unpack_from('<I', data, 20 + json_len)[0]])

COMPONENTS = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
DTYPES = {5121: np.uint8, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}


def read_accessor(index):
    acc = gltf['accessors'][index]
    view = gltf['bufferViews'][acc['bufferView']]
    n = COMPONENTS[acc['type']]
    dtype = DTYPES[acc['componentType']]
    offset = view.get('byteOffset', 0) + acc.get('byteOffset', 0)
    stride = view.get('byteStride', 0)
    item = np.dtype(dtype).itemsize * n
    if stride and stride != item:
        rows = [np.frombuffer(binary, dtype, n, offset + i * stride) for i in range(acc['count'])]
        return np.array(rows)
    # Copy: a live view would pin the bytearray and block appending to it.
    return np.frombuffer(binary, dtype, acc['count'] * n, offset).reshape(acc['count'], n).copy()


def append_bytes(payload, target=None):
    while len(binary) % 4:
        binary.append(0)
    view = {'buffer': 0, 'byteOffset': len(binary), 'byteLength': len(payload)}
    if target:
        view['target'] = target
    binary.extend(payload)
    gltf['bufferViews'].append(view)
    return len(gltf['bufferViews']) - 1


def add_indices(indices):
    arr = np.asarray(indices, dtype=np.uint32)
    view = append_bytes(arr.tobytes(), 34963)
    gltf['accessors'].append({'bufferView': view, 'componentType': 5125, 'count': int(arr.size), 'type': 'SCALAR'})
    return len(gltf['accessors']) - 1


def image_of(texture_index):
    img = gltf['images'][gltf['textures'][texture_index]['source']]
    view = gltf['bufferViews'][img['bufferView']]
    start = view.get('byteOffset', 0)
    image = Image.open(io.BytesIO(bytes(binary[start:start + view['byteLength']])))
    image.load()
    return img, image


def find_node(mesh_name):
    for i, node in enumerate(gltf['nodes']):
        if 'mesh' in node and gltf['meshes'][node['mesh']]['name'] == mesh_name:
            return i, node
    raise SystemExit(f'mesh {mesh_name} not found')


def parent_of(node_index):
    for node in gltf['nodes']:
        if node_index in node.get('children', []):
            return node
    return None


# ------------------------------------------------------------ pot / soil / stems
pot_node_index, pot_node = find_node(POT_MESH)
pot_prim = gltf['meshes'][pot_node['mesh']]['primitives'][0]
pot_material = gltf['materials'][pot_prim['material']]

# Measured from the mesh (meters): wall radius ~0.27-0.29, soil ~z 0.35-0.43,
# stems leave the soil near the center and spread out higher up.
POT_INNER_RADIUS = 0.26  # beyond this: wall / rim
SOIL_TOP = 0.33  # below this (whole triangle): pot body and bottom
STEM_RADIUS = 0.1  # stems near the center, above the soil...
STEM_FREE_Z = 0.46  # ...or anything fully above the rim

tris = read_accessor(pot_prim['indices']).reshape(-1, 3)
positions = read_accessor(pot_prim['attributes']['POSITION']).astype(np.float32)
v = positions[tris]
z_min, z_max = v[:, :, 2].min(axis=1), v[:, :, 2].max(axis=1)
radius = np.hypot(v[:, :, 0], v[:, :, 1]).mean(axis=1)
normal = np.cross(v[:, 1] - v[:, 0], v[:, 2] - v[:, 0])
flat = np.abs(normal[:, 2]) > 0.85 * np.linalg.norm(normal, axis=1).clip(1e-12)  # faces pointing up/down
is_pot = ((radius >= POT_INNER_RADIUS) & (z_max < STEM_FREE_Z)) | (z_max < SOIL_TOP)
is_soil = ~is_pot & flat & (z_max < STEM_FREE_Z)
is_stem = ~is_pot & ~is_soil & (z_min > SOIL_TOP) & ((radius < STEM_RADIUS) | (z_min > STEM_FREE_Z))
labels = np.where(is_pot, 'Pot', np.where(is_stem, 'Stems', 'Soil'))

parent = parent_of(pot_node_index)
base = {k: v for k, v in pot_node.items() if k in ('matrix', 'translation', 'rotation', 'scale')}
for name in ('Pot', 'Soil', 'Stems'):
    subset = tris[labels == name]
    print(f'{name}: {len(subset)} tris')
    prim = {'attributes': dict(pot_prim['attributes']), 'indices': add_indices(subset), 'material': pot_prim['material']}
    gltf['meshes'].append({'name': name, 'primitives': [prim]})
    gltf['nodes'].append({**base, 'name': name, 'mesh': len(gltf['meshes']) - 1})
    parent.setdefault('children', []).append(len(gltf['nodes']) - 1)
parent['children'].remove(pot_node_index)
del pot_node['mesh']  # orphan node, pruned by optimize

# Pot material: colors come from code, drop all textures.
pot_material['pbrMetallicRoughness'] = {'metallicFactor': 0.0}
pot_material.pop('normalTexture', None)

# ------------------------------------------------------------------- leaves
leaf_node_index, leaf_node = find_node(LEAF_MESH)
leaf_node['name'] = 'Leaves'
gltf['meshes'][leaf_node['mesh']]['name'] = 'Leaves'
leaf_material = gltf['materials'][gltf['meshes'][leaf_node['mesh']]['primitives'][0]['material']]
leaf_image_def, leaf_image = image_of(leaf_material['pbrMetallicRoughness']['baseColorTexture']['index'])
rgba = np.asarray(leaf_image.convert('RGBA'), dtype=np.float32)
leaf_lum = rgba[..., :3] @ np.array([0.299, 0.587, 0.114], dtype=np.float32)
inside = rgba[..., 3] > 127
lo, hi = np.percentile(leaf_lum[inside], [5, 95])
shade = 0.9 + 0.1 * np.clip((leaf_lum - lo) / max(hi - lo, 1), 0, 1)  # faint veins, mostly flat
mask = np.dstack([np.repeat((shade * 255)[..., None], 3, axis=2), rgba[..., 3:4]]).astype(np.uint8)
out = io.BytesIO()
Image.fromarray(mask).save(out, 'PNG')  # RGBA inferred from shape
leaf_image_def['bufferView'] = append_bytes(out.getvalue())
leaf_image_def['mimeType'] = 'image/png'
leaf_material['pbrMetallicRoughness'] = {
    'baseColorTexture': leaf_material['pbrMetallicRoughness']['baseColorTexture'],
    'metallicFactor': 0.0,
}
leaf_material.pop('normalTexture', None)

# --------------------------------------------------------------------- write
while len(binary) % 4:
    binary.append(0)
gltf['buffers'][0]['byteLength'] = len(binary)
json_bytes = json.dumps(gltf, separators=(',', ':')).encode()
json_bytes += b' ' * (-len(json_bytes) % 4)
total = 12 + 8 + len(json_bytes) + 8 + len(binary)
with open(dst, 'wb') as f:
    f.write(struct.pack('<III', 0x46546C67, 2, total))
    f.write(struct.pack('<II', len(json_bytes), 0x4E4F534A) + json_bytes)
    f.write(struct.pack('<II', len(binary), 0x004E4942) + bytes(binary))
print('wrote', dst)
