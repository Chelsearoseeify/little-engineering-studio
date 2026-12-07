# MVP Plan — The Cozy Desk

Technical foundation for the first MVP of **The Little Engineering Studio**.
Goal: validate look & feel of the 3D scene before building the portfolio.

Decisions locked: **pnpm**, **Next.js (App Router)**, deploy on **Vercel (Pro)**. Assets chosen later — blockout first.

---

## 0. Guiding decisions

1. **Blockout before assets.** Build desk / chair / monitor / lamp / plant from rounded primitives (drei `RoundedBox`, capsules, cylinders). Lock camera, composition and lighting first. Then swap in GLBs. This separates "is the mood right?" from "do the assets match?". Rounded primitives in the palette are also a credible fallback if sourced assets clash.
2. **Asset curation is the main risk, not code.** Poly Pizza / Kenney lean angular low-poly, which conflicts with the art direction. Shortlist 2–3 candidates per object before integrating.
3. **No copyrighted characters** (e.g. figurines from films) in the scene.

---

## 1. Project structure

```
app/
  layout.tsx            # fonts, metadata
  page.tsx              # server component: intro HTML + <Studio/>
  globals.css
components/
  studio/
    Studio.tsx          # client: owns `view` state; canvas + HTML controls + panel
    StudioCanvas.tsx    # next/dynamic ssr:false; <Canvas>, lights, camera
    CameraRig.tsx       # CameraControls + view presets
    Lighting.tsx        # all lights in one place
    Blockout.tsx        # primitive placeholders (replaced by Asset later)
    Asset.tsx           # (later) generic GLB loader: normalize + re-material
    ProjectPanel.tsx    # HTML panel, placeholder project
    studio.module.css
lib/
  palette.ts            # hex tokens (shared CSS + 3D)
  materials.ts          # role-based materials (wood, fabric, leaf…)
  views.ts              # camera presets { overview, monitor }
  assets.ts             # (later) manifest: url, target size, material map, credit
public/models/          # (later) optimized .glb + CREDITS.md
scripts/optimize.sh     # (later) gltf-transform pipeline
docs/
  mvp-plan.md
  lookdev/              # screenshot log
```

Flat on purpose. One generic `Asset`, not one component per model. Split only when it hurts.

**Why Next over Vite:** Vite is faster for a pure prototype, but Phase 4 needs routing/SEO. Migrating later costs more than Next overhead now. Canvas is client-only.

---

## 2. Dependencies

| Package | Why | Status |
|---|---|---|
| `next`, `react`, `react-dom`, `typescript` | scaffold | install |
| `three`, `@types/three` | renderer | install |
| `@react-three/fiber` | React ↔ three (v9, React 19) | install |
| `@react-three/drei` | `useGLTF`, `CameraControls`, `ContactShadows`, `Environment`/`Lightformer`, `useCursor`, `StatsGl`, `RoundedBox` | install |
| `leva` | live light/material tuning during lookdev, only behind `?debug` | install |
| `@gltf-transform/cli`, `gltfjsx` | asset pipeline | `pnpm dlx`, not installed |

**Deliberately skipped:**
- **GSAP** — `CameraControls.setLookAt(..., true)` already gives smooth, interruptible transitions. Add only for choreographed sequences.
- **zustand** — R3F v9 bridges React context into the Canvas; one `useState` in `Studio.tsx` drives both 3D and HTML.
- **postprocessing** — measure first. Bloom/AO is a Phase 5 candidate.
- **MDX, Tailwind** — MDX in Phase 4. CSS Modules are built in.

---

## 3. GLB loading & customization (after blockout)

**Offline pipeline, once per asset:**
```
pnpm dlx @gltf-transform/cli optimize in.glb out.glb \
  --compress meshopt --texture-compress webp --texture-size 1024
```
drei `useGLTF` decodes meshopt natively. Record size + license in `CREDITS.md`.

**Runtime (`Asset.tsx`):**
1. `useGLTF(url)` → clone scene (independent instances).
2. **Normalize:** compute `Box3`, scale to real-world target from manifest (e.g. desk 1.2 m wide), pivot bottom-center, sit on `y=0`.
3. **Re-material:** replace source materials with shared role materials:
   ```ts
   { id: 'chair', url: '/models/chair.glb', width: 0.6,
     materials: { Seat: 'fabric', Legs: 'woodDark', '*': 'fabric' } }
   ```
   `materials.ts` = ~8 `MeshStandardMaterial`, roughness 0.7–0.9, metalness 0, palette colors. Mesh-name → role mapping with `*` fallback. This is the main coherence lever: every asset re-skinned from the same set.
4. **Per-mesh opt-out** where a texture carries real detail (book spines): keep map, clamp roughness/metalness.
5. Faceted sources: `mergeVertices` + `computeVertexNormals` to smooth.

