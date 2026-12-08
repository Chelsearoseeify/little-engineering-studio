'use client';

import { useEffect, useMemo } from 'react';
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { useControls } from 'leva';
import { BufferAttribute, BufferGeometry, Color, DoubleSide, MeshStandardMaterial, Vector2, Vector4 } from 'three';
import { LAYOUT } from '@/lib/layout';
import type { Materials } from '@/lib/materials';
import { palette, sceneTones } from '@/lib/colors';
import { views } from '@/lib/camera';
import { MOON } from './NightView';

/*
 * Sheer curtains on the arched window. They calm the window behind the intro
 * text while still letting the frame, sky and moon show through.
 *
 * What sells "fabric" here, in order of impact:
 * 1. Opacity follows the viewing angle: clear where the cloth faces the
 *    camera, denser on the sides of each fold (more layers seen edge-on).
 * 2. Irregular pleats: varying width and depth, gathered at the rod,
 *    loosening and flaring toward the hem.
 * 3. A denser hem and top band, and rings on the rod.
 * 4. Moonlight through the cloth: a faint glow where it covers the glass,
 *    brightest in front of the moon.
 * 5. A sway when the pointer brushes the curtain, strongest near the pointer,
 *    fading in and settling over a few seconds. Frames render only while it moves
 *    (frameloop="demand"); off with prefers-reduced-motion.
 * The panels cast shadows (opaque in the shadow map), so the moon's direct
 * light only enters through the gap between them: a slit of light on the
 * floor. The diffuse light through the fabric is a soft window light in
 * Lighting.tsx. Shadows don't follow the sway (it's small and brief).
 */

const CLOTH = {
  color: palette.deepPlum,
  /** Opacity facing the camera / seen edge-on, and extra opacity on the hem and top band. */
  faceOpacity: 0.56,
  edgeOpacity: 0.9,
  bandOpacity: 0.3,
  glowColor: sceneTones.moonlight,
  glowStrength: 0.05,
};
const PLEATS_PER_METER = 6;
const PLEAT_DEPTH = 0.02;
/** Hem and top band heights (m). */
const HEM = 0.07;
const TOP_BAND = 0.05;
const ROD_RADIUS = 0.012;
const RING_SPACING = 0.12;
/** Sway: how long it takes to settle (s) and how hard a brush pushes. */
const SWAY = {
  /** Seconds for the sway to fade in after a brush (no sudden start). */
  fadeIn: 0.7,
  /** Seconds for a brush's energy to die out (how long it keeps waving). */
  settle: 2.6,
  /** Energy added when the pointer enters the curtain, and per pointer move over it. */
  push: 0.7,
  pushPerMove: 0.05,
  /** Seconds for the wave's center to glide to a new pointer spot (no jumps). */
  follow: 0.5,
  /** Wave size at the hem (m): billow into the room, sideways drift. */
  billow: 0.22,
  drift: 0.1,
};

interface PanelSpec {
  outer: number;
  inner: number;
  pull: number;
}

/** Where the moon appears on the curtain plane from the overview camera (parallax), for the glow. */
function moonOnCurtain(): { y: number; z: number } {
  const [cx, cy, cz] = views.overview.position;
  const t = (LAYOUT.window.curtains.x - MOON.x) / (cx - MOON.x);
  return { y: MOON.y + t * (cy - MOON.y), z: MOON.z + t * (cz - MOON.z) };
}

/** 0 outside the window glass, 1 well inside it (soft edge), boosted in front of the moon. */
function windowGlow(y: number, z: number, moon: { y: number; z: number }): number {
  const { centerZ, width, sill, straight } = LAYOUT.window;
  const r = width / 2 - 0.07;
  const dz = z - centerZ;
  const bottom = sill + 0.07;
  const spring = sill + straight;
  let inside = 0;
  if (Math.abs(dz) < r) {
    const top = spring + Math.sqrt(r * r - dz * dz);
    const edge = Math.min(r - Math.abs(dz), y - bottom, top - y);
    inside = Math.min(1, Math.max(0, edge / 0.18));
  }
  const moonBoost = Math.exp(-((y - moon.y) ** 2 + (z - moon.z) ** 2) / 0.35 ** 2);
  return inside * (0.2 + 0.8 * moonBoost);
}

/** Row heights from rod to hem, with extra rows at the band edges so they stay crisp. */
function rowHeights(rodY: number, hemY: number): number[] {
  const rows = new Set<number>();
  const n = 44;
  for (let i = 0; i <= n; i++) rows.add(rodY - (i / n) * (rodY - hemY));
  for (const y of [rodY - TOP_BAND, hemY + HEM]) {
    rows.add(y + 0.004);
    rows.add(y - 0.004);
  }
  return [...rows].sort((a, b) => b - a);
}

