import type { AssetSpec } from './spec';

/** Furniture standing on the floor. */
export const floorAssets = {
  /** Tall plant in a stone pot. Simplified offline from ~93k to ~14k tris (gltf-transform simplify --ratio 0.15). */
  tallPlant: {
    url: '/models/stone-pot-plant.glb',
    fit: { height: 1.0 },
    materials: { Material_3: 'terracotta', stone: 'soil', Material_2: 'woodDark', '*': 'leafForest' },
    credit: {
      title: 'Plant',
      author: 'Martin.Laberge',
      source: 'https://sketchfab.com/3d-models/plant-527624eb804b4a54aac80f462b7779c3',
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
  /**
   * Hangs by the window. Origin of the source is the hook; real-world scale
   * (2.25 m from hook to seat bottom), front faces +z. Simplified offline from
   * ~72k to ~20k tris (gltf-transform simplify --ratio 0.2). The ceiling rope
   * above the hook is added in code (Blockout.tsx).
   */
  hangingChair: {
    url: '/models/hanging-chair.glb',
    fit: { height: 2.25 },
    materials: { Chair_Fabric: 'chairCushion', Bamboo: 'rattan', '*': 'rattan' },
    credit: {
      title: 'Outdoor Hanging Lounge Chair',
      author: 'Kless Gyzen',
      source: 'https://sketchfab.com/3d-models/outdoor-hanging-lounge-chair-ed88609057db40bf94a5b79ff6485410',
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
} as const satisfies Record<string, AssetSpec>;