**gltfjsx:** for inspecting mesh names/structure, not for generating per-model components. Switch to it only when an asset needs per-node animation (lamp arm, drawer).

---

## 4. Camera & interactions

**Camera:** perspective, low FOV (~25°), isometric-ish angle. Ortho gives the purest isometric look but makes zoom-to-monitor feel flat and harder to tune. A/B during blockout if desired.

**Views as data:**
```ts
export const views = {
  overview: { position: [4, 3.2, 4], target: [0, 0.8, 0] },
  monitor:  { position: [0.3, 1.15, 0.9], target: [0, 1.05, 0] },
} as const;
export type ViewId = keyof typeof views;
```
`CameraRig` reacts to `view` → `controls.setLookAt(...pos, ...target, !reducedMotion)`. No free orbit; at most small clamped azimuth drift.

**State flow:**
```
Studio (useState<ViewId>)
 ├─ StudioCanvas → monitor onClick → setView('monitor')
 ├─ HTML controls → <button>Selected work</button> → setView('monitor')
 └─ ProjectPanel (view==='monitor') → "Back to studio" / Esc → setView('overview')
```

**Details:**
- Hover monitor: `useCursor` + slight emissive lift on screen.
- Click/tap only fires if pointer moved < ~4px (drag ≠ click).
- `frameloop="demand"`: render only on camera motion / hover change.

**Accessibility:**
- HTML button list is the primary control; 3D click is a shortcut to the same action.
- Panel open → focus moves to heading; close → focus returns to trigger; Esc closes.
- Visible `:focus-visible` rings.
- `prefers-reduced-motion` → instant camera cuts, no idle animation.
- Canvas `aria-hidden` + text description. All content in DOM.
- No WebGL → static fallback; HTML remains fully functional.
- Canvas lazy-loaded after HTML paints → hero text stays LCP; three (~150KB gz) off critical path.

---

## 5. Visual consistency validation

Repeatable passes, each a toggle in the `?debug` panel:

1. **Clay pass** — all meshes one neutral matte material. Checks silhouette, roundness, proportion, scale. If coherent in clay, color will work.
2. **Wireframe pass** — poly density. Target within ~5× of each other per object size.
3. **Palette pass** — role materials + lighting.
4. **Grayscale screenshot** — value hierarchy: desk + lamp glow brightest, room falls into plum.

**Lookdev log:** fixed `overview` camera, screenshot after each change into `docs/lookdev/NN-description.png`, compared side by side with the reference.

**Lighting rig (one shadow caster):**
- `hemisphereLight`: plum sky, warm cream ground, low intensity.
- `directionalLight` (moonlight, lavender-blue) from window side — casts shadow, 1024 map.
- `pointLight` in lamp shade (amber), no shadow, + emissive bulb.
- `ContactShadows` under furniture for soft grounding.
- `<Environment>` from `Lightformer`s — no HDR download, soft highlights.
- Tone mapping **AgX vs Neutral**, A/B in debug. ACES shifts pastels orange/desaturated.

---

## 6. Risks & trade-offs

| Risk | Impact | Mitigation |
|---|---|---|
| Asset style clash / angular low-poly | high — kills core goal | Shortlist before code; prefer Sketchfab "stylized/cozy"; smooth normals; fallback = coded rounded primitives |
| Licensing | med | CC0 / CC-BY only. Avoid CC-BY-NC (job-hunting portfolio ≈ commercial). `CREDITS.md` + footer credits |
| Shadow/light perf | med | One shadow caster, `ContactShadows`, demand frameloop, `dpr={[1, 1.5]}`. Budget: < 50 draw calls, < 150k tris, < 3MB GLB total, 60fps desktop / 30+ mid mobile. Measure via `StatsGl` + `gl.info` |
| Material override kills baked detail | low/med | Per-mesh opt-out |
| SSR/hydration vs three | low | `next/dynamic` ssr:false; three imports confined to `studio/` |
| Mobile: no hover, small targets | med | HTML controls primary; tighter framing preset on narrow screens |
| Ortho vs perspective look | low | A/B in blockout |
| Scope creep (day/night, books, phone) | med | Lights isolated in `Lighting.tsx` so day/night slots in later — not built now |

---

## 7. Build order (checkpoints)

1. **Scaffold + blockout** — Next + R3F, rounded primitives, camera, lighting, palette, debug panel. → review mood screenshot.
2. **Interaction** — monitor click → camera → panel, HTML controls, reduced motion, WebGL fallback.
3. **Asset spike** — shortlist candidates (license, tri count, style fit).
4. **Real assets** — pipeline, normalize, clay pass → palette pass. → review vs reference.
5. **Measure** — asset sizes, FPS, draw calls on desktop + real phone. Record numbers.
6. **Deploy** — Vercel preview per PR.