function panelGeometry({ outer, inner, pull }: PanelSpec, seed: number): BufferGeometry {
  const { x, rodY, hemY, tieY } = LAYOUT.window.curtains;
  const width = Math.abs(inner - outer);
  const dir = Math.sign(inner - outer);
  const pleats = Math.max(3, Math.round(width * PLEATS_PER_METER));
  const across = pleats * 10;
  const ys = rowHeights(rodY, hemY);
  const moon = moonOnCurtain();
  const count = (across + 1) * ys.length;

  const positions = new Float32Array(count * 3);
  const hang = new Float32Array(count);
  const band = new Float32Array(count);
  const glow = new Float32Array(count);
  const indices: number[] = [];

  ys.forEach((y, i) => {
    const t = (rodY - y) / (rodY - hemY); // 0 at the rod, 1 at the hem
    const tie = pull * Math.exp(-(((y - tieY) / 0.7) ** 2));
    const innerAtY = inner - dir * tie;
    const center = (outer + innerAtY) / 2;
    const flare = 1 + 0.05 * t;
    // Gathered at the rod, looser below; deeper where the tie-back bunches the cloth.
    const gather = (1.35 - 0.5 * t) * (1 + (tie / Math.max(width, 0.01)) * 2.5);
    const isBand = y > rodY - TOP_BAND || y < hemY + HEM ? 1 : 0;

    for (let j = 0; j <= across; j++) {
      const u = j / across;
      // Irregular pleats: phase wobbles (uneven widths), depth varies per pleat.
      const phase =
        Math.PI * 2 * (pleats * u + 0.18 * Math.sin(Math.PI * 2 * u * 2.3 + seed) + 0.09 * Math.sin(Math.PI * 2 * u * 5.7 + seed * 2));
      const depth = PLEAT_DEPTH * gather * (0.75 + 0.35 * Math.sin(Math.PI * 2 * u * 3.1 + seed * 1.7));
      const z = center + (outer + (innerAtY - outer) * u - center) * flare;
      const k = i * (across + 1) + j;
      positions[k * 3] = x + Math.sin(phase) * depth;
      positions[k * 3 + 1] = y;
      positions[k * 3 + 2] = z;
      hang[k] = t;
      band[k] = isBand;
      glow[k] = windowGlow(y, z, moon);
    }
  });
  for (let i = 0; i < ys.length - 1; i++) {
    for (let j = 0; j < across; j++) {
      const a = i * (across + 1) + j;
      const b = a + across + 1;
      indices.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(positions, 3));
  geometry.setAttribute('aHang', new BufferAttribute(hang, 1));
  geometry.setAttribute('aBand', new BufferAttribute(band, 1));
  geometry.setAttribute('aGlow', new BufferAttribute(glow, 1));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

interface ClothUniforms {
  uTime: { value: number };
  uSway: { value: number };
  uHit: { value: Vector2 };
  uFace: { value: number };
  uEdge: { value: number };
  uBand: { value: number };
  uGlowColor: { value: Color };
  uGlowStrength: { value: number };
  uKeepOut: { value: Vector4[] };
  uKeepOutSphere: { value: Vector4 };
}

/** The look values tweakable live in the ?debug panel (defaults in CLOTH). */
export interface ClothLook {
  color: string;
  faceOpacity: number;
  edgeOpacity: number;
  bandOpacity: number;
  glowStrength: number;
}

interface Cloth {
  material: MeshStandardMaterial;
  /** A brush at (z, y) on the curtain adds `amount` of sway energy. */
  push(z: number, y: number, amount: number): void;
  /** Advances the sway; returns true while it still needs frames. */
  step(delta: number): boolean;
  /** Applies new look values (from the ?debug panel). */
  setLook(look: ClothLook): void;
}

/** The cloth material plus its sway state (energy decays after each brush). */
function createCloth(): Cloth {
  const uniforms: ClothUniforms = {
    uTime: { value: 0 },
    uSway: { value: 0 },
    uHit: { value: new Vector2() },
    uFace: { value: CLOTH.faceOpacity },
    uEdge: { value: CLOTH.edgeOpacity },
    uBand: { value: CLOTH.bandOpacity },
    uGlowColor: { value: new Color(CLOTH.glowColor) },
    uGlowStrength: { value: CLOTH.glowStrength },
    uKeepOut: { value: keepOutZones() },
    uKeepOutSphere: { value: keepOutSphere() },
  };
  const material = createClothMaterial(uniforms);
  // `energy` is what brushes add (decays over SWAY.settle); `amp` is what's shown,
  // easing toward it over SWAY.fadeIn, so the sway never starts or stops abruptly.
  let energy = 0;
  let amp = 0;
  let hasHit = false;
  const hitTarget = new Vector2();
  return {
    material,
    setLook(look) {
      material.color.set(look.color);
      uniforms.uFace.value = look.faceOpacity;
      uniforms.uEdge.value = look.edgeOpacity;
      uniforms.uBand.value = look.bandOpacity;
      uniforms.uGlowStrength.value = look.glowStrength;
    },
    push(z, y, amount) {
      hitTarget.set(z, y);
      // First brush from rest: start the wave right there, nothing to glide from.
      if (!hasHit || amp < 0.01) uniforms.uHit.value.copy(hitTarget);
      hasHit = true;
      energy = Math.min(1, energy + amount);
    },
    step(delta) {
      if (energy < 0.002 && amp < 0.002) {
        const wasMoving = uniforms.uSway.value !== 0;
        energy = amp = 0;
        uniforms.uSway.value = 0;
        return wasMoving; // one last frame to settle at rest
      }
      const dt = Math.min(delta, 0.05);
      energy *= Math.exp(-dt / SWAY.settle);
      amp += (energy - amp) * (1 - Math.exp(-dt / SWAY.fadeIn));
      uniforms.uHit.value.lerp(hitTarget, 1 - Math.exp(-dt / SWAY.follow));
      uniforms.uTime.value += dt;
      uniforms.uSway.value = amp;
      return true;
    },
  };
}

/**
 * Fake collision: things the swaying cloth must not pass through, as
 * (centerX, centerZ, radius, height): the floor cushions. The hanging chair
 * is a sphere instead (keepOutSphere), since it hangs off the floor.
 */
function keepOutZones(): Vector4[] {
  const { radius, height } = LAYOUT.floor.cushionBounds;
  return LAYOUT.floor.cushions.map(({ position: [x, , z] }) => new Vector4(x, z, radius, height));
}
const KEEP_OUT_COUNT = LAYOUT.floor.cushions.length;

/** The hanging chair's basket as (centerX, centerY, centerZ, radius). */
function keepOutSphere(): Vector4 {
  const { center, radius } = LAYOUT.floor.hangingChair.keepOut;
  return new Vector4(...center, radius);
}

/** MeshStandardMaterial (so the room lights still shade it) plus the fabric tweaks above. */
function createClothMaterial(uniforms: ClothUniforms): MeshStandardMaterial {
  const material = new MeshStandardMaterial({
    color: CLOTH.color,
    roughness: 1,
    metalness: 0,
    transparent: true,
    depthWrite: false,
    side: DoubleSide,
  });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        attribute float aHang;
        attribute float aBand;
        attribute float aGlow;
        uniform float uTime;
        uniform float uSway;
        uniform vec2 uHit;
        uniform vec4 uKeepOut[${KEEP_OUT_COUNT}];
        uniform vec4 uKeepOutSphere;
        varying float vBand;
        varying float vGlow;`,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vBand = aBand;
        vGlow = aGlow;
        // Sway: grows toward the hem, strongest around where the pointer brushed.
        vec2 fromHit = position.zy - uHit;
        float near = 0.45 + 0.55 * exp(-dot(fromHit, fromHit) / 0.8);
        float w = uSway * pow(aHang, 1.2) * near;
        // Billow: a slow wave travelling across the panel, into the room only
        // (never through the wall or sill), plus a gentle sideways drift.
        float wave = sin(uTime * 1.6 - position.z * 2.6 + position.y * 0.9);
        float ripple = sin(uTime * 2.7 - position.z * 6.0 + position.y * 2.0) * 0.25;
        transformed.x += (0.5 + 0.5 * wave + ripple * 0.5) * ${SWAY.billow.toFixed(3)} * w;
        transformed.z += sin(uTime * 1.1 + position.y * 1.4) * ${SWAY.drift.toFixed(3)} * w;
        // Keep-out zones (floor cushions): near the floor, the cloth stops at the
        // cushion's back edge instead of passing through it. Soft at the zone edges.
        for (int i = 0; i < ${KEEP_OUT_COUNT}; i++) {
          vec4 k = uKeepOut[i];
          float dz = abs(transformed.z - k.y);
          float inZ = 1.0 - smoothstep(k.z - 0.08, k.z, dz);
          float inY = 1.0 - smoothstep(k.w, k.w + 0.1, transformed.y);
          float backX = k.x - sqrt(max(k.z * k.z - dz * dz, 0.0)) - 0.03;
          transformed.x = mix(transformed.x, min(transformed.x, backX), inZ * inY);
        }
        // Hanging chair (sphere): the cloth bends behind the basket, at rest and while swaying.
        {
          vec4 s = uKeepOutSphere;
          vec2 d = transformed.yz - s.yz;
          float inS = 1.0 - smoothstep(s.w - 0.1, s.w, length(d));
          float backX = s.x - sqrt(max(s.w * s.w - dot(d, d), 0.0)) - 0.03;
          transformed.x = mix(transformed.x, min(transformed.x, backX), inS);
        }`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float uFace;
        uniform float uEdge;
        uniform float uBand;
        uniform vec3 uGlowColor;
        uniform float uGlowStrength;
        varying float vBand;
        varying float vGlow;`,
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        totalEmissiveRadiance += uGlowColor * vGlow * uGlowStrength * (1.0 - vBand * 0.6);`,
      )
      .replace(
        '#include <opaque_fragment>',
        `float facing = abs(dot(normalize(normal), normalize(vViewPosition)));
        float edgeOn = pow(1.0 - facing, 2.0);
        diffuseColor.a = clamp(mix(uFace, uEdge, edgeOn) + vBand * uBand, 0.0, 1.0);
        #include <opaque_fragment>`,
      );
  };
  return material;
}

