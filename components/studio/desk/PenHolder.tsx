'use client';

import { Suspense } from 'react';
import { ASSETS } from '@/lib/assets';
import { LAYOUT } from '@/lib/layout';
import type { Materials } from '@/lib/materials';
import { Asset } from '../Asset';

const PEN_CUP = { radius: 0.036, height: 0.1 };

/** Pens and pencils leaning in the cup: tilt direction (radians around y), tilt, length, role. */
const PENS: { dir: number; tilt: number; length: number; role: 'woodDark' | 'lampShade' | 'ceramic' | 'device' }[] = [
  { dir: 0.3, tilt: 0.18, length: 0.15, role: 'woodDark' },
  { dir: 2.4, tilt: 0.22, length: 0.14, role: 'lampShade' },
  { dir: 4.3, tilt: 0.14, length: 0.155, role: 'ceramic' },
  { dir: 5.5, tilt: 0.25, length: 0.13, role: 'device' },
];

/** Pen holder with markers (ASSETS.penHolder) in the desk's back-left corner; the primitive cup shows while it loads. */
export function PenHolder({ m }: { m: Materials }) {
  return (
    <Suspense fallback={<BlockoutPenCup m={m} />}>
      <Asset spec={ASSETS.penHolder} {...LAYOUT.desk.penHolder} materials={m} />
    </Suspense>
  );
}

/** Placeholder: a plum cup with a few pens leaning in it. */
function BlockoutPenCup({ m }: { m: Materials }) {
  const { radius, height } = PEN_CUP;
  return (
    <group position={LAYOUT.desk.penHolder.position}>
      <mesh position={[0, height / 2, 0]} material={m.penCup} castShadow receiveShadow>
        <cylinderGeometry args={[radius, radius * 0.92, height, 28, 1, true]} />
      </mesh>
      {/* Bottom + dark inside so the open top reads as a cup */}
      <mesh position={[0, height * 0.35, 0]} rotation={[-Math.PI / 2, 0, 0]} material={m.device}>
        <circleGeometry args={[radius * 0.98, 28]} />
      </mesh>
      <mesh position={[0, height, 0]} rotation={[Math.PI / 2, 0, 0]} material={m.penCup}>
        <torusGeometry args={[radius, 0.003, 6, 28]} />
      </mesh>
      {PENS.map((pen, i) => (
        <group key={i} position={[0, height * 0.35, 0]} rotation={[0, pen.dir, 0]}>
          <mesh rotation={[pen.tilt, 0, 0]} position={[0, (pen.length / 2) * Math.cos(pen.tilt), (pen.length / 2) * Math.sin(pen.tilt)]} material={m[pen.role]} castShadow>
            <cylinderGeometry args={[0.0045, 0.0045, pen.length, 8]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
