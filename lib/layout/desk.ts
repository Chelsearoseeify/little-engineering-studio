import type { Vec3 } from '../views';
import { DESK_TOP, onDesk, onFloor, onMat } from './surfaces';

const COASTER_THICKNESS = 0.006;

/** Mug center; the coaster sits under it and the mug stands on the coaster. */
const MUG_SPOT = { x: -0.25, z: -1.85 };

/** The desk and everything on it. */
export const desk = {
  /** Desk footprint (matches the desk model's fit), its back 3 cm off the back wall. */
  frame: { position: onFloor(0.15, -1.81), width: 1.72, depth: 0.72 },

  /* Back row, against the wall (left → right) */

  /** Pen cup in the back-left corner, beside the desk plant. */
  penCup: { position: onDesk(-0.64, -2.08) },
  /** Small plant left of the monitor, next to the pen cup. */
  plant: { position: onDesk(-0.44, -2.05), rotationY: 0.4 },
  monitor: { position: onDesk(0, -1.95), rotationY: 0 },
  /** Laptop right of the monitor, turned a little toward the chair. */
  laptop: { position: onDesk(0.5, -1.9), rotationY: -0.35 },
  /** Glass water bottle with a cork cap, right of the laptop. */
  bottle: { position: onDesk(0.8, -1.8) },
  /** Desk lamp. `bulb` is a world position — used by Lighting for the warm light. */
  lamp: { position: onDesk(0.8, -1.98), bulb: [0.58, 1.14, -1.88] as Vec3 },

  /* Front row, by the chair (left → right) */

  /** Open notepad with its pen, front-left of the keyboard. */
  notepad: { position: onDesk(-0.5, -1.8), rotationY: 0.2 },
  /** Wooden coaster under the mug (centered on the cup, not the handle). */
  coaster: { radius: 0.056, thickness: COASTER_THICKNESS },
  /** Coffee mug left of the pad, standing on its coaster. */
  mug: { position: [MUG_SPOT.x, DESK_TOP + COASTER_THICKNESS, MUG_SPOT.z] as Vec3 },
  /**
   * Felt desk pad under the keyboard and mouse (center, size in m).
   * Clear of the notepad (left) and the mug.
   */
  mat: { position: onDesk(0.07, -1.64), width: 0.62, depth: 0.3, cornerRadius: 0.025 },
  keyboard: { position: onMat(0, -1.65), rotationY: 0 },
  /** Mouse on the pad, right of the keyboard, turned a little toward the chair. */
  mouse: { position: onMat(0.29, -1.62), rotationY: -0.12 },
  /**
   * Receipt (credits) at the front-right corner. Turned so its print reads
   * from the chair (long side toward the camera).
   */
  receipt: { position: onDesk(0.7, -1.65), rotationY: 1.5 * Math.PI - 0.3 },
};
