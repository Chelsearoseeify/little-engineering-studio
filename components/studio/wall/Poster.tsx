'use client';

import { RoundedBox } from '@react-three/drei';
import { LAYOUT } from '@/lib/layout';
import type { Materials } from '@/lib/materials';

const POSTER_FRAME = 0.025;
const POSTER_DEPTH = 0.02;

/**
 * Framed art print: an abstract night landscape in the palette — moon, two
 * rounded hills, a band of sky. Layers stack a few mm apart to avoid z-fighting.
 */
export function Poster({ m }: { m: Materials }) {
  const { x, y, width, height } = LAYOUT.wall.poster;
  const w = width - POSTER_FRAME * 2;
  const h = height - POSTER_FRAME * 2;
  const front = POSTER_DEPTH / 2 + 0.001;
  const layer = (i: number) => front + i * 0.0008;

  return (
    <group position={[x, y, LAYOUT.room.back + POSTER_DEPTH / 2]}>
      <RoundedBox args={[width, height, POSTER_DEPTH]} radius={0.006} material={m.woodDark} castShadow receiveShadow />
      {/* Paper with a white margin */}
      <mesh position={[0, 0, layer(0)]} material={m.paper}>
        <planeGeometry args={[w, h]} />
      </mesh>
      {/* Artwork area: sky */}
      <mesh position={[0, 0.02, layer(1)]} material={m.carpetBorder}>
        <planeGeometry args={[w * 0.82, h * 0.78]} />
      </mesh>
      {/* Moon */}
      <mesh position={[w * 0.14, h * 0.2, layer(2)]} material={m.ceramic}>
        <circleGeometry args={[w * 0.17, 40]} />
      </mesh>
      {/* Hills: half-discs clipped by the artwork's bottom edge */}
      <mesh position={[-w * 0.16, -h * 0.37 + 0.02, layer(3)]} material={m.lampShade}>
        <circleGeometry args={[w * 0.3, 40, 0, Math.PI]} />
      </mesh>
      <mesh position={[w * 0.18, -h * 0.37 + 0.02, layer(4)]} material={m.leaf}>
        <circleGeometry args={[w * 0.24, 40, 0, Math.PI]} />
      </mesh>
      {/* Title strip under the art */}
      <mesh position={[0, -h * 0.445, layer(1)]} material={m.woodDark}>
        <planeGeometry args={[w * 0.3, 0.008]} />
      </mesh>
    </group>
  );
}
