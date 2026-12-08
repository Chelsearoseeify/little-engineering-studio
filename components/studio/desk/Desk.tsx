'use client';

import { RoundedBox } from '@react-three/drei';
import { DESK_TOP, LAYOUT } from '@/lib/layout';
import type { PartProps } from '../shared/partProps';

/** Placeholder desk — shown while the real model loads. */
export function BlockoutDesk({ m }: PartProps) {
  const { position, width, depth } = LAYOUT.desk.frame;
  const legH = DESK_TOP - 0.05;
  const drawerW = 0.4;
  const drawerX = width / 2 - drawerW / 2 - 0.02;
  const front = depth / 2 - 0.03;

  return (
    <group position={position}>
      <RoundedBox args={[width, 0.05, depth]} radius={0.02} position={[0, DESK_TOP - 0.025, 0]} material={m.wood} castShadow receiveShadow />
      {/* Left side panel */}
      <RoundedBox
        args={[0.05, legH, depth - 0.06]}
        radius={0.02}
        position={[-width / 2 + 0.05, legH / 2, 0]}
        material={m.wood}
        castShadow
        receiveShadow
      />
      {/* Drawer unit */}
      <RoundedBox args={[drawerW, legH, depth - 0.06]} radius={0.03} position={[drawerX, legH / 2, 0]} material={m.wood} castShadow receiveShadow />
      {[0.48, 0.2].map((y) => (
        <group key={y} position={[drawerX, y, front]}>
          <RoundedBox args={[drawerW - 0.06, 0.22, 0.025]} radius={0.01} material={m.ceramic} castShadow />
          <mesh position={[0, 0, 0.022]} material={m.plastic}>
            <sphereGeometry args={[0.018, 16, 12]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
