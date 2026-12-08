'use client';

import { LAYOUT } from '@/lib/layout';
import type { PartProps } from '../shared/partProps';

/** Placeholder mug — shown while the real model loads. */
export function BlockoutMug({ m }: PartProps) {
  return (
    <group position={LAYOUT.desk.mug.position}>
      <mesh position={[0, 0.045, 0]} material={m.ceramic} castShadow>
        <cylinderGeometry args={[0.038, 0.034, 0.09, 24]} />
      </mesh>
      <mesh position={[0.042, 0.047, 0]} material={m.ceramic}>
        <torusGeometry args={[0.022, 0.007, 8, 16]} />
      </mesh>
    </group>
  );
}
