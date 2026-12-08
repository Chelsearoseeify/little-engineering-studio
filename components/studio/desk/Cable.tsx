'use client';

import { useEffect, useMemo } from 'react';
import { CatmullRomCurve3, TubeGeometry, Vector3 } from 'three';
import { LAYOUT } from '@/lib/layout';
import type { Vec3 } from '@/lib/math';
import { Segment } from '../shared/Rod';
import type { PartProps } from '../shared/partProps';

/** Plug at the laptop end: how far it sticks out of the port, and how much thicker than the cable. */
const PLUG = { length: 0.018, radiusScale: 1.7 };

/** White cable from the laptop to the back of the monitor (path in LAYOUT.desk.cable). */
export function Cable({ m }: PartProps) {
  const { points, radius } = LAYOUT.desk.cable;

  const geometry = useMemo(() => {
    // Centripetal: no overshoot or loops where points bunch up (the plug, the rise).
    const curve = new CatmullRomCurve3(
      points.map((p) => new Vector3(...p)),
      false,
      'centripetal',
    );
    return new TubeGeometry(curve, 96, radius, 8, false);
  }, [points, radius]);
  useEffect(() => () => geometry.dispose(), [geometry]);

  const plugEnd = useMemo((): Vec3 => {
    const [a, b] = [new Vector3(...points[0]), new Vector3(...points[1])];
    return a.add(b.sub(a).setLength(PLUG.length)).toArray();
  }, [points]);

  return (
    <group>
      <mesh geometry={geometry} material={m.whitePlastic} castShadow receiveShadow />
      <Segment from={points[0]} to={plugEnd} radius={radius * PLUG.radiusScale} material={m.whitePlastic} />
    </group>
  );
}
