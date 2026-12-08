'use client';

import { useMemo } from 'react';
import { Vector2 } from 'three';
import { LAYOUT } from '@/lib/layout';
import type { Materials } from '@/lib/materials';

/** Glass bottle profile (radius, height) in m, bottom to neck top: ≈ 19 cm tall, 6.6 cm across. */
const BOTTLE_PROFILE: [number, number][] = [
  [0, 0],
  [0.029, 0],
  [0.033, 0.005],
  [0.033, 0.13],
  [0.03, 0.15],
  [0.022, 0.165],
  [0.016, 0.172],
  [0.016, 0.19],
];
/** Water inside: a closed solid a hair inside the glass, filled to WATER_LEVEL. */
const WATER_LEVEL = 0.1;
const WATER_PROFILE: [number, number][] = [
  [0, 0.003],
  [0.028, 0.003],
  [0.0315, 0.007],
  [0.0315, WATER_LEVEL],
  [0, WATER_LEVEL],
];
const CAP = { radius: 0.019, height: 0.03, bottom: 0.168 };

const lathePoints = (profile: [number, number][]) => profile.map(([r, y]) => new Vector2(r, y));

/**
 * Glass water bottle with a cork cap. Glass and water are transparent and
 * cast no shadow (a solid shadow would read as an opaque bottle); the cap does.
 * Water draws first, then the glass over it.
 */
export function WaterBottle({ m }: { m: Materials }) {
  const glass = useMemo(() => lathePoints(BOTTLE_PROFILE), []);
  const water = useMemo(() => lathePoints(WATER_PROFILE), []);
  return (
    <group position={LAYOUT.desk.bottle.position}>
      <mesh material={m.water} renderOrder={1}>
        <latheGeometry args={[water, 40]} />
      </mesh>
      <mesh material={m.glass} renderOrder={2}>
        <latheGeometry args={[glass, 40]} />
      </mesh>
      <mesh position={[0, CAP.bottom + CAP.height / 2, 0]} material={m.cork} castShadow>
        <cylinderGeometry args={[CAP.radius, CAP.radius, CAP.height, 32]} />
      </mesh>
    </group>
  );
}
