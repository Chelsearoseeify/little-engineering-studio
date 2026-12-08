import type { Vec3 } from '../math';
import { room } from './room';

// 1.1 m wide: one book per tool in Skills, plus the plants. Left edge just clears the pinboard.
const SHELVES = { x: 0.98, ys: [1.45, 1.85], width: 1.1, depth: 0.2 };
/** Shelf board thickness (m): things on a shelf stand at y + SHELF_THICKNESS / 2. */
export const SHELF_THICKNESS = 0.03;

/** Back-wall decor (wall face at z = room.back). x/y are the center on the wall, sizes in meters. */
export const wall = {
  pinboard: { x: -0.1, y: 1.68, width: 0.9, height: 0.6 },
  /** Framed poster behind the hanging chair, top kept under the string lights. */
  poster: { x: -1.5, y: 1.75, width: 0.5, height: 0.7 },
  /** Floating shelves right of the pinboard: one board per height in `ys`. */
  shelves: SHELVES,
  /** Small pothos on the bottom shelf, between the books and the diffuser. */
  shelfPothos: {
    position: [SHELVES.x + 0.25, SHELVES.ys[0] + SHELF_THICKNESS / 2, room.back + SHELVES.depth / 2] as Vec3,
    rotationY: -0.4,
  },
  /** Small potted plant on the top shelf, between the upright books and the stack. */
  shelfPlant: {
    position: [SHELVES.x + 0.225, SHELVES.ys[1] + SHELF_THICKNESS / 2, room.back + SHELVES.depth / 2] as Vec3,
    rotationY: 0,
  },
  /**
   * String lights: the wire hangs between consecutive anchors (world positions,
   * a few cm in front of the wall). Each span sags `sagPerMeter` × its length
   * in the middle; bulbs every `bulbSpacing` m. First span runs behind the hanging chair.
   */
  stringLights: {
    anchors: [
      [-2.12, 2.45, -2.17],
      [-1.0, 2.45, -2.17],
      [0.5, 2.5, -2.17],
      [2.0, 2.45, -2.17],
    ] as readonly Vec3[],
    sagPerMeter: 0.19,
    bulbSpacing: 0.13,
  },
};
