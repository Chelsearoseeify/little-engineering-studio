import { DoubleSide, type MeshStandardMaterial } from 'three';
import { palette, sceneTones } from '../colors';
import { clear, glow, matte, woodGrain } from './factories';
import type { Materials } from './roles';

export type { MaterialRole, Materials } from './roles';

export function createMaterials(): Materials {
  const lampShade = matte(palette.lavender, 0.75);
  lampShade.side = DoubleSide;
  // Single-sheet cloth: both sides visible where it folds over the seat.
  const blanket = matte(sceneTones.blanket, 1);
  blanket.side = DoubleSide;

  return {
    wood: matte(sceneTones.wood, 0.8),
    /** Desk top and body: same tone as `wood`, with a subtle procedural grain. */
    deskWood: woodGrain(sceneTones.wood, 0.8, 0.22),
    woodDark: matte(sceneTones.woodDark, 0.8),
    /** Hanging chair frame: a step darker than `wood` so the chair recedes a little. */
    rattan: matte(sceneTones.rattan, 0.8),
    fabric: matte(palette.dustyMauve, 0.95),
    /** Light upholstery (floor cushion). */
    cushion: matte(palette.warmCream, 0.95),
    /** Hanging chair seat: darker than `cushion` so the chair doesn't outshine the desk. */
    chairCushion: matte(sceneTones.chairCushion, 0.95),
    wall: matte(sceneTones.wall, 0.95),
    floor: matte(sceneTones.floor, 0.85),
    ceramic: matte(palette.peach, 0.7),
    leaf: matte(palette.sage, 0.8),
    leafDeep: matte(sceneTones.leafDeep, 0.8),
    leafForest: matte(sceneTones.leafForest, 0.8),
    leafBright: matte(sceneTones.leafBright, 0.8),
    leafCool: matte(sceneTones.leafCool, 0.8),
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
    /** Reed diffuser on the shelf: rose glass, deeper rose oil. */
    roseGlass: clear(sceneTones.roseGlass, 0.3),
    diffuserOil: clear(sceneTones.diffuserOil, 0.55),
    fairyBulb: glow(palette.amberGlow, palette.amberGlow, 1.8),
    screen: glow('#1E1828', palette.lavender, 0.4),
    bulb: glow(palette.amberGlow, palette.amberGlow, 2.5),
    moon: glow(palette.warmCream, palette.warmCream, 1.4),
    nightSky: glow(sceneTones.nightSky, sceneTones.nightSky, 0.25),
  };
}

/** One neutral matte material for the clay pass (silhouette/proportion check). */
export function createClayMaterial() {
  return matte(sceneTones.clay, 0.9);
}

export function disposeMaterials(materials: Iterable<MeshStandardMaterial>) {
  for (const material of materials) material.dispose();
}
