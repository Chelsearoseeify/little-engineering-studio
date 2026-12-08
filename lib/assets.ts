import type { MaterialRole } from './materials';

/**
 * Model manifest: everything needed to load, size and re-skin an imported model.
 * Files are optimized with `scripts/optimize-model.sh` and credited in
 * `public/models/CREDITS.md`.
 */
export interface AssetSpec {
  url: string;
  /**
   * Target size in meters (x = width, y = height, z = depth, front facing +z).
   * Every axis given is fitted exactly; omitted axes scale by the average of the
   * given ones (so one axis = uniform scale).
   */
  fit: { width?: number; height?: number; depth?: number };
  /** Mesh or material name → material role. `'*'` is the fallback. */
  materials: Record<string, MaterialRole>;
  /**
   * Rebuild box-shaped parts (8 corners, 6 faces) as rounded boxes with this
   * corner radius in meters, so sharp low-poly boxes match the soft art style.
   */
  roundBoxes?: number;
  /**
   * Mesh names that keep the alpha of their own base-color texture (alphaTest
   * cutout, double-sided) on top of their role color — e.g. leaf cards whose
   * shape comes from the texture. Everything else ignores the model's textures.
   */
  cutout?: readonly string[];
  /** Rotation (radians, around Y) applied before fitting, if the model's front isn't +z. */
  rotationY?: number;
  /**
   * Extra rotation (radians, XYZ Euler) applied before fitting, for models whose
   * up axis isn't +y. With it, `fit` sizes refer to the re-oriented model.
   */
  rotation?: readonly [number, number, number];
  credit: { title: string; author: string; source: string; license: string };
}

