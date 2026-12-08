import type { Vec3 } from '../math';

export interface CameraPose {
  position: Vec3;
  target: Vec3;
}

export interface CameraView extends CameraPose {
  /** Override for portrait / narrow viewports (aspect < NARROW_ASPECT). */
  narrow?: CameraPose;
}

export const NARROW_ASPECT = 0.75;
