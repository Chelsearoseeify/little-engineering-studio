import type { AssetSpec } from './spec';

/** On the back wall's shelves. */
export const wallAssets = {
  /** Small low-poly plant in a wooden pot, on the top shelf next to the books. */
  smallPlant: {
    url: '/models/small-potted-plant.glb',
    fit: { height: 0.28 },
    materials: { m_wood: 'terracotta', lambert3: 'soil', '*': 'leafCool' },
    credit: {
      title: 'Assignment 8: Plant',
      author: 'Teague McGinn',
      source: 'https://sketchfab.com/3d-models/assignment-8-plant-4e4e9400cb95484e874daf37fa1a3f18',
      license: 'CC BY 4.0 (http://creativecommons.org/licenses/by/4.0/)',
    },
  },
  /**
   * Small pothos in a pot on wooden legs, on the bottom shelf. The leaves are textured cards: their
   * texture was turned into a flat white mask offline (scripts/leaf-mask.py
   * --flat, no vein shading) and kept as a cutout (like the monstera), shipped
   * at 256 px. Pot simplified ~4.5k → ~0.8k tris; leaf cards left as is
   * (simplifying them would warp their texture mapping).
   */
  pothosStand: {
    url: '/models/pothos-stand.glb',
    // Source is 0.8 m tall; shelf-sized (the gap under the top shelf is ~0.37 m).
    fit: { height: 0.22 },
    materials: { POT_WOOD_LEGS_WOODEN_LEGS_POT_0: 'wood', '*': 'leafBright' },
    cutout: ['POTHOS_POTHOS_Mat_0'],
    credit: {
      title: '[FREE] Pothos Potted Plant - Money Plant',
      author: 'AllQuad',
      source: 'https://sketchfab.com/3d-models/free-pothos-potted-plant-money-plant-e9832f38484f4f85b3f9081b51fa3799',
      license: 'CC BY 4.0 (http://creativecommons.org/licenses/by/4.0/)',
    },
  },
} as const satisfies Record<string, AssetSpec>;
