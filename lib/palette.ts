/**
 * Single source of truth for colors, shared by CSS (via globals.css custom
 * properties, kept in sync by hand for now) and the 3D scene.
 */
export const palette = {
  lavender: '#B99AE8',
  dustyMauve: '#8C648A',
  peach: '#E8A48B',
  warmCream: '#F3DFCF',
  deepPlum: '#39263F',
  sage: '#829477',
  amberGlow: '#FFBA75',
} as const;

/** Derived scene tones — not part of the brand palette, tuned during lookdev. */
export const sceneTones = {
  wood: '#C99B7A',
  woodDark: '#8A6150',
  wall: '#6B5480',
  floor: '#A47C6A',
  soil: '#4A3A35',
  device: '#3D3446',
  rug: '#C8B2EE',
  /** Big square carpet: warm, muted, darker border. */
  carpet: '#D6B5A4',
  carpetBorder: '#7A5568',
  cork: '#B68A66',
  paper: '#F6EEE6',
  /** Throw blanket on the hanging chair: muted rose against the cream cushion. */
  blanket: '#B07A8C',
  /** Rose pink: notepad tab (also fits the unused pink headphones). */
  rosePlastic: '#D99AAE',
  nightSky: '#4A4C8C',
  moonlight: '#A9B4F0',
  clay: '#D8CCD6',
  /** Computer case — near-white, a touch warm so it sits in the dusk light. */
  whitePlastic: '#F2EEEC',
} as const;