export function Curtains({ m, reducedMotion }: { m: Materials; reducedMotion: boolean }) {
  const { x, rodY, rodFrom, rodTo, panels } = LAYOUT.window.curtains;
  const invalidate = useThree((s) => s.invalidate);

  const cloth = useMemo(() => createCloth(), []);

  // Live tweaks with ?debug (Lookdev panel → Curtains). Defaults come from CLOTH.
  const look = useControls('Curtains', {
    color: CLOTH.color,
    faceOpacity: { value: CLOTH.faceOpacity, min: 0, max: 1, step: 0.01, label: 'opacity (facing)' },
    edgeOpacity: { value: CLOTH.edgeOpacity, min: 0, max: 1, step: 0.01, label: 'opacity (folds)' },
    bandOpacity: { value: CLOTH.bandOpacity, min: 0, max: 1, step: 0.01, label: 'hem / top band' },
    glowStrength: { value: CLOTH.glowStrength, min: 0, max: 2, step: 0.01, label: 'moon glow' },
  });
  useEffect(() => {
    cloth.setLook(look);
    invalidate();
  }, [cloth, look, invalidate]);
  const geometries = useMemo(() => panels.map((p, i) => panelGeometry(p, i * 3.7 + 1.3)), [panels]);
  useEffect(
    () => () => {
      cloth.material.dispose();
      geometries.forEach((g) => g.dispose());
    },
    [cloth, geometries],
  );

  // Frames are requested only while the cloth is moving.
  useFrame((_, delta) => {
    if (cloth.step(delta)) invalidate();
  });

  const pushAt = (amount: number) => (e: ThreeEvent<PointerEvent>) => {
    if (reducedMotion) return;
    cloth.push(e.point.z, e.point.y, amount);
    invalidate();
  };
  const enter = pushAt(SWAY.push);
  const brush = pushAt(SWAY.pushPerMove);

  // Rings along the top edge of each panel.
  const rings = useMemo(
    () =>
      panels.flatMap(({ outer, inner }) => {
        const n = Math.max(2, Math.round(Math.abs(inner - outer) / RING_SPACING));
        return Array.from({ length: n + 1 }, (_, i) => outer + ((inner - outer) * i) / n);
      }),
    [panels],
  );

  return (
    <group>
      <mesh position={[x, rodY + 0.04, (rodFrom + rodTo) / 2]} rotation={[Math.PI / 2, 0, 0]} material={m.woodDark} castShadow>
        <cylinderGeometry args={[ROD_RADIUS, ROD_RADIUS, rodTo - rodFrom, 12]} />
      </mesh>
      {[rodFrom, rodTo].map((z) => (
        <mesh key={z} position={[x, rodY + 0.04, z]} material={m.woodDark}>
          <sphereGeometry args={[ROD_RADIUS * 2.2, 12, 10]} />
        </mesh>
      ))}
      {rings.map((z, i) => (
        <mesh key={i} position={[x, rodY + 0.04, z]} material={m.woodDark}>
          <torusGeometry args={[ROD_RADIUS * 1.9, 0.0035, 6, 16]} />
        </mesh>
      ))}
      {geometries.map((g, i) => (
        <mesh key={i} geometry={g} material={cloth.material} renderOrder={1} castShadow onPointerEnter={enter} onPointerMove={brush} />
      ))}
    </group>
  );
}
