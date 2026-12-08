'use client';

import { LAYOUT } from '@/lib/layout';
import type { Vec3 } from '@/lib/math';
import { Joint, Segment } from '../shared/Rod';
import type { PartProps } from '../shared/partProps';

export function Lamp({ m }: PartProps) {
  // Joints in lamp-local space: base → elbow → head.
  const base: Vec3 = [0, 0.03, 0];
  const elbow: Vec3 = [0.06, 0.34, 0.02];
  const head: Vec3 = [-0.18, 0.46, 0.08];

  return (
    <group position={LAYOUT.desk.lamp.position}>
      <mesh position={[0, 0.0125, 0]} material={m.lampShade} castShadow>
        <cylinderGeometry args={[0.08, 0.09, 0.025, 32]} />
      </mesh>
      <Segment from={base} to={elbow} radius={0.012} material={m.plastic} />
      <Segment from={elbow} to={head} radius={0.012} material={m.plastic} />
      <Joint at={elbow} m={m} />
      <group position={head} rotation={[0, 0, -0.6]}>
        <mesh position={[0, -0.03, 0]} material={m.lampShade} castShadow>
          <cylinderGeometry args={[0.035, 0.09, 0.12, 32, 1, true]} />
        </mesh>
        <mesh position={[0, 0.03, 0]} material={m.lampShade}>
          <sphereGeometry args={[0.036, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
        </mesh>
        <mesh position={[0, -0.05, 0]} material={m.bulb}>
          <sphereGeometry args={[0.03, 24, 16]} />
        </mesh>
      </group>
    </group>
  );
}
