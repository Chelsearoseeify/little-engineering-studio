'use client';

import { ASSETS } from '@/lib/assets';
import { LAYOUT } from '@/lib/layout';
import type { Vec3 } from '@/lib/math';
import { Asset } from '../Asset';
import type { PartProps } from '../shared/partProps';

/** Hook position relative to the fitted model's bottom-center pivot (from the source file). */
const HANGING_CHAIR_HOOK: Vec3 = [0, 2.25, -0.087];

export function HangingChair({ m }: PartProps) {
  const { position, rotationY } = LAYOUT.floor.hangingChair;
  const [hx, hy, hz] = HANGING_CHAIR_HOOK;
  // Rope from the hook up to the top of the walls (the camera never sees the ceiling).
  const ropeLength = LAYOUT.room.wallHeight - position[1] - hy;
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <Asset spec={ASSETS.hangingChair} position={[0, 0, 0]} materials={m} />
      <mesh position={[hx, hy + ropeLength / 2, hz]} material={m.wood} castShadow>
        <cylinderGeometry args={[0.012, 0.012, ropeLength, 8]} />
      </mesh>
    </group>
  );
}
