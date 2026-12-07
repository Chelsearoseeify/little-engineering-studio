# Next Steps — Room Plan, Assets, Placement

Status as of 2026-12-07: blockout scene done, arched window done (see `mvp-plan.md`, baseline screenshots in `lookdev/01-*`). Next milestone: **replace the blockout with real models in a deliberately planned room.**

Work in three parts. Decisions come before shopping: plan the room first, then look for models that fit the plan.

---

## Part 1 — Room plan

Goal: decide the layout once, including spots for future objects, so the room doesn't need rearranging later.

### Decisions needed (from Selene)

| # | Question | Options | Current |
|---|---|---|---|
| 1 | Room feel | Corner diorama (2 walls, open front) / 3-wall room (more enclosed) | Corner diorama |
| 2 | Size | Small real room (~4.4 × 2.9 m furnished area) / smaller and denser | 4.4 × 2.9 m furnished; walls/floor extend off-camera |
| 3 | Window | ✅ **Decided:** big arched window filling the left wall, moon shining through it | Done (`lookdev/02-*`) |
| 4 | Reserved spots | Bookshelf, pinboard, phone, + personal objects (cat bed? record player? guitar?) | None |
| 5 | Zoom | ⌘/Ctrl + wheel and pinch (recommended) / plain wheel | Disabled |

### Tasks

- [ ] Draw a top-down floor plan: room dimensions, desk, chair, window, plant, reserved spots for future interactive objects.
- [x] Move all positions/rotations into `lib/layout.ts` — one place to edit the room.
- [x] Arched window: left wall is a real slab with an arch-shaped hole (`Shape` + `ExtrudeGeometry`), wood frame with grid bars, interior ledge, night-sky backdrop with moon and stars. Walls cast shadows, so moonlight enters only through the window and projects its grid on the floor.
- [ ] Split `Blockout.tsx`:
  - [x] `components/studio/Room.tsx` — floor, walls, arched window, night view.
  - `components/studio/objects/Monitor.tsx` — click, hover, screen.
  - `components/studio/objects/Lamp.tsx` — owns its light.
  - Remaining placeholders stay generic until real assets replace them.
- [ ] Add placeholder blocks for reserved spots (bookshelf, pinboard, phone…).
- [ ] **Debug gizmo**: in `?debug`, click an object and drag/rotate it with drei `PivotControls`; panel shows the values to copy into `lib/layout.ts`.
- [ ] **Lamp lighting fix**: replace the shadowless `pointLight` with a shadow-casting `spotLight` aimed at the desk; keep a weak shadowless point light for the wall glow. Measure cost (2 shadow renders total).
- [ ] **Zoom** (if option B): ⌘/Ctrl + wheel and pinch to zoom, clamped range; plain wheel keeps scrolling the page; small hint on first plain-wheel attempt.
- [x] Immersive framing: no room edge ever in frame. Walls and floor extend past the camera's view (sized by ray-casting the screen border for 4:3 → 21:9 and phone aspects); moon shadow box widened to cover all visible surfaces (2048 px map). Screenshots `lookdev/03-*`.
- [ ] Re-tune camera views (`lib/views.ts`) for the new layout, wide + narrow. *(Overview re-framed for the arched window — whole room fits right of the intro text; re-check after final layout.)*
- [ ] Lookdev screenshots → `lookdev/02-room-plan-*`.

**Checkpoint:** Selene reviews the floor plan + new blockout before any model search.

---

## Part 2 — Asset shortlist

Goal: 2–3 candidates per object, evaluated with `asset-criteria.md`.

### Objects (MVP)

| Object | Material roles | Triangle budget |
|---|---|---|
| Desk ✅ "Desk Set" by Ren Viro Store (CC BY), desk only — alternatives kept: "Vintage Wooden Table" by Poring, "Computer Desk" by felixawani | wood, woodDark (drawer fronts), device (legs, like the chair frame) | 1.3k tris |
| Office chair ✅ "Office Chair" by Tomaso (CC BY) — one mesh split offline into Seat / Back / Frame | fabric (seat, back), device (frame) | 5k tris |
| Monitor | device, screen | 1k – 5k |
| Desk lamp | lampShade, plastic, bulb | 2k – 8k |
| Potted plant ✅ "Monstera B02" by MozzarellaARC (CC BY) — leaves keep only their texture cutout (`AssetSpec.cutout`) | ceramic (pot), soil, leaf (leaves, stems) | 8.7k tris |

Optional if found in the same pack: keyboard, mug, books, shelf.

### Tasks

- [ ] Search Sketchfab / Poly Pizza / Kenney (filters: downloadable, CC0 / CC-BY).
- [ ] Prefer one author/pack for all five objects.
- [ ] Present a shortlist table per object: preview link, license, triangles, separate parts, baked lighting, style fit, recommendation.
- [ ] Selene picks.
- [ ] Record author, URL, license for each pick in `public/models/CREDITS.md`.

**Checkpoint:** final picks approved.

---

## Part 3 — Import & placement

Goal: real models in the planned room, looking like one set.

### Tasks

- [x] `scripts/optimize-model.sh`: `gltf-transform optimize` (meshopt geometry, WebP textures 256, parts kept separate). Desk: 1.29 MB → 16.5 KB; vintage table: 2.83 MB → 33 KB (spec-gloss converted with `metalrough` first).
- [x] `lib/assets.ts`: manifest per model — file, target size, material role mapping, credit.
- [x] `components/studio/Asset.tsx`: generic loader —
  1. `useGLTF` + clone scene.
  2. Normalize: bounding box → scale to target size, pivot bottom-center, sit on floor.
  3. Re-material: mesh name → role, `*` fallback; per-mesh opt-out for meaningful textures.
  4. Smooth normals where faceted.
- [ ] Swap each blockout group for its `<Asset>` at the same `lib/layout.ts` spot. *(Desk done: desk from "Desk Set" (other objects stripped), 1.72 × 0.72 m, 0.75 m tall; vintage table kept as alternative. Chair done: office chair, fit to 1.0 m height. Plant done: monstera, 1.1 m. Blockouts shown while loading.)*
- [ ] **Before deploy:** visible credits on the site for CC BY models (see `public/models/CREDITS.md`).
- [ ] Monitor and lamp: real model + existing behavior (click, light).
- [ ] Validation passes in `?debug`:
  1. Clay — silhouettes and proportions coherent?
  2. Wireframe — triangle density consistent?
  3. Color — palette and lighting coherent?
  4. Grayscale screenshot — desk and lamp the brightest focus?
- [ ] Lookdev screenshots → `lookdev/03-assets-*`, compare with reference + `01-*`.

**Checkpoint:** "do the models look like one set?" — success criterion of the MVP.

---

## After this milestone

1. **Measure performance** on a real laptop + mid-range phone: FPS, draw calls (< 50), triangles (< 150k), model weight (< 3 MB). Record numbers.
2. **Blockout polish leftovers**: warmer lighting, screen content, idle animation (respecting reduced motion).
3. **Phase 3** — more interactive objects: bookshelf → How I Think, pinboard → About, lamp → day/night, phone → Contact. Consider scroll-driven camera.
4. **Phase 4** — real content: MDX case studies, routes, résumé.
5. **Phase 5** — polish, accessibility audit, optimization, **Vercel deploy (only on Selene's go-ahead)**.
