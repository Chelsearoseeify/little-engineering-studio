'use client';

import { useMemo } from 'react';
import { Shape } from 'three';
import { DESK_MAT_THICKNESS, LAYOUT } from '@/lib/layout';
import type { Materials } from '@/lib/materials';

/** Thin felt pad with rounded corners (a rounded rectangle, extruded). */
export function DeskMat({ m }: { m: Materials }) {
  const { position, width, depth, cornerRadius: r } = LAYOUT.desk.mat;
  const shape = useMemo(() => {
    const w = width / 2;
    const d = depth / 2;
    const s = new Shape();
    s.moveTo(-w + r, -d);
    s.lineTo(w - r, -d);
    s.quadraticCurveTo(w, -d, w, -d + r);
    s.lineTo(w, d - r);
    s.quadraticCurveTo(w, d, w - r, d);
    s.lineTo(-w + r, d);
    s.quadraticCurveTo(-w, d, -w, d - r);
    s.lineTo(-w, -d + r);
    s.quadraticCurveTo(-w, -d, -w + r, -d);
    return s;
  }, [width, depth, r]);

  return (
    // Shape drawn in x/y, extruded along +z; turned flat so the extrusion points up.
    <mesh position={position} rotation={[-Math.PI / 2, 0, 0]} material={m.deskMat} receiveShadow>
      <extrudeGeometry args={[shape, { depth: DESK_MAT_THICKNESS, bevelEnabled: false, curveSegments: 8 }]} />
    </mesh>
  );
}
