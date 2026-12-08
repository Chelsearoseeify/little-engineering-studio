/**
 * The room plan: every object's position, in meters, one file per area.
 *
 * Coordinates: origin at floor level, x+ right, y+ up, z+ toward the camera.
 * Inner wall faces: back wall at z = room.back, left wall at x = room.left.
 *
 *   room   — the shell (walls and floor slab)
 *   window — the arched window and everything attached to it
 *   floor  — furniture standing on the floor
 *   desk   — the desk and everything on it
 *   wall   — decor hung on the back wall
 *   surfaces — shared heights (DESK_TOP…) and onDesk / onMat / onFloor helpers
 *
 * Unless noted, `position` is a world position and `rotationY` turns the
 * object around its own vertical axis (radians).
 */
import { desk } from './desk';
import { floor } from './floor';
import { room } from './room';
import { wall } from './wall';
import { window } from './window';

export { DESK_MAT_THICKNESS, DESK_TOP } from './surfaces';
export { SHELF_THICKNESS } from './wall';

export const LAYOUT = { room, window, floor, desk, wall } as const;
