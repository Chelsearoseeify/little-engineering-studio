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
    // Target sits screen-left of the desk so the room frames on the right, next to the intro text.
    position: [4.6, 4.26, 4.67],
    target: [-0.53, 0.8, -0.87],
    // Portrait: centered, pulled back, room pushed into the upper half above the intro text.
    narrow: { position: [10.36, 6.08, 9.52], target: [0.18, -0.8, -1.48] },
  },
  monitor: {
    // Target offset right so the monitor sits left of the HTML panel. Raised so
    // the line of sight clears the chair backrest.
    position: [0.3, 1.55, 0.02],
    target: [0.3, 1.02, -1.93],
    // Portrait: monitor in the top of the frame, panel docks at the bottom.
    narrow: { position: [0, 1.95, 1.67], target: [0, 0.62, -1.93] },
  },
} as const satisfies Record<string, CameraView>;

export type ViewId = keyof typeof views;

export function resolvePose(id: ViewId, narrow: boolean): CameraPose {
  const view: CameraView = views[id];
  return narrow && view.narrow ? view.narrow : view;
}
