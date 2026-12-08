'use client';

import { RoundedBox } from '@react-three/drei';
import { LAYOUT } from '@/lib/layout';
import type { PartProps } from '../shared/partProps';

export function Chair({ m }: PartProps) {
  const { position, rotationY } = LAYOUT.floor.chair;
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 0.03, 0]} material={m.device} castShadow receiveShadow>
        <cylinderGeometry args={[0.26, 0.28, 0.05, 32]} />
      </mesh>
      <mesh position={[0, 0.24, 0]} material={m.device} castShadow>
        <cylinderGeometry args={[0.03, 0.03, 0.38, 16]} />
      </mesh>
      <RoundedBox args={[0.54, 0.13, 0.5]} radius={0.06} smoothness={5} position={[0, 0.47, 0]} material={m.fabric} castShadow receiveShadow />
      <RoundedBox
        args={[0.52, 0.56, 0.13]}
        radius={0.065}
        smoothness={5}
        position={[0, 0.83, 0.24]}
        rotation={[-0.12, 0, 0]}
        material={m.fabric}
        castShadow
        receiveShadow
      />
    </group>
  );
}
