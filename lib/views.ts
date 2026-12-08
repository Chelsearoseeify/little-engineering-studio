export type Vec3 = readonly [number, number, number];

export interface CameraPose {
  position: Vec3;
  target: Vec3;
}

export interface CameraView extends CameraPose {
  /** Override for portrait / narrow viewports (aspect < NARROW_ASPECT). */
  narrow?: CameraPose;
}

export const NARROW_ASPECT = 0.75;

/**
 * Camera presets. Views are plain data so they can be tuned in one place and
 * later extended (bookshelf, pinboard…) without touching the camera logic.
 */
export const views = {
  overview: {
    // Close, immersive framing: the arched window sits behind the intro text
    // (arch top may crop slightly), desk and lamp fully visible on the right.
    // Solved by projecting the arch outline and desk corners for candidate poses,
    // valid for every desktop aspect from 4:3 to 2:1.
    position: [3.53, 4.15, 3.47],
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
    // Straight at the board (LAYOUT.pinboard), target offset right so it sits left of the panel.
    position: [0.25, 1.8, 0.4],
    target: [0.25, 1.68, -2.2],
    // Portrait: further back so the 0.9 m board fits the width; board in the top half.
    narrow: { position: [-0.1, 2.85, 2.1], target: [-0.1, 1.3, -2.2] },
  },
  bookshelf: {
    // Straight at the shelves (LAYOUT.shelves), offset like the pinboard view.
    position: [1.1, 1.88, 0.4],
    target: [1.1, 1.76, -2.2],
    narrow: { position: [0.78, 2.9, 1.9], target: [0.78, 1.38, -2.2] },
  },
  notepad: {
    // Looking down at the notepad on the desk (LAYOUT.notepad), steep enough to
    // clear the chair; target offset right so it sits left of the credits panel.
    position: [-0.2, 1.95, -0.62],
    target: [-0.2, 0.75, -1.6],
    // Portrait: target in front of the notepad so it sits in the top third, above the panel.
    narrow: { position: [-0.44, 2.35, -0.25], target: [-0.44, 0.75, -1.3] },
  },
} as const satisfies Record<string, CameraView>;

export type ViewId = keyof typeof views;

export function resolvePose(id: ViewId, narrow: boolean): CameraPose {
  const view: CameraView = views[id];
  return narrow && view.narrow ? view.narrow : view;
}
