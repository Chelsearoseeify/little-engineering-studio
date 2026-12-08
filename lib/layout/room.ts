/**
 * Walls and floor deliberately extend past what the camera sees (`right`,
 * `front`, `wallHeight`), so the view is immersive and no room edge is ever
 * in frame — like a film set. Values come from ray-casting the screen border
 * of every camera view; re-check them if a camera pose changes.
 * The furnished area is roughly x -2.2..2.2, z -2.2..0.7.
 */
export const room = { left: -2.2, back: -2.2, right: 3.6, front: 3.0, wallHeight: 3.6, wallThickness: 0.15 };
