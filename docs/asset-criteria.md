# Choosing 3D Models — Criteria

How to evaluate a model (mesh) before adding it to the studio. Goal: every object looks like it belongs to the same set, loads fast, and is legally safe to use in a public portfolio.

Check the criteria **in order** — an early failure (license, style) makes the rest irrelevant.

---

## 1. File format

| Format | Verdict | Notes |
|---|---|---|
| `.glb` | ✅ Best | Binary glTF: geometry + materials + textures in one file. Web standard, loads directly with drei `useGLTF`. |
| `.gltf` (+ `.bin` + textures) | ✅ Fine | Same format split into files. Convert to `.glb` with one command (`gltf-transform copy in.gltf out.glb`). |
| `.fbx`, `.obj`, `.blend` | ⚠️ Usable | Needs conversion in Blender. Materials often break on the way. Only if the model is clearly worth it. |
| `.usdz`, `.max`, `.c4d`, `.ma` | ❌ Avoid | Apple / proprietary formats, painful or impossible to convert. |

---

## 2. License

| License | Verdict | Why |
|---|---|---|
| **CC0** / Public Domain | ✅ | No conditions. |
| **CC-BY** | ✅ | Allowed with credit to the author → record it in `public/models/CREDITS.md` and the site credits. |
| **CC-BY-SA** | ⚠️ | Allowed, but modified versions must use the same license. OK for a model, read terms. |
| **CC-BY-NC** (non-commercial) | ❌ | A portfolio used for job hunting is arguably commercial use. |
| "Editorial use only" | ❌ | Not allowed in a product/portfolio context. |
| Standard paid licenses (Sketchfab Store, etc.) | ⚠️ | Usually fine for portfolios; read whether redistribution in a web bundle is allowed. |

Also reject anything that copies **copyrighted characters, brands or logos** (e.g. film figurines, branded devices with visible logos).

For every model, record: **author, source URL, license, date downloaded.**

---

## 3. Style fit (the art direction)

Look for:
- **Rounded edges**, soft bevels, slightly chunky "toy-like" proportions.
- **Flat or simple colors** — we re-color everything with our palette anyway.
- **Matte look** — no strong reflections.
- Proportions similar to the other chosen models (not one realistic, one cartoonish).

Avoid:
- **Angular low-poly** (visible facets, hard flat faces).
- **Photorealistic** textures (wood grain photos, scanned fabric).
- **Metallic / glossy** surfaces.
- Over-detailed models next to simple ones.

**Biggest shortcut:** models from the **same author or the same pack** are already coherent with each other.

---

## 4. Separate parts (re-colorability)

We replace the model's materials with our role materials (`fabric`, `wood`, `woodDark`, `ceramic`, `leaf`…). That only works if parts are separable.

- ✅ Chair with separate **seat**, **backrest**, **legs/base** meshes or material slots.
- ✅ Plant with separate **pot**, **soil**, **leaves**.
- ❌ One single mesh with one texture atlas doing all the coloring — very hard to re-color.

How to check: Sketchfab's 3D viewer → "Model inspector" shows meshes and materials. Or load it in Blender / gltf viewer and look at the outliner.

---

## 5. No baked lighting

Some models have shadows and highlights **painted into the texture** (dark corners, fake ambient occlusion, light glints). These conflict with our real lights and look wrong when the lamp or day/night changes.

- ✅ Plain colors or clean textures.
- ❌ Textures with visible shading, gradients, painted shadows.

---

## 6. Detail level (triangle count)

Sketchfab shows **triangles** on every model page. Budget per object:

| Object | Triangles (target) |
|---|---|
| Desk | 2k – 10k |
| Chair | 5k – 15k |
| Monitor | 1k – 5k |
| Desk lamp | 2k – 8k |
| Plant | 3k – 10k |
| Small props (mug, books, phone) | 0.3k – 3k |

Whole scene target: **under 150k triangles**.

Equally important: **consistent density** between objects. A 50-triangle plant next to a 40k-triangle chair looks like two different games. Check with the wireframe pass (`?debug` → passes → wireframe).

---

## 7. File size & textures

- Ideally **< 2 MB** before optimization.
- Textures: **≤ 1024×1024**. 4K textures are a red flag (we'd throw them away anyway).
- After optimization (`gltf-transform optimize` with meshopt + WebP), each model should land around **100–500 KB**.
- Whole scene target: **< 3 MB** of models.

---

## 8. Single object, not a scene

- ✅ One object per file, or a pack where each piece is a separate object we can extract.
- ❌ A full room baked into one mesh.

---

## 9. Nice to have (fixable in code)

These are corrected automatically by our normalization step, so don't reject a model for them:
- Real-world scale.
- Upright orientation (Y up).
- Pivot at the bottom center.
- Clean naming of meshes.

---

## Quick checklist

Copy this for every candidate:

```
Model:            <name> — <url>
Author:           <author>
License:          CC0 / CC-BY / other: ____     ✅ / ❌
Format:           glb / gltf / fbx / obj / other
Style fit:        rounded ☐  matte ☐  flat colors ☐  not low-poly ☐  not photoreal ☐
Separate parts:   yes / no  (which: ________)
Baked lighting:   none / some / heavy
Triangles:        ______   (budget: ______)
File size:        ______   Largest texture: ______
Same pack as:     ______
Verdict:          ✅ pick / 🟡 backup / ❌ reject — reason: ______
```

---

## Where to look

| Source | Good for | Watch out |
|---|---|---|
| [Sketchfab](https://sketchfab.com/) | Stylized "cozy" models, filter by license + downloadable | Check license per model; many are NC |
| [Poly Pizza](https://poly.pizza/) | CC0/CC-BY, simple props | Often angular low-poly |
| [Kenney](https://kenney.nl/assets) | CC0 packs, very consistent | Boxy style, may need bevels |
| [Poly Haven](https://polyhaven.com/models) | CC0, high quality | Mostly photoreal — rarely a fit |
| [ambientCG](https://ambientcg.com/) | CC0 materials/textures | Textures, not models |

Useful Sketchfab search terms: `stylized`, `cozy`, `cute`, `toon`, `isometric room`, `low poly rounded`, `clay`. Filter: **Downloadable** + license **CC0 / CC Attribution**.
