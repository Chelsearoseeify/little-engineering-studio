'use client';

import { useEffect, useMemo } from 'react';
import { BufferAttribute, BufferGeometry, CatmullRomCurve3, Vector3 } from 'three';
import { LAYOUT } from '@/lib/layout';
import type { Materials } from '@/lib/materials';
import type { Vec3 } from '@/lib/views';

/**
 * Small lived-in props, built from primitives: a pen cup on the desk and a
 * blanket draped over the hanging chair seat. (The notepad is a model:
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

/* -------------------------------------------------------------- blanket -- */

/**
 * Seat-cushion profile of the hanging chair, in the chair's fitted model frame
 * ([z, y]; front = +z), measured from the model: the seat rises from back to
 * front, the front lip sits at z ≈ 0.44, y ≈ 0.37, then the blanket falls.
 * Points are 1.5 cm above the surface so it rests on, not in, the cushion.
 */
const BLANKET_PROFILE: [number, number][] = [
  [0.02, 0.32],
  [0.2, 0.385],
  [0.38, 0.4],
  [0.46, 0.37],
  [0.495, 0.28],
  [0.5, 0.15],
  [0.49, 0.02],
];
/** Index along the profile where the cloth leaves the seat and starts hanging (for folds). */
const HANG_START = 0.45;
const BLANKET_WIDTH = 0.5;

function blanketGeometry(): BufferGeometry {
  const curve = new CatmullRomCurve3(BLANKET_PROFILE.map(([z, y]) => new Vector3(0, y, z)));
  const along = 48;
  const across = 32;
  const positions = new Float32Array((along + 1) * (across + 1) * 3);
  const indices: number[] = [];

  for (let i = 0; i <= along; i++) {
    const t = i / along;
    const p = curve.getPoint(t);
    // Folds grow as the cloth hangs; a few soft ripples on the seat.
    const hang = Math.min(1, Math.max(0, (t - HANG_START) / (1 - HANG_START)));
    for (let j = 0; j <= across; j++) {
      const u = j / across - 0.5;
      const x = u * BLANKET_WIDTH * (1 + hang * 0.08); // hem spreads a little
      const fold = Math.sin(u * Math.PI * 6 + 0.7) * (0.004 + hang * 0.018);
      const k = (i * (across + 1) + j) * 3;
      positions[k] = x;
      positions[k + 1] = p.y + (1 - hang) * fold * 0.4;
      positions[k + 2] = p.z + hang * fold;
    }
  }
  for (let i = 0; i < along; i++) {
    for (let j = 0; j < across; j++) {
      const a = i * (across + 1) + j;
      const b = a + across + 1;
      indices.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

/**
 * Throw blanket over the hanging chair's seat. Rendered inside the hanging
 * chair group, so it follows the chair's position and rotation.
 */
export function Blanket({ m }: { m: Materials }) {
  const geometry = useMemo(() => blanketGeometry(), []);
  useEffect(() => () => geometry.dispose(), [geometry]);
  const { offsetX, rotationY } = LAYOUT.blanket;
  return (
    <mesh geometry={geometry} position={[offsetX, 0, 0] as Vec3} rotation={[0, rotationY, 0]} material={m.blanket} castShadow receiveShadow />
  );
}
