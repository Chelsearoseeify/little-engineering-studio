import type { AssetSpec } from './spec';

/** The desk and everything on it. */
export const deskAssets = {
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
} as const satisfies Record<string, AssetSpec>;
