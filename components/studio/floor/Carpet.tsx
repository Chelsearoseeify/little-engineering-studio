'use client';

import { RoundedBox } from '@react-three/drei';
import { LAYOUT } from '@/lib/layout';
import type { Materials } from '@/lib/materials';

/** Rectangular carpet: a dark border slab with a lighter field inset on top. */
export function Carpet({ m }: { m: Materials }) {
  const { centerX, centerZ, width, depth, border, rotationY } = LAYOUT.floor.carpet;
  return (
    <group position={[centerX, 0, centerZ]} rotation={[0, rotationY, 0]}>
      <RoundedBox args={[width, 0.012, depth]} radius={0.005} position={[0, 0.006, 0]} material={m.carpetBorder} receiveShadow />
      <mesh position={[0, 0.0125, 0]} rotation={[-Math.PI / 2, 0, 0]} material={m.carpet} receiveShadow>
        <planeGeometry args={[width - border * 2, depth - border * 2]} />
      </mesh>
    </group>
  );
}
