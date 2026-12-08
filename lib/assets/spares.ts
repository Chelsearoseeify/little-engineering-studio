import type { AssetSpec } from './spec';

/** Models shipped in public/models but not in the scene (alternatives, removed props). Still credited: their files are served. */
export const spareAssets = {
  /**
   * Not in scene: was on the top shelf, replaced by the small plant.
   * Silver splash pothos (3D scan). Simplified offline from ~950k to ~33k tris
   * (gltf-transform weld + simplify --ratio 0.01). The pot sits off-center:
   * the leaves spread toward +z, so they spill over the shelf's front edge.
   */
  silverPothos: {
    url: '/models/silver-pothos.glb',
    fit: { width: 0.38 },
    materials: { 'Material.001': 'ceramic', '*': 'leaf' },
    credit: {
      title: 'Silver splash Pothos',
      author: 'Lassi Kaukonen',
      source: 'https://sketchfab.com/3d-models/silver-splash-pothos-514c37b439914fa6985271c1c8b95811',
      license: 'CC BY 4.0 (http://creativecommons.org/licenses/by/4.0/)',
    },
  },
  /** Not in scene: was the desk plant, replaced by the ZZ plant. ~16k tris. */
  rhyzomePlant: {
    url: '/models/rhyzome-plant.glb',
    // Source is 1.81 m tall; desk-sized. Was the desk plant, replaced by the ZZ plant.
    fit: { height: 0.4 },
    materials: { concrete_pot_lambert3_0: 'terracotta', '*': 'leaf' },
    credit: {
      title: 'Rhyzome Plant',
      author: 'Blizzy',
      source: 'https://sketchfab.com/3d-models/rhyzome-plant-7191a1b935ac452987866573713e4da5',
      license: 'CC BY 4.0 (http://creativecommons.org/licenses/by/4.0/)',
    },
  },
  /** Not in scene (removed from right of the desk — didn't fit). ~17k tris. Ground disc removed offline (scripts/keep-meshes.mjs). */
  housePlant: {
    url: '/models/house-plant.glb',
    // Source is 1.84 m tall.
    fit: { height: 0.75 },
    // Pot ('material'), soil disc, leaves ('plant') + their lighter edges ('plant_rim').
    materials: { material: 'ceramic', soil: 'soil', '*': 'leaf' },
    credit: {
      title: 'House Plant',
      author: 'AdiSage',
      source: 'https://sketchfab.com/3d-models/house-plant-4c4cfc7a848a45ada6e5facf2280ac3a',
      // Share-alike: a modified version of this model must be released under CC BY-SA too.
      license: 'CC BY-SA 4.0 (http://creativecommons.org/licenses/by-sa/4.0/)',
    },
  },
  /** Not in scene (replaced by the laptop). */
  computerTower: {
    url: '/models/computer-tower.glb',
    fit: { height: 0.4 },
    materials: { Cube_LightMat_0: 'bulb', '*': 'whitePlastic' },
    credit: {
      title: 'Personal Computer',
      author: 'CommunicationNode',
      source: 'https://sketchfab.com/3d-models/personal-computer-aa398650fe6e4baa8771c71266d842f4',
      // Share-alike: a modified version of this model must be released under CC BY-SA too.
      license: 'CC BY-SA 4.0 (http://creativecommons.org/licenses/by-sa/4.0/)',
    },
  },
  /** Not in scene: the cables run between the parts' original spots, so they only fit if nothing moves. */
  computerCables: {
    url: '/models/computer-cables.glb',
    fit: { height: 0.2 },
    materials: { '*': 'device' },
    credit: {
      title: 'Personal Computer',
      author: 'CommunicationNode',
      source: 'https://sketchfab.com/3d-models/personal-computer-aa398650fe6e4baa8771c71266d842f4',
      // Share-alike: a modified version of this model must be released under CC BY-SA too.
      license: 'CC BY-SA 4.0 (http://creativecommons.org/licenses/by-sa/4.0/)',
    },
  },
  /**
   * Pink headphones. Not in scene (removed from the desk). Backdrop plane removed (scripts/keep-meshes.mjs),
   * then welded + simplified offline from ~269k to ~8k tris (the ear cushions
   * were ~250k on their own).
   */
  pinkHeadphones: {
    url: '/models/pink-headphones.glb',
    // Source stands upright (band up, ear axis = x): lay it flat on its back, band toward -z.
    rotation: [-Math.PI / 2, 0, 0],
    fit: { width: 0.19 },
    materials: { Base: 'rosePlastic', Cush: 'cushion', '*': 'device' },
    credit: {
      title: 'Pink Headphones',
      author: 'TaSeen',
      source: 'https://sketchfab.com/3d-models/pink-headphones-845594dd64794ae0bc10239bb3990734',
      license: 'CC BY 4.0 (http://creativecommons.org/licenses/by/4.0/)',
    },
  },
  /** Alternative desk (swap in Blockout.tsx, footprint in LAYOUT.desk.frame). */
  vintageTable: {
    url: '/models/vintage-table.glb',
    // Long side runs along the model's z axis → turn it to face the camera.
    rotationY: Math.PI / 2,
    // Top stays at desk height; footprint shrunk from the uniform-scale 1.94 × 0.99 m.
    // Width and depth scale by the same factor (~0.88), so the top keeps its
    // proportions — the table just reads a little taller and the legs a little slimmer.
    fit: { width: 1.72, height: 0.75, depth: 0.87 },
    materials: { '*': 'wood' },
    credit: {
      title: 'Vintage Wooden Table',
      author: 'Poring',
      source: 'https://skfb.ly/oButK',
      license: 'CC BY 4.0 (http://creativecommons.org/licenses/by/4.0/)',
    },
  },
  /** Previous desk, kept as an alternative (swap in Blockout.tsx). */
  computerDesk: {
    url: '/models/desk.glb',
    // Per-axis fit keeps the planned footprint (monitor and lamp stay put).
    // Safe here because every part is a box rebuilt at its final size.
    fit: { width: 1.5, height: 0.75, depth: 0.7 },
    materials: {
      // Drawer fronts
      'Cube.004_0': 'woodDark',
      'Cube.005_0': 'woodDark',
      'Cube.006_0': 'woodDark',
      '*': 'wood',
    },
    roundBoxes: 0.012,
    credit: {
      title: 'Computer Desk',
      author: 'felixawani',
      source: 'https://skfb.ly/6BRuF',
      license: 'CC BY 4.0 (http://creativecommons.org/licenses/by/4.0/)',
    },
  },
  /**
   * Not in scene: replaced by the wireless mouse (ASSETS.mouse).
   * Logitech M310. Both meshes were named "defaultMaterial" in the export;
   * renamed after their parent nodes offline (scripts/name-meshes-by-parent.mjs).
   * Real M310 ≈ 10 × 6 × 3.9 cm.
   */
  logitechMouse: {
    url: '/models/mouse.glb',
    fit: { depth: 0.1 },
    // Model's buttons face +z; turn them toward the monitor (-z).
    rotationY: Math.PI,
    materials: { SM_mouseWheel_L: 'device', '*': 'whitePlastic' },
    credit: {
      title: 'Logitech M310 Mouse',
      author: 'Nick Scott',
      source: 'https://sketchfab.com/3d-models/logitech-m310-mouse-062b547dbd9a42ce94ff0c94ab9ce3af',
      license: 'CC BY 4.0 (http://creativecommons.org/licenses/by/4.0/)',
    },
  },
} as const satisfies Record<string, AssetSpec>;
