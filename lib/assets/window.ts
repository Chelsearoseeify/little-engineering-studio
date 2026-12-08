import type { AssetSpec } from './spec';

/** On the window sill. */
export const windowAssets = {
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
      '*': 'leafDeep',
    },
    credit: {
      title: 'Indoor Plant',
      author: 'Malek Almsri',
      source: 'https://sketchfab.com/3d-models/indoor-plant-7c5e77d572c848458e5d898ac49f6f27',
      license: 'CC BY 4.0 (http://creativecommons.org/licenses/by/4.0/)',
    },
  },
} as const satisfies Record<string, AssetSpec>;
