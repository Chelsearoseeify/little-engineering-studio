import { DoubleSide, MeshPhysicalMaterial, MeshStandardMaterial } from 'three';
import { palette, sceneTones } from './palette';

/**
 * Materials are assigned by *role*, not per object. Every blockout primitive —
 * and later every imported GLB mesh — maps to one of these roles. Sharing one
 * small set of matte materials is the main lever for visual coherence.
 */
export type MaterialRole =
  | 'wood'
  | 'woodDark'
  | 'fabric'
  | 'cushion'
  | 'wall'
  | 'floor'
  | 'ceramic'
  | 'leaf'
  | 'soil'
  | 'plastic'
  | 'whitePlastic'
  | 'device'
  | 'lampShade'
  | 'rug'
  | 'carpet'
  | 'carpetBorder'
  | 'cork'
  | 'paper'
  | 'fairyBulb'
  | 'blanket'
  | 'deskMat'
  | 'coffee'
  | 'terracotta'
  | 'penCup'
  | 'creamCeramic'
  | 'rosePlastic'
  | 'glass'
  | 'water'
  | 'screen'
  | 'bulb'
  | 'moon'
  | 'nightSky';

export type Materials = Record<MaterialRole, MeshStandardMaterial>;

const matte = (color: string, roughness = 0.85) =>
  new MeshStandardMaterial({ color, roughness, metalness: 0 });

/**
 * Cheap see-through glass: plain alpha blending (no transmission pass) with
 * a clearcoat so the lamp leaves a sharp highlight. depthWrite off so what's
 * inside (water) still draws.
 */
const clear = (color: string, opacity: number) =>
  new MeshPhysicalMaterial({ color, roughness: 0.05, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.05, transparent: true, opacity, depthWrite: false });

const glow = (color: string, emissive: string, emissiveIntensity: number) =>
  new MeshStandardMaterial({ color, emissive, emissiveIntensity, roughness: 0.6, metalness: 0 });

export function createMaterials(): Materials {
  const lampShade = matte(palette.lavender, 0.75);
  lampShade.side = DoubleSide;
  // Single-sheet cloth: both sides visible where it folds over the seat.
  const blanket = matte(sceneTones.blanket, 1);
  blanket.side = DoubleSide;

  return {
    wood: matte(sceneTones.wood, 0.8),
    woodDark: matte(sceneTones.woodDark, 0.8),
    fabric: matte(palette.dustyMauve, 0.95),
    /** Light upholstery (hanging chair seat). */
    cushion: matte(palette.warmCream, 0.95),
    wall: matte(sceneTones.wall, 0.95),
    floor: matte(sceneTones.floor, 0.85),
    ceramic: matte(palette.peach, 0.7),
    leaf: matte(palette.sage, 0.8),
    soil: matte(sceneTones.soil, 1),
    plastic: matte(palette.warmCream, 0.7),
    whitePlastic: matte(sceneTones.whitePlastic, 0.6),
    device: matte(sceneTones.device, 0.55),
    lampShade,
    rug: matte(sceneTones.rug, 1),
    carpet: matte(sceneTones.carpet, 1),
    carpetBorder: matte(sceneTones.carpetBorder, 1),
    cork: matte(sceneTones.cork, 1),
    paper: matte(sceneTones.paper, 0.9),
    /** String-light bulbs: softer than the lamp bulb, many of them. */
    blanket,
    deskMat: matte(sceneTones.deskMat, 1),
    /** Slight sheen so the surface catches the lamp. */
    coffee: matte(sceneTones.coffee, 0.25),
    terracotta: matte(sceneTones.terracotta, 0.8),
    penCup: matte(sceneTones.penCup, 0.6),
    /** Glazed cream (coffee mug): smoother than the cushion fabric. */
    creamCeramic: matte(palette.warmCream, 0.45),
    rosePlastic: matte(sceneTones.rosePlastic, 0.6),
    glass: clear(sceneTones.glass, 0.22),
    water: clear(sceneTones.water, 0.25),
    fairyBulb: glow(palette.amberGlow, palette.amberGlow, 1.8),
    screen: glow('#1E1828', palette.lavender, 0.4),
    bulb: glow(palette.amberGlow, palette.amberGlow, 2.5),
    moon: glow(palette.warmCream, palette.warmCream, 1.4),
    nightSky: glow(sceneTones.nightSky, sceneTones.nightSky, 0.35),
  };
}

/** One neutral matte material for the clay pass (silhouette/proportion check). */
export function createClayMaterial() {
  return matte(sceneTones.clay, 0.9);
}

export function disposeMaterials(materials: Iterable<MeshStandardMaterial>) {
  for (const material of materials) material.dispose();
}
