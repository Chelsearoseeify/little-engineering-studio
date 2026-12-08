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

/**
 * Matte wood with a subtle procedural grain, computed from the mesh's local
 * position (meters) so it needs no UVs — imported models' UVs are unreliable.
 * Grain runs along local X (a desk's long axis): soft growth rings warped by
 * noise, plus fine pores. Side faces (normal ±X) run the grain along Z.
 * `strength` is the max darkening (0.15 = 15%), so the
 * material color stays the palette tone.
 */
export const woodGrain = (color: string, roughness = 0.8, strength = 0.15) => {
  const material = matte(color, roughness);
  material.onBeforeCompile = (shader) => {
    shader.uniforms.grainStrength = { value: strength };
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vGrainPos;\nvarying vec3 vGrainNormal;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvGrainPos = transformed;\nvGrainNormal = objectNormal;');
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec3 vGrainPos;
varying vec3 vGrainNormal;
uniform float grainStrength;
float grainHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float grainNoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(grainHash(i), grainHash(i + vec2(1.0, 0.0)), u.x),
             mix(grainHash(i + vec2(0.0, 1.0)), grainHash(i + vec2(1.0, 1.0)), u.x), u.y);
}`,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
{
  // (along, across) grain coordinates per face: top/bottom → (x, z),
  // front/back → (x, y), sides → (z, y).
  vec3 n = abs(normalize(vGrainNormal));
  vec2 g = n.y > 0.5 ? vGrainPos.xz : (n.x > n.z ? vGrainPos.zy : vGrainPos.xy);
  float across = g.y;
  float warp = grainNoise(g * vec2(1.2, 6.0)) * 2.0 + grainNoise(g * vec2(3.0, 14.0)) * 0.6;
  float rings = smoothstep(0.55, 1.0, sin((across * 55.0 + warp * 3.5) ) * 0.5 + 0.5);
  float pores = grainNoise(g * vec2(6.0, 380.0));
  float dark = rings * 0.65 + pores * 0.35;
  diffuseColor.rgb *= 1.0 - grainStrength * dark;
}`,
      );
  };
  material.customProgramCacheKey = () => `woodGrain-${strength}`;
  return material;
};

export const glow = (color: string, emissive: string, emissiveIntensity: number) =>
  new MeshStandardMaterial({ color, emissive, emissiveIntensity, roughness: 0.6, metalness: 0 });
