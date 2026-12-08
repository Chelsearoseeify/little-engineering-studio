import type { MaterialRole } from '../materials';

/**
 * Model manifest: everything needed to load, size and re-skin an imported model.
 * Files are optimized with `scripts/optimize-model.sh` and credited in
 * `public/models/CREDITS.md`.
 */
export interface AssetSpec {
  url: string;
  /**
   * Target size in meters (x = width, y = height, z = depth, front facing +z).
   * Every axis given is fitted exactly; omitted axes scale by the average of the
   * given ones (so one axis = uniform scale).
   */
  fit: { width?: number; height?: number; depth?: number };
  /** Mesh or material name → material role. `'*'` is the fallback. */
  materials: Record<string, MaterialRole>;
  /**
   * Rebuild box-shaped parts (8 corners, 6 faces) as rounded boxes with this
   * corner radius in meters, so sharp low-poly boxes match the soft art style.
   */
  roundBoxes?: number;
  /**
   * Mesh names that keep the alpha of their own base-color texture (alphaTest
   * cutout, double-sided) on top of their role color — e.g. leaf cards whose
   * shape comes from the texture. Everything else ignores the model's textures.
   */
  cutout?: readonly string[];
  /** Rotation (radians, around Y) applied before fitting, if the model's front isn't +z. */
  rotationY?: number;
  /**
   * Extra rotation (radians, XYZ Euler) applied before fitting, for models whose
   * up axis isn't +y. With it, `fit` sizes refer to the re-oriented model.
   */
  rotation?: readonly [number, number, number];
  credit: { title: string; author: string; source: string; license: string };
}
