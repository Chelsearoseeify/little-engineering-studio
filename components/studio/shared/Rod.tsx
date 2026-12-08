'use client';

import { useMemo } from 'react';
import { Quaternion, Vector3 } from 'three';
import type { Materials } from '@/lib/materials';
import type { Vec3 } from '@/lib/math';
import type { PartProps } from './partProps';

export function Joint({ at, m }: PartProps & { at: Vec3 }) {
  return (
    <mesh position={at} material={m.lampShade}>
      <sphereGeometry args={[0.02, 16, 12]} />
    </mesh>
  );
}

const UP = new Vector3(0, 1, 0);

/** Capsule spanning two points — handy for arms, stems, legs. */
export function Segment({ from, to, radius, material }: { from: Vec3; to: Vec3; radius: number; material: Materials[keyof Materials] }) {
  const { position, quaternion, length } = useMemo(() => {
    const a = new Vector3(...from);
    const b = new Vector3(...to);
    const dir = b.clone().sub(a);
    return {
      position: a.clone().add(b).multiplyScalar(0.5),
      quaternion: new Quaternion().setFromUnitVectors(UP, dir.clone().normalize()),
      length: dir.length(),
    };
  }, [from, to]);

  return (
    <mesh position={position} quaternion={quaternion} material={material} castShadow>
      <capsuleGeometry args={[radius, length, 4, 12]} />
    </mesh>
  );
}
