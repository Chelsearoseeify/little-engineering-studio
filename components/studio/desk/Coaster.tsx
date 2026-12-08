'use client';

import { LAYOUT } from '@/lib/layout';
import type { Materials } from '@/lib/materials';
import { CUP } from './Coffee';

/** Dark wood disc with a low lip (darker than the desk so it reads), under the mug (LAYOUT.desk.mug sits on its top). */
export function Coaster({ m }: { m: Materials }) {
  const { radius, thickness } = LAYOUT.desk.coaster;
  const [x, y, z] = LAYOUT.desk.mug.position;
  return (
    <group position={[x + CUP.offsetX, y - thickness, z]}>
      <mesh position={[0, thickness / 2, 0]} material={m.woodDark} castShadow receiveShadow>
        <cylinderGeometry args={[radius, radius, thickness, 40]} />
      </mesh>
      <mesh position={[0, thickness, 0]} rotation={[Math.PI / 2, 0, 0]} material={m.woodDark} castShadow>
        <torusGeometry args={[radius - 0.002, 0.002, 6, 40]} />
      </mesh>
    </group>
  );
}