export const ASSETS = {
  /** Current work desk. Only the desk of the "Desk Set" (scripts/keep-meshes.mjs), legs split from the top. */
  deskSetDesk: {
    url: '/models/desk-set-desk.glb',
    // Source is 1.5 × 0.82 × 0.6 m; stretched a little to the footprint you liked,
    // top lowered to desk height.
    fit: { width: 1.72, height: 0.75, depth: 0.72 },
    materials: {
      'Desk-Door_01_Desk_0': 'woodDark',
      'Desk-Door_02_Desk_0': 'woodDark',
      // Legs + crossbars, split from the top offline (scripts/split-below.mjs); same as the chair frame
      Desk_Desk_0_Low: 'device',
      '*': 'wood',
    },
    credit: {
      title: 'Desk Set',
      author: 'Ren Viro Store',
      source: 'https://sketchfab.com/3d-models/desk-set-f26030d09d73422f8ff270425c7c63e0',
      license: 'CC BY 4.0 (http://creativecommons.org/licenses/by/4.0/)',
    },
  },
  monstera: {
    url: '/models/monstera.glb',
    // Source is 1.58 m tall incl. pot; a bit smaller suits the corner.
    fit: { height: 1.1 },
    // Pot/Soil/Stems split by texture color, leaf texture turned into a cutout
    // mask, offline by scripts/prepare-monstera.py.
    materials: { Leaves: 'leaf', Stems: 'leaf', Soil: 'soil', Pot: 'ceramic', '*': 'leaf' },
    cutout: ['Leaves'],
    credit: {
      title: 'Monstera B02',
      author: 'MozzarellaARC',
      source: 'https://skfb.ly/oCVnS',
      license: 'CC BY 4.0 (http://creativecommons.org/licenses/by/4.0/)',
    },
  },
  /** Desk prop. Single mesh; the texture is ignored, so it's one solid color. */
  coffeeMug: {
    url: '/models/coffee-mug.glb',
    fit: { height: 0.095 },
    materials: { '*': 'creamCeramic' },
    credit: {
      title: 'Coffee Mug',
      author: 'The Lister',
      source: 'https://sketchfab.com/3d-models/coffee-mug-6c95897de04143aeb5c75b7630707d27',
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
  /** Plant candidate (not in scene). ~16k tris. */
  rhyzomePlant: {
    url: '/models/rhyzome-plant.glb',
    // Source is 1.81 m tall; desk-sized.
    fit: { height: 0.4 },
    materials: { concrete_pot_lambert3_0: 'terracotta', '*': 'leaf' },
    credit: {
      title: 'Rhyzome Plant',
      author: 'Blizzy',
      source: 'https://sketchfab.com/3d-models/rhyzome-plant-7191a1b935ac452987866573713e4da5',
      license: 'CC BY 4.0 (http://creativecommons.org/licenses/by/4.0/)',
    },
  },
  /**
   * Plant candidate (not in scene). SketchUp export, simplified offline from
   * ~72k to ~21k tris (gltf-transform simplify --ratio 0.15).
   * Role mapping is a best guess from mesh bounds — check it before using:
   * Mesh2_FrontColor_0 mixes the lower pot with leaf backs.
   */
  indoorPlant: {
    url: '/models/indoor-plant.glb',
    // Source is 1.06 m tall incl. pot; sized to fit the 0.3 m deep window sill.
    fit: { height: 0.4 },
    materials: {
      Mesh1_FrontColor_0: 'ceramic', // base
      Mesh2_Groundcover_Gravel_1inch_0: 'soil',
      Mesh2_Translucent_Glass_Gray_0: 'ceramic',
      '*': 'leaf',
    },
    credit: {
      title: 'Indoor Plant',
      author: 'Malek Almsri',
      source: 'https://sketchfab.com/3d-models/indoor-plant-7c5e77d572c848458e5d898ac49f6f27',
      license: 'CC BY 4.0 (http://creativecommons.org/licenses/by/4.0/)',
    },
  },
  /**
   * Hangs by the window. Origin of the source is the hook; real-world scale
   * (2.25 m from hook to seat bottom), front faces +z. Simplified offline from
   * ~72k to ~20k tris (gltf-transform simplify --ratio 0.2). The ceiling rope
   * above the hook is added in code (Blockout.tsx).
   */
  hangingChair: {
    url: '/models/hanging-chair.glb',
    fit: { height: 2.25 },
    materials: { Chair_Fabric: 'cushion', Bamboo: 'wood', '*': 'wood' },
    credit: {
      title: 'Outdoor Hanging Lounge Chair',
      author: 'Kless Gyzen',
      source: 'https://sketchfab.com/3d-models/outdoor-hanging-lounge-chair-ed88609057db40bf94a5b79ff6485410',
      license: 'CC BY 4.0 (http://creativecommons.org/licenses/by/4.0/)',
    },
  },
  /**
   * "Personal Computer" split into one file per object (scripts/split-computer.mjs)
   * so each can be placed on its own. The source is ~2× real size and faces +z;
   * every part is fitted to a real size here.
   */
  computerMonitor: {
    url: '/models/computer-monitor.glb',
    // ~27" screen, about the size of the old blockout monitor (the monitor camera view is framed on it).
    fit: { width: 0.6 },
    materials: { Cube_Screen_0: 'screen', Cube_LightMat_0: 'bulb', '*': 'whitePlastic' },
    credit: {
      title: 'Personal Computer',
      author: 'CommunicationNode',
      source: 'https://sketchfab.com/3d-models/personal-computer-aa398650fe6e4baa8771c71266d842f4',
      // Share-alike: a modified version of this model must be released under CC BY-SA too.
      license: 'CC BY-SA 4.0 (http://creativecommons.org/licenses/by-sa/4.0/)',
    },
  },
  computerKeyboard: {
    url: '/models/computer-keyboard.glb',
    fit: { width: 0.44 },
    materials: { Cube_LightMat_0: 'bulb', '*': 'whitePlastic' },
    credit: {
      title: 'Personal Computer',
      author: 'CommunicationNode',
      source: 'https://sketchfab.com/3d-models/personal-computer-aa398650fe6e4baa8771c71266d842f4',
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
   * Open laptop on the desk. Simplified offline from ~57k to ~12k tris
   * (gltf-transform simplify --ratio 0.2). Roles by mesh, from the source:
   * Object_3 = display, Object_4 = bezel, Object_5–8 = keys / trackpad.
   */
  laptop: {
    url: '/models/laptop.glb',
    fit: { width: 0.32 },
    materials: {
      Object_3: 'screen',
      Object_4: 'device',
      Object_5: 'device',
      Object_6: 'device',
      Object_7: 'device',
      Object_8: 'device',
      '*': 'whitePlastic',
    },
    credit: {
      title: 'Laptop',
      author: 'Oleg Muzyka',
      source: 'https://sketchfab.com/3d-models/laptop-5ee15da877a84df3aade63344d9fc1a4',
      license: 'CC BY 4.0 (http://creativecommons.org/licenses/by/4.0/)',
    },
  },
  /**
   * Floor cushions under the window: one model, two colors (one spec per color).
   * Simplified offline from 8.4k to ~3k tris (gltf-transform simplify --ratio 0.35).
   */
  floorCushionCream: {
    url: '/models/floor-cushion.glb',
    fit: { width: 0.85 },
    materials: { '*': 'cushion' },
    credit: {
      title: 'CUSHION 3',
      author: 'Daniel.Orlando.Tapia',
      source: 'https://sketchfab.com/3d-models/cushion-3-c7701400e97a4c8eb736945613a4cc54',
      license: 'CC BY 4.0 (http://creativecommons.org/licenses/by/4.0/)',
    },
  },
  floorCushionMauve: {
    url: '/models/floor-cushion.glb',
    fit: { width: 0.85 },
    materials: { '*': 'fabric' },
    credit: {
      title: 'CUSHION 3',
      author: 'Daniel.Orlando.Tapia',
      source: 'https://sketchfab.com/3d-models/cushion-3-c7701400e97a4c8eb736945613a4cc54',
      license: 'CC BY 4.0 (http://creativecommons.org/licenses/by/4.0/)',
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
  /**
   * Open spiral notepad with a pen and two stickers. Welded + simplified offline
   * from ~77k to ~6k tris. Already in meters (≈ 33 × 22 cm incl. the pen).
   * Identical materials get merged when optimizing, so roles key off node names.
   * Stickers lose their printed art (textures unused) and read as small colored labels.
   */
  notepad: {
    url: '/models/notepad.glb',
    fit: { width: 0.32 },
    materials: {
      Object_8: 'leaf', // cover
      Object_24: 'device', // spiral binding
      Object_14: 'rosePlastic', // tab on the left page
      Object_44: 'lampShade', // tab on the right page
      Object_10: 'blanket', // hand sticker
      Object_26: 'ceramic', // star sticker
      Object_28: 'lampShade', // pen body
      Object_36: 'device', // pen grip
      Object_30: 'whitePlastic', // pen tip
      Object_32: 'whitePlastic',
      Object_34: 'whitePlastic', // pen label
      '*': 'paper', // pages, perforation, page edges
    },
    credit: {
      title: 'Office decor notepad',
      author: 'Chenchanchong',
      source: 'https://sketchfab.com/3d-models/office-decor-notepad-9fa709af7b10416e89930e1c00dc597a',
      license: 'CC BY 4.0 (http://creativecommons.org/licenses/by/4.0/)',
    },
  },
  /**
   * Curled receipt on the desk: opens the credits. The model's own print (a
   * store receipt) was stripped offline; ours is drawn in code (Receipt in
   * Blockout.tsx) onto the same UVs. Model is ~2 × 1 units → 16 × 8 cm.
   */
  receipt: {
    url: '/models/receipt.glb',
    fit: { width: 0.16 },
    materials: { '*': 'paper' },
    credit: {
      title: 'Receipt',
      author: 'evansharp',
      source: 'https://sketchfab.com/3d-models/receipt-49d7eda516c544a49727f0c92a9a9725',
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
  officeChair: {
    url: '/models/office-chair.glb',
    // Model faces +z; turn it so the seat faces the desk (LAYOUT.floor.chair adds the angle).
    rotationY: Math.PI,
    // Uniform scale: real chair is ~1.06 m, slightly smaller reads cozier → seat ≈ 0.42 m.
    fit: { height: 1.0 },
    // The source is one mesh; scripts split it offline into these parts by geometry island.
    materials: {
      Seat: 'fabric',
      Back: 'fabric',
      '*': 'device', // Frame: base, casters, gas lift, armrests, back support
    },
    credit: {
      title: 'Office Chair',
      author: 'Tomaso',
      source: 'https://skfb.ly/6TPPI',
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
} as const satisfies Record<string, AssetSpec>;
