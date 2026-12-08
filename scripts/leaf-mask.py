"""
Turn a material's base-color texture into a cutout mask for the studio's flat-color style.

Alpha (the leaf shape) is kept; RGB becomes near-white with a faint trace of
the original shading (veins), so in code the leaf role color multiplies it
and alphaTest cuts the shape (see `cutout` in lib/assets/spec.ts). Without
this, a dark green texture would darken the role color.
With --flat, RGB is pure white: one flat leaf color, no veins (matches the
primitive-built plants).

Usage (then run scripts/optimize-model.sh on the output):
    python3 -I scripts/leaf-mask.py [--flat] in.glb out.glb MaterialName [MaterialName ...]
Needs Pillow + numpy.
"""

import io
import json
import struct
import sys

import numpy as np
from PIL import Image

args = sys.argv[1:]
flat = '--flat' in args
args = [a for a in args if a != '--flat']

# Mask brightness range: darkest texel → SHADE_MIN, brightest → 1.
SHADE_MIN = 1.0 if flat else 0.78

src, dst, *material_names = args
if not material_names:
    sys.exit(__doc__)

data = open(src, 'rb').read()
json_len = struct.unpack_from('<I', data, 12)[0]
gltf = json.loads(data[20:20 + json_len])
bin_header = 20 + json_len
bin_len = struct.unpack_from('<I', data, bin_header)[0]
binary = bytearray(data[bin_header + 8:bin_header + 8 + bin_len])

done = 0
for material in gltf.get('materials', []):
    if material.get('name') not in material_names:
        continue
    tex_info = material.get('pbrMetallicRoughness', {}).get('baseColorTexture')
    if tex_info is None:
        sys.exit(f"{material['name']}: no base-color texture")
    image = gltf['images'][gltf['textures'][tex_info['index']]['source']]
    view = gltf['bufferViews'][image['bufferView']]
    start = view.get('byteOffset', 0)
    img = Image.open(io.BytesIO(binary[start:start + view['byteLength']])).convert('RGBA')
    px = np.asarray(img).astype(np.float32) / 255
    luma = px[..., :3] @ np.array([0.2126, 0.7152, 0.0722], dtype=np.float32)
    lo, hi = np.percentile(luma[px[..., 3] > 0.5], [2, 98]) if (px[..., 3] > 0.5).any() else (0, 1)
    shade = SHADE_MIN + (1 - SHADE_MIN) * np.clip((luma - lo) / max(hi - lo, 1e-6), 0, 1)
    out = np.dstack([shade, shade, shade, px[..., 3]])
    buf = io.BytesIO()
    Image.fromarray((out * 255).astype(np.uint8)).save(buf, 'PNG')
    png = buf.getvalue()
    # Append the new image (4-byte aligned) and point the existing view at it.
    binary += b'\0' * (-len(binary) % 4)
    view['byteOffset'] = len(binary)
    view['byteLength'] = len(png)
    binary += png
    image['mimeType'] = 'image/png'
    print(f"{material['name']}: {img.size[0]}x{img.size[1]} mask, alpha kept")
    done += 1

if done != len(material_names):
    sys.exit(f'only {done} of {len(material_names)} materials found')

binary += b'\0' * (-len(binary) % 4)
gltf['buffers'][0]['byteLength'] = len(binary)
js = json.dumps(gltf, separators=(',', ':')).encode()
js += b' ' * (-len(js) % 4)
out = struct.pack('<III', 0x46546C67, 2, 12 + 8 + len(js) + 8 + len(binary))
out += struct.pack('<II', len(js), 0x4E4F534A) + js
out += struct.pack('<II', len(binary), 0x004E4942) + bytes(binary)
open(dst, 'wb').write(out)
