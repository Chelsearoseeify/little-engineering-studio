'use client';

import { useMemo } from 'react';
import { LAYOUT } from '@/lib/layout';
import type { Materials } from '@/lib/materials';

const STAR_COUNT = 40;
/** Backdrop bounds (world): just outside the left wall, a margin around the window. */
const SKY = {
  x: LAYOUT.room.left - 0.4,
  zMin: LAYOUT.window.centerZ - LAYOUT.window.width / 2 - 1.2,
  zMax: LAYOUT.window.centerZ + LAYOUT.window.width / 2 + 1.2,
  yMin: 0,
  yMax: 3.4,
};

/** Deterministic pseudo-random in [0, 1) — same sky on every load. */
const hash = (n: number) => {
  const x = Math.sin(n * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};

/**
 * What you see through the window: a night-sky backdrop just outside the left
 * wall, a moon and a few stars. Later: layered parallax city images.
 */
/**
 * Moon in the upper-left part of the arch, as seen from the overview camera.
 * A sphere, not a flat disk, so it stays round from every camera angle.
 * Its center sits one radius (plus a margin) in front of the sky backdrop, so
 * the backdrop never clips it; it stays inside the window opening.
 */
const MOON_RADIUS = 0.13;
export const MOON = {
  x: SKY.x + MOON_RADIUS + 0.01,
  y: LAYOUT.window.sill + LAYOUT.window.straight + LAYOUT.window.width * 0.24,
  z: LAYOUT.window.centerZ - LAYOUT.window.width * 0.24,
};

export function NightView({ m }: { m: Materials }) {
  const { x, zMin, zMax, yMin, yMax } = SKY;

  const stars = useMemo(() => {
    const positions = new Float32Array(STAR_COUNT * 3);
    for (let i = 0; i < STAR_COUNT; i++) {
      positions[i * 3] = x + 0.02;
      positions[i * 3 + 1] = 1.1 + hash(i + 1) * (yMax - 1.15);
      positions[i * 3 + 2] = zMin + 0.1 + hash(i + 101) * (zMax - zMin - 0.2);
    }
    return positions;
  }, [x, yMax, zMin, zMax]);

  return (
    <group>
      {/* Faces +x (into the room). Does not cast shadows, so the moonlight passes it. */}
      <mesh position={[x, (yMin + yMax) / 2, (zMin + zMax) / 2]} rotation={[0, Math.PI / 2, 0]} material={m.nightSky}>
        <planeGeometry args={[zMax - zMin, yMax - yMin]} />
      </mesh>
      {/* Moon placed relative to the window, so it follows when the window moves or resizes */}
      <mesh position={[MOON.x, MOON.y, MOON.z]} material={m.moon}>
        <sphereGeometry args={[MOON_RADIUS, 32, 24]} />
      </mesh>
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[stars, 3]} />
        </bufferGeometry>
        <pointsMaterial size={0.02} color="#F3DFCF" sizeAttenuation />
      </points>
    </group>
  );
}
