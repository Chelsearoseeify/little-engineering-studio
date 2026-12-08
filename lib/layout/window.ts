import type { Vec3 } from '../views';
import { WINDOW_SILL } from './surfaces';

/**
 * Arched window on the left wall. `centerZ` pins it along the wall.
 * `straight` = height of the vertical sides; the arch adds width / 2 on top.
 * With these values: sill 0.42 m, arch top 2.62 m.
 */
export const window = {
  centerZ: -0.35,
  width: 2.4,
  sill: WINDOW_SILL,
  straight: 1.0,

  /**
   * Sheer curtains on a rod above the window, in front of the sill.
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

  /** Plant on the sill (board x -2.22..-2.06, runs z -1.61..0.91), at its front / left-on-screen end. */
  sillPlant: { position: [-2.14, WINDOW_SILL, 0.62] as Vec3, rotationY: 0 },

  /** Where the moon sits, as a direction the moonlight comes from (outside the left wall, high up). */
  moonLight: [-5, 4.5, 0.2] as Vec3,
};
