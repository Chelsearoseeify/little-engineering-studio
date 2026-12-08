import type { MeshStandardMaterial } from 'three';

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
