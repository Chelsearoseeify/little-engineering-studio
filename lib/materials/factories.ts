import { MeshPhysicalMaterial, MeshStandardMaterial } from 'three';

export const matte = (color: string, roughness = 0.85) =>
  new MeshStandardMaterial({ color, roughness, metalness: 0 });

/**
 * Cheap see-through glass: plain alpha blending (no transmission pass) with
 * a clearcoat so the lamp leaves a sharp highlight. depthWrite off so what's
 * inside (water) still draws.
 */
export const clear = (color: string, opacity: number) =>
  new MeshPhysicalMaterial({ color, roughness: 0.05, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.05, transparent: true, opacity, depthWrite: false });

export const glow = (color: string, emissive: string, emissiveIntensity: number) =>
  new MeshStandardMaterial({ color, emissive, emissiveIntensity, roughness: 0.6, metalness: 0 });
