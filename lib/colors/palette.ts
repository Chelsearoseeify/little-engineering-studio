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
