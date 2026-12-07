import type { Vec3 } from './views';

/**
 * The room plan: every object's position in one place, in meters.
 * Origin = floor level. x+ right, y+ up, z+ toward the camera.
 * Inner wall faces: back wall at z = room.back, left wall at x = room.left.
 */

export const DESK_TOP = 0.75;

export const LAYOUT = {
  /**
   * Walls and floor deliberately extend past what the camera sees (`right`,
   * `front`, `wallHeight`), so the view is immersive and no room edge is ever
   * in frame — like a film set. Values come from ray-casting the screen border
   * of every camera view; re-check them if a camera pose changes.
   * The furnished area is roughly x -2.2..2.2, z -2.2..0.7.
   */
  room: { left: -2.2, back: -2.2, right: 3.6, front: 3.0, wallHeight: 3.6, wallThickness: 0.15 },

  /**
   * Arched window on the left wall. `centerZ` pins it along the wall.
   * `straight` = height of the vertical sides; the arch adds width / 2 on top.
   * With these values: sill 0.42 m, arch top 2.62 m.
   */
  window: { centerZ: -0.35, width: 2.4, sill: 0.42, straight: 1.0 },

  /**
   * Big rectangular carpet on the floor: center x/z, `width` × `depth` in meters
   * (width along x before rotating), rotationY in radians around its center.
   */
  carpet: { centerX: -0.3, centerZ: -0.95, width: 3.0, depth: 2.0, border: 0.12, rotationY: 0 },

  /** Desk footprint (matches ASSETS.vintageTable.fit), its back 3 cm off the back wall. */
  // Vintage table: position z -1.735, depth 0.87.
  desk: { position: [0.15, 0, -1.81] as Vec3, width: 1.72, depth: 0.72 },
  monitor: { position: [0, DESK_TOP, -1.95] as Vec3, rotationY: 0 },
  keyboard: { position: [0, DESK_TOP, -1.65] as Vec3, rotationY: 0 },
  /** Laptop right of the monitor, turned a little toward the chair. */
  laptop: { position: [0.5, DESK_TOP, -1.9] as Vec3, rotationY: -0.35 },
  lamp: { position: [0.8, DESK_TOP, -1.98] as Vec3 },
  /** Right of the keyboard (was the blockout mug inside the monitor group). */
  mug: { position: [0.42, DESK_TOP, -1.63] as Vec3 },
  /** World position of the lamp bulb — used by Lighting for the warm light. */
  lampBulb: [0.58, 1.14, -1.88] as Vec3,
  chair: { position: [0.05, 0, -1.05] as Vec3, rotationY: 0.35 },
  /** Monstera on the floor, right of the desk (desk right edge x ≈ 1.01). */
  plant: { position: [1.35, 0, -1.95] as Vec3 },
  /** Small plant on the desk, left of the monitor. */
  deskPlant: { position: [-0.5, DESK_TOP, -1.98] as Vec3, rotationY: 0.4 },
  /** On the window sill (top at window.sill, board center x ≈ -2.07, runs z -1.61..0.91), at its front/left-on-screen end. */
  windowPlant: { position: [-2.06, 0.42, 0.62] as Vec3, rotationY: 0 },
  /**
   * Hanging chair by the window. `position.y` = seat bottom above the floor;
   * a rope runs from the model's hook up past the top of the frame (no ceiling is modeled).
   */
  // rotationY -π/2 turns the seat (model front +z) to face the window (-x); a bit less keeps it readable from the camera.
  hangingChair: { position: [-1.5, 0.35, -1.6] as Vec3, rotationY: 0.7 },
} as const;

/** Where the moon sits, as a direction the moonlight comes from (outside the left wall, high up). */
export const MOON_LIGHT_POSITION: Vec3 = [-5, 4.5, 0.2];
