/** Derived scene tones — not part of the brand palette, tuned during lookdev. */
export const sceneTones = {
  wood: '#C99B7A',
  woodDark: '#8A6150',
  /** Hanging chair rattan: close to woodDark, so the chair recedes; the floor lamp beside it lights it strongly. */
  rattan: '#8E6852',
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
  /**
   * Hanging chair seat: oat / latte, a few steps darker and a touch rosier than
   * warmCream. The cream seat was the brightest thing in frame, pulling the eye
   * away from the monitor.
   */
  chairCushion: '#BFA192',
  /** Muted rose (notepad sticker; was the hanging-chair blanket). */
  blanket: '#B07A8C',
  /** Felt desk pad: dark plum, a calm base under the white keyboard and mouse. */
  deskMat: '#4E3B57',
  /** Desk plant pot: darker terracotta than the peach ceramic. */
  terracotta: '#8A5446',
  /** Pen cup: dusty plum, a step lighter than the desk pad so they read as a pair. */
  penCup: '#6E4F6E',
  /** Water bottle: near-white glass, water a faint cool tint. */
  glass: '#F4F1F6',
  water: '#CFE0EA',
  /**
   * Leaf greens around the brand sage, so each plant reads a little different:
   * deep (ZZ, sill plant), dark forest (tall plant), bright yellow-green (golden
   * pothos), cool blue-green (small shelf plant). The monstera keeps the sage.
   */
  leafDeep: '#5E7A5C',
  leafForest: '#465F40',
  leafBright: '#A2B077',
  leafCool: '#73928C',
  /** Reed diffuser: blush glass, deeper rose oil. */
  roseGlass: '#F0BFCB',
  diffuserOil: '#C9708A',
  /** Coffee in the mug. */
  coffee: '#3B2419',
  /** Rose pink: notepad tab (also fits the unused pink headphones). */
  rosePlastic: '#D99AAE',
  nightSky: '#2A2A5C',
  moonlight: '#A9B4F0',
  clay: '#D8CCD6',
  /** Computer case — near-white, a touch warm so it sits in the dusk light. */
  whitePlastic: '#F2EEEC',
} as const;
