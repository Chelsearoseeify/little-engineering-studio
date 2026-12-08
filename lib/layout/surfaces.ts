import type { Vec3 } from '../views';

/**
 * Shared heights and placement helpers: where things rest.
 * Each returns a world position at (x, z) on that surface.
 */

export const DESK_TOP = 0.75;
/** Desk pad thickness: the keyboard and mouse sit on top of it. */
export const DESK_MAT_THICKNESS = 0.004;
const DESK_MAT_TOP = DESK_TOP + DESK_MAT_THICKNESS;
export const WINDOW_SILL = 0.42;

/** On the desk surface at (x, z). */
export const onDesk = (x: number, z: number): Vec3 => [x, DESK_TOP, z];
/** On the felt desk pad at (x, z). */
export const onMat = (x: number, z: number): Vec3 => [x, DESK_MAT_TOP, z];
/** On the floor at (x, z). */
export const onFloor = (x: number, z: number): Vec3 => [x, 0, z];
