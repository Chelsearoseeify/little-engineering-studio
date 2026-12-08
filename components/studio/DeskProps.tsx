'use client';

import { LAYOUT } from '@/lib/layout';
import type { Materials } from '@/lib/materials';

/**
 * Small lived-in props, built from primitives: a pen cup on the desk. (The notepad is a model:
 * ASSETS.notepad, placed in Blockout.tsx.)
 * Positions live in LAYOUT.
 */
export function DeskProps({ m }: { m: Materials }) {
  return (
    <group>
      <PenCup m={m} />
    </group>
  );
}

/* ------------------------------------------------------------- pen cup -- */

const PEN_CUP = { radius: 0.036, height: 0.1 };

/** Pens and pencils leaning in the cup: tilt direction (radians around y), tilt, length, role. */
const PENS: { dir: number; tilt: number; length: number; role: 'woodDark' | 'lampShade' | 'ceramic' | 'device' }[] = [
  { dir: 0.3, tilt: 0.18, length: 0.15, role: 'woodDark' },
  { dir: 2.4, tilt: 0.22, length: 0.14, role: 'lampShade' },
  { dir: 4.3, tilt: 0.14, length: 0.155, role: 'ceramic' },
  { dir: 5.5, tilt: 0.25, length: 0.13, role: 'device' },
];

function PenCup({ m }: { m: Materials }) {
  const { radius, height } = PEN_CUP;
  return (
    <group position={LAYOUT.penCup.position}>
      <mesh position={[0, height / 2, 0]} material={m.ceramic} castShadow receiveShadow>
        <cylinderGeometry args={[radius, radius * 0.92, height, 28, 1, true]} />
      </mesh>
      {/* Bottom + dark inside so the open top reads as a cup */}
      <mesh position={[0, height * 0.35, 0]} rotation={[-Math.PI / 2, 0, 0]} material={m.device}>
        <circleGeometry args={[radius * 0.98, 28]} />
      </mesh>
      <mesh position={[0, height, 0]} rotation={[Math.PI / 2, 0, 0]} material={m.ceramic}>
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
