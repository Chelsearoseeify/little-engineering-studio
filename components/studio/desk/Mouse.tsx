'use client';

import { LAYOUT } from '@/lib/layout';
import type { Materials } from '@/lib/materials';

/** Mouse half-sizes (m): a 6.2 × 2.9 × 10.8 cm dome. */
const MOUSE = { halfWidth: 0.031, height: 0.029, halfLength: 0.054 };

/** Wireless mouse: a flattened dome (white plastic) with a scroll wheel. */
export function Mouse({ m }: { m: Materials }) {
  const { halfWidth, height, halfLength } = MOUSE;
  return (
    <group position={LAYOUT.desk.mouse.position} rotation={[0, LAYOUT.desk.mouse.rotationY, 0]}>
      {/* Upper half of a sphere, scaled into a dome; highest a bit toward the back like a real mouse */}
      <mesh scale={[halfWidth, height, halfLength]} position={[0, 0, 0.006]} material={m.whitePlastic} castShadow receiveShadow>
        <sphereGeometry args={[1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
      </mesh>
      {/* Scroll wheel, between the buttons near the front (front = toward the monitor, -z) */}
      <mesh position={[0, height * 0.86, -halfLength * 0.42]} rotation={[0, 0, Math.PI / 2]} material={m.device}>
        <cylinderGeometry args={[0.0055, 0.0055, 0.005, 16]} />
      </mesh>
    </group>
  );
}
