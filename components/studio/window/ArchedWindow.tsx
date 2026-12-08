'use client';

import { useMemo } from 'react';
import { RoundedBox } from '@react-three/drei';
import { Path, Shape } from 'three';
import { LAYOUT } from '@/lib/layout';
import type { Materials } from '@/lib/materials';
import { traceArch } from './arch';

const FRAME = { width: 0.07, depth: 0.1, bar: 0.035 };

export function ArchedWindow({ thickness, m }: { thickness: number; m: Materials }) {
  const { width, sill, straight } = LAYOUT.window;
  const spring = sill + straight;
  const outerR = width / 2;
  const innerR = outerR - FRAME.width;
  const zMid = thickness / 2;

  const frameShape = useMemo(() => {
    const ring = traceArch(new Shape(), outerR, sill, spring, false) as Shape;
    ring.holes.push(traceArch(new Path(), innerR, sill + FRAME.width, spring, true));
    return ring;
  }, [outerR, innerR, sill, spring]);

  // Height of the inner arch at horizontal offset u (for trimming bars to the curve).
  const archTop = (u: number) => spring + Math.sqrt(innerR * innerR - u * u);
  const archHalfWidthAt = (y: number) => (y <= spring ? innerR : Math.sqrt(innerR * innerR - (y - spring) ** 2));

  const bottom = sill + FRAME.width;
  const verticals = [-innerR / 2, 0, innerR / 2];
  const horizontals = [bottom + straight / 2, spring, spring + innerR * 0.55];

  return (
    <group>
      <mesh position={[0, 0, zMid - FRAME.depth / 2]} material={m.wood} castShadow>
        <extrudeGeometry args={[frameShape, { depth: FRAME.depth, bevelEnabled: false, curveSegments: 48 }]} />
      </mesh>

      {verticals.map((u) => {
        const h = archTop(u) - bottom;
        return (
          <RoundedBox
            key={`v${u}`}
            args={[FRAME.bar, h, FRAME.depth * 0.6]}
            radius={0.012}
            position={[u, bottom + h / 2, zMid]}
            material={m.wood}
            castShadow
          />
        );
      })}

      {horizontals.map((y) => (
        <RoundedBox
          key={`h${y}`}
          args={[archHalfWidthAt(y) * 2, FRAME.bar, FRAME.depth * 0.6]}
          radius={0.012}
          position={[0, y, zMid]}
          material={m.wood}
          castShadow
        />
      ))}

      {/* Interior ledge, 16 cm deep — room side is local +z beyond the wall thickness */}
      <RoundedBox
        args={[width + 0.12, 0.05, 0.16]}
        radius={0.02}
        position={[0, sill - 0.025, thickness + 0.06]}
        material={m.wood}
        castShadow
        receiveShadow
      />
    </group>
  );
}
