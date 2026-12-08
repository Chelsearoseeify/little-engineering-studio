import type { Vec3 } from '../math';
import { onFloor } from './surfaces';

/** Furniture standing on the floor. */
export const floor = {
  /** Big rectangular carpet: center x/z, `width` (along x before rotating) × `depth`, turned around its center. */
  carpet: { centerX: -0.3, centerZ: -0.95, width: 3.0, depth: 2.0, border: 0.12, rotationY: 0 },

  /** Office chair in front of the desk, turned toward the camera a little. */
  chair: { position: onFloor(0.05, -1.05), rotationY: 0.35 },

  /**
   * Tall plant in a stone pot, front-left by the window, beside the sill plant.
   * Pot just in front of the curtain plane (x = -2.0), behind the second cushion.
   */
  tallPlant: { position: onFloor(-1.8, 0.72), rotationY: 0 },

  /** Monstera right of the desk (desk right edge x ≈ 1.01). */
  plant: { position: onFloor(1.35, -1.95) },

  /**
   * Tripod floor lamp between the hanging chair and the desk (built in Blockout.tsx).
   * `bulb` is relative to `position` — used by Lighting.
   */
  lamp: { position: onFloor(-1.0, -1.95), bulb: [0, 1.36, 0] as Vec3 },

  /**
   * Hanging chair by the window. `position.y` = seat bottom above the floor;
   * a rope runs from the model's hook up past the top of the frame (no ceiling is modeled).
   * rotationY -π/2 would face the window (-x); a bit less keeps it readable from the camera.
   * Its back touches the curtain plane (x ≈ -2.0 at 0.9 m) and the floor lamp is on its
   * other side, so it can't move; the curtains bend behind it instead. `keepOut` = sphere
   * (world center, radius) fitted to the back of the basket, used by Curtains.tsx.
   */
  hangingChair: {
    position: [-1.5, 0.35, -1.6] as Vec3,
    rotationY: 0.7,
    keepOut: { center: [-1.5, 0.95, -1.6] as Vec3, radius: 0.54 },
  },

  /**
   * Two big floor cushions (≈85 × 86 × 22 cm) under the window, overlapping a
   * little. Kept clear of the curtains at rest (x ≥ -1.42: back edge ≈ -1.94);
   * when the curtains sway they stop at the cushions (keep-out zones in Curtains.tsx).
   */
  cushions: [
    { position: onFloor(-1.42, -0.62), rotationY: 0.3 },
    { position: onFloor(-1.36, 0.12), rotationY: -0.45 },
  ],
  /** Footprint used by the curtains' keep-out zones: radius from the cushion center, height. */
  cushionBounds: { radius: 0.52, height: 0.22 },
};
