import type { Vec3 } from './views';

/**
 * The room plan: every object's position in one place, in meters.
 * Origin = floor level. x+ right, y+ up, z+ toward the camera.
 * Inner wall faces: back wall at z = room.back, left wall at x = room.left.
 */

export const DESK_TOP = 0.75;
/** Desk pad thickness: the keyboard and mouse sit on top of it. */
export const DESK_MAT_THICKNESS = 0.004;
const DESK_MAT_TOP = DESK_TOP + DESK_MAT_THICKNESS;
const COASTER_THICKNESS = 0.006;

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
   * Sheer curtains on a rod above the arched window, in front of the sill.
   * `x` = curtain plane (wall face at room.left); panel edges are world z.
   * Two panels drawn across the whole window (it sits behind the intro text);
   * the frame and moon still show through the sheer fabric. They leave a
   * narrow gap (~10 cm at the rod, wider at the tie-back) in front of the moon:
   * the only place the direct moonlight gets through, so it draws a slit of
   * light across the carpet. Move the gap along z to move the slit.
   * `pull` = how far the inner edge is drawn back toward the outer edge around
   * `tieY`, like a loose tie-back.
   */
  curtains: {
    x: -2.0,
    rodY: 2.76,
    rodFrom: -1.8,
    rodTo: 1.1,
    hemY: 0.03,
    tieY: 0.95,
    panels: [
      { outer: 1.0, inner: -0.84, pull: 0.12 },
      { outer: -1.75, inner: -0.94, pull: 0.12 },
    ],
  },

  /**
   * Big rectangular carpet on the floor: center x/z, `width` × `depth` in meters
   * (width along x before rotating), rotationY in radians around its center.
   */
  carpet: { centerX: -0.3, centerZ: -0.95, width: 3.0, depth: 2.0, border: 0.12, rotationY: 0 },

  /** Desk footprint (matches ASSETS.vintageTable.fit), its back 3 cm off the back wall. */
  // Vintage table: position z -1.735, depth 0.87.
  desk: { position: [0.15, 0, -1.81] as Vec3, width: 1.72, depth: 0.72 },
  monitor: { position: [0, DESK_TOP, -1.95] as Vec3, rotationY: 0 },
  keyboard: { position: [0, DESK_MAT_TOP, -1.65] as Vec3, rotationY: 0 },
  /**
   * Felt desk pad under the keyboard and mouse (center on the desk, size in m).
   * Clear of the notepad (left) and the mug (right).
   */
  deskMat: { position: [0.07, DESK_TOP, -1.64] as Vec3, width: 0.62, depth: 0.3, cornerRadius: 0.025 },
  /** Mouse on the pad, right of the keyboard, turned a little toward the chair. */
  mouse: { position: [0.29, DESK_MAT_TOP, -1.62] as Vec3, rotationY: -0.12 },
  /** Laptop right of the monitor, turned a little toward the chair. */
  laptop: { position: [0.5, DESK_TOP, -1.9] as Vec3, rotationY: -0.35 },
  lamp: { position: [0.8, DESK_TOP, -1.98] as Vec3 },
  /** Tripod floor lamp between the hanging chair and the desk (built in Blockout.tsx). */
  floorLamp: { position: [-1.0, 0, -1.95] as Vec3 },
  /** Open notepad with its pen, front-left of the keyboard. */
  notepad: { position: [-0.5, DESK_TOP, -1.8] as Vec3, rotationY: 0.2 },
  /** Receipt (credits) at the front-right corner of the desk, past the mug. Turned so its print reads from the chair (long side toward the camera). */
  receipt: { position: [0.7, DESK_TOP, -1.65] as Vec3, rotationY: 1.5 * Math.PI - 0.3 },
  /** Pen cup in the back-left corner against the wall, beside the desk plant. */
  penCup: { position: [-0.64, DESK_TOP, -2.08] as Vec3 },
  /** Wooden coaster under the mug (centered on the cup, not the handle). */
  coaster: { radius: 0.056, thickness: COASTER_THICKNESS },
  /** Coffee mug left of the pad, standing on its coaster. */
  mug: { position: [-0.25, DESK_TOP + COASTER_THICKNESS, -1.85] as Vec3 },
  /** Glass water bottle with a cork cap, right of the pad, in front of the laptop. */
  bottle: { position: [0.8, DESK_TOP, -1.8] as Vec3 },
  /** World position of the lamp bulb — used by Lighting for the warm light. */
  lampBulb: [0.58, 1.14, -1.88] as Vec3,
  /** Floor lamp bulb, relative to LAYOUT.floorLamp.position — used by Lighting. */
  floorLampBulb: [0, 1.36, 0] as Vec3,
  chair: { position: [0.05, 0, -1.05] as Vec3, rotationY: 0.35 },
  /** Monstera on the floor, right of the desk (desk right edge x ≈ 1.01). */
  plant: { position: [1.35, 0, -1.95] as Vec3 },
  /** Small plant on the desk, against the wall left of the monitor, next to the pen cup. */
  deskPlant: { position: [-0.44, DESK_TOP, -2.05] as Vec3, rotationY: 0.4 },
  /** On the window sill (top at window.sill, board x -2.22..-2.06, runs z -1.61..0.91), at its front/left-on-screen end. */
  windowPlant: { position: [-2.14, 0.42, 0.62] as Vec3, rotationY: 0 },
  /**
   * Two big floor cushions (≈85 × 86 × 22 cm) under the window, overlapping a
   * little. Kept clear of the curtains at rest (x ≥ -1.42: back edge ≈ -1.94);
   * when the curtains sway they stop at the cushions (keep-out zones in Curtains.tsx).
   */
  floorCushions: [
    { position: [-1.42, 0, -0.62] as Vec3, rotationY: 0.3 },
    { position: [-1.36, 0, 0.12] as Vec3, rotationY: -0.45 },
  ],
  /** Footprint used by the curtains' keep-out zones: radius from the cushion center, height. */
  floorCushionBounds: { radius: 0.52, height: 0.22 },
  /**
   * Back-wall decor above the desk (wall face at z = room.back). x/y are the
   * center on the wall, sizes in meters.
   */
  pinboard: { x: -0.1, y: 1.68, width: 0.9, height: 0.6 },
  /** Framed poster on the back wall behind the hanging chair, top kept under the string lights. */
  poster: { x: -1.5, y: 1.75, width: 0.5, height: 0.7 },
  /** Floating shelves: one board per height in `ys`. */
  shelves: { x: 0.78, ys: [1.45, 1.85], width: 0.7, depth: 0.2 },
  /**
   * String lights: the wire hangs between consecutive anchors (on the back wall,
   * a few cm in front of it). Each span sags `sagPerMeter` × its length in the
   * middle; bulbs every `bulbSpacing` m. First span runs behind the hanging chair.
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
  /**
   * Hanging chair by the window. `position.y` = seat bottom above the floor;
   * a rope runs from the model's hook up past the top of the frame (no ceiling is modeled).
   */
  // rotationY -π/2 turns the seat (model front +z) to face the window (-x); a bit less keeps it readable from the camera.
  hangingChair: { position: [-1.5, 0.35, -1.6] as Vec3, rotationY: 0.7 },
} as const;

/** Where the moon sits, as a direction the moonlight comes from (outside the left wall, high up). */
export const MOON_LIGHT_POSITION: Vec3 = [-5, 4.5, 0.2];
