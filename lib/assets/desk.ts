import type { AssetSpec } from './spec';

/** The desk and everything on it. */
export const deskAssets = {
  /** ZZ plant in a cream ceramic pot, next to the monitor. Leaves and stems share the leaf color. */
  zzPlant: {
    url: '/models/zz-plant.glb',
    fit: { height: 0.32 },
    materials: { CeramicTrio_CreamGlaze_Export: 'creamCeramic', Succulent_Soil_Export: 'soil', '*': 'leafDeep' },
    credit: {
      title: 'ZZ Plant in Ceramic Pot',
      author: 'Jerovdl',
      source: 'https://sketchfab.com/3d-models/zz-plant-in-ceramic-pot-crafted-by-jerovdl-544d4c1621254fa28144c2f1e27287a7',
      license: 'CC BY 4.0 (http://creativecommons.org/licenses/by/4.0/)',
    },
  },
  /** Pen holder with six markers, in the back-left corner. No textures: flat colors mapped by material. */
  penHolder: {
    url: '/models/pen-holder.glb',
    // Source is 15.4 cm across; a little smaller fits the corner (markers stick up ≈ 19 cm).
    fit: { width: 0.08 },
    // By node: the optimizer merges the flat-color materials into one palette material.
    materials: {
      Object_5: 'penCup', // holder
      Object_7: 'ceramic', // yellow marker
      Object_9: 'rosePlastic', // salmon
      Object_11: 'terracotta', // orange
      Object_13: 'lampShade', // blue
      Object_15: 'device', // blue-grey
      Object_17: 'whitePlastic', // off-white
      '*': 'penCup',
    },
    credit: {
      title: 'Pen Holder with Pens',
      author: 'Jerovdl',
      source: 'https://sketchfab.com/3d-models/pen-holder-with-pens-crafted-by-jerovdl-518467fafaa64290ae709d1c7ec097a8',
      license: 'CC BY 4.0 (http://creativecommons.org/licenses/by/4.0/)',
    },
  },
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
      '*': 'deskWood',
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
    // ~30" screen: a bit bigger than the old blockout monitor, so it holds its own as the
    // focal point of the room (the monitor camera view is framed on it).
    // Foot made smaller (68%) and flatter (40%) offline: scripts/reshape-monitor-base.mjs.
    fit: { width: 0.66 },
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
   * Wireless mouse. Source is a ~2.1M-tri scan-like export (the wheel alone 1.9M,
   * split in 65k chunks); simplified offline per part to ≤1500 tris, ~20k total
   * (scripts/simplify-parts.mjs, budget 1500, error 0.02). Parts, from the source:
   * mouse_top_1 = top shell, polymsh_7 = upper side band, polymsh4_22 = lower
   * sides, polymsh3_20 = seam lines, polymsh1_9 = strip around the wheel,
   * polymsh2_17 = thumb buttons; the rest is the underside.
   */
  mouse: {
    url: '/models/wireless-mouse.glb',
    fit: { depth: 0.105 },
    // Model's front (wheel) faces -x; turn it toward the monitor (-z).
    rotationY: -Math.PI / 2,
    materials: {
      mouse_top_1: 'whitePlastic',
      polymsh_7: 'whitePlastic',
      polymsh4_22: 'plastic',
      // Seam lines: thin after simplifying, they break into dots in a dark color.
      polymsh3_20: 'plastic',
      mouse_wheel_3: 'lampShade',
      '*': 'device',
    },
    credit: {
      title: 'computer mouse',
      author: 'mfk',
      source: 'https://sketchfab.com/3d-models/computer-mouse-f502604d3d9547088e9a56a3a32661ae',
      license: 'CC BY 4.0 (http://creativecommons.org/licenses/by/4.0/)',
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
    // The display has no UVs; generate them so it can show a texture (Laptop.tsx).
    planarUV: ['Object_3'],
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
} as const satisfies Record<string, AssetSpec>;
