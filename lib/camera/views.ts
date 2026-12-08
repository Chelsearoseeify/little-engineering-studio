import type { CameraPose, CameraView } from './types';

/**
 * Camera presets. Views are plain data so they can be tuned in one place and
 * later extended (bookshelf, pinboard…) without touching the camera logic.
 */
export const views = {
  overview: {
    // Close, immersive framing, turned toward the window: the arch and moon sit
    // behind the intro text, the hanging chair at the center, the desk and lamp
    // on the right, the bookshelves fully in frame. Picked in the browser
    // (?debug logs the pose when the camera rests).
    position: [2.5, 1.98, 3.57],
    target: [-0.6, 1.36, -1.0],
    // Portrait: desk, lamp and part of the window in the top half, above the intro text.
    narrow: { position: [8.34, 5.28, 7.86], target: [-0.21, -0.5, -1.39] },
  },
  monitor: {
    // Target offset right so the monitor sits left of the HTML panel. Raised so
    // the line of sight clears the chair backrest.
    position: [0.3, 1.55, 0.02],
    target: [0.3, 1.02, -1.93],
    // Portrait: monitor in the top of the frame, panel docks at the bottom.
    narrow: { position: [0, 1.95, 1.67], target: [0, 0.62, -1.93] },
  },
  pinboard: {
    // Straight at the board (LAYOUT.wall.pinboard), target offset right so it sits left of the panel.
    position: [0.25, 1.8, 0.4],
    target: [0.25, 1.68, -2.2],
    // Portrait: further back so the 0.9 m board fits the width; board in the top half.
    narrow: { position: [-0.1, 2.85, 2.1], target: [-0.1, 1.3, -2.2] },
  },
  bookshelf: {
    // Straight at the shelves (LAYOUT.wall.shelves), offset like the pinboard view;
    // far enough back for the 1.1 m boards to fit left of the panel.
    position: [1.47, 1.88, 1.35],
    target: [1.47, 1.72, -2.2],
    narrow: { position: [0.98, 2.9, 3.4], target: [0.98, 0.95, -2.2] },
  },
  receipt: {
    // Looking down at the receipt on the desk (LAYOUT.desk.receipt), close enough to
    // read its print; target offset right so it sits left of the credits panel.
    position: [0.98, 1.3, -1.08],
    target: [0.98, 0.75, -1.56],
    // Portrait: target in front of the receipt so it sits in the top third, above the panel.
    narrow: { position: [0.88, 1.6, -0.91], target: [0.88, 0.75, -1.36] },
  },
} as const satisfies Record<string, CameraView>;

export type ViewId = keyof typeof views;

export function resolvePose(id: ViewId, narrow: boolean): CameraPose {
  const view: CameraView = views[id];
  return narrow && view.narrow ? view.narrow : view;
}
