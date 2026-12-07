# The Little Engineering Studio

Portfolio of a frontend engineer, set in a small, cozy, interactive 3D studio.

Current phase: **MVP blockout** — scene built from rounded primitives to lock camera, composition and lighting before real assets. See [`docs/mvp-plan.md`](docs/mvp-plan.md).

## Develop

```bash
pnpm install
pnpm dev            # http://localhost:3000  (add ?debug for the lookdev panel)
pnpm lint && pnpm build
```

## Lookdev

Append `?debug` to the URL to open the Leva panel:

- **render** — tone mapping (AgX / Neutral / ACES), exposure
- **passes** — clay (one neutral material: silhouette & proportion check), wireframe (poly density), stats (FPS / GPU)
- **Lighting** — hemisphere, moon (only shadow caster), desk lamp, contact shadows

After a visual change, save a screenshot from the default camera in `docs/lookdev/NN-description.jpg`.

## Structure

```
app/                     page (server-rendered intro) + layout + global tokens
components/studio/
  Studio.tsx             client: view state, HTML controls, Esc, focus management
  StudioCanvas.tsx       lazy, client-only <Canvas>; lookdev controls
  CameraRig.tsx          camera-controls transitions between view presets
  Lighting.tsx           every light in one place
  Room.tsx               floor, walls, arched window (real hole), night view
  Asset.tsx              generic model loader: fit to size, re-material, round box parts
  Blockout.tsx           placeholder furniture (+ loads real models as they arrive)
  ProjectPanel.tsx       HTML panel for the monitor
lib/
  layout.ts              the room plan: every position in one place
  assets.ts              model manifest: file, size, material roles, credit
public/models/           optimized .glb files + CREDITS.md
scripts/optimize-model.sh  optimize a downloaded .glb for the web
  palette.ts             colors (mirrored in app/globals.css)
  materials.ts           role-based matte materials + clay
  views.ts               camera presets (wide + narrow)
```

## Deploy

Vercel (Next.js preset, pnpm). No environment variables required.
