import type { Path } from 'three';

/**
 * Appends an arch outline to a Shape or Path: vertical sides from `bottom` to
 * `spring`, then a half circle on top. Clockwise for holes, counter-clockwise
 * for outer outlines (three.js expects holes wound opposite to their shape).
 */
export function traceArch(path: Path, halfWidth: number, bottom: number, spring: number, clockwise: boolean, cx = 0) {
  if (clockwise) {
    path.moveTo(cx - halfWidth, bottom);
    path.lineTo(cx - halfWidth, spring);
    path.absarc(cx, spring, halfWidth, Math.PI, 0, true);
    path.lineTo(cx + halfWidth, bottom);
  } else {
    path.moveTo(cx - halfWidth, bottom);
    path.lineTo(cx + halfWidth, bottom);
    path.lineTo(cx + halfWidth, spring);
    path.absarc(cx, spring, halfWidth, 0, Math.PI, false);
  }
  path.closePath();
  return path;
}
