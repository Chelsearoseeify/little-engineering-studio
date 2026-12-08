'use client';

import { useLayoutEffect, useMemo, useRef } from 'react';
import { CatmullRomCurve3, type InstancedMesh, Object3D, Vector3 } from 'three';
import { LAYOUT } from '@/lib/layout';
import type { Materials } from '@/lib/materials';
import type { Vec3 } from '@/lib/math';

/** Point at `t` (0..1) along the wire between two anchors: a parabola, close enough to a catenary for a light wire. */
function wirePoint(a: Vector3, b: Vector3, t: number): Vector3 {
  const p = a.clone().lerp(b, t);
  p.y -= LAYOUT.wall.stringLights.sagPerMeter * a.distanceTo(b) * 4 * t * (1 - t);
  return p;
}

function spans(): [Vector3, Vector3][] {
  const anchors = LAYOUT.wall.stringLights.anchors.map((a) => new Vector3(...a));
  return anchors.slice(1).map((b, i) => [anchors[i], b]);
}

/** Lowest point of each span — Lighting puts a soft glow there. */
export function stringLightSpanCenters(): Vec3[] {
  return spans().map(([a, b]) => wirePoint(a, b, 0.5).toArray());
}

const BULB_RADIUS = 0.017;

export function StringLights({ m }: { m: Materials }) {
  const { bulbSpacing } = LAYOUT.wall.stringLights;
  const wire = useMemo(
    () => new CatmullRomCurve3(spans().flatMap(([a, b], s) => Array.from({ length: 25 }, (_, i) => i).filter((i) => s === 0 || i > 0).map((i) => wirePoint(a, b, i / 24)))),
    [],
  );
  // Bulbs evenly spaced along each span, none on the anchors themselves.
  const bulbs = useMemo(
    () =>
      spans().flatMap(([a, b]) => {
        const count = Math.max(1, Math.round(a.distanceTo(b) / bulbSpacing) - 1);
        return Array.from({ length: count }, (_, i) => wirePoint(a, b, (i + 1) / (count + 1)));
      }),
    [bulbSpacing],
  );

  const ref = useRef<InstancedMesh>(null);
  useLayoutEffect(() => {
    const dummy = new Object3D();
    bulbs.forEach((p, i) => {
      // Bulbs hang just below the wire.
      dummy.position.set(p.x, p.y - BULB_RADIUS * 1.4, p.z);
      dummy.updateMatrix();
      ref.current!.setMatrixAt(i, dummy.matrix);
    });
    ref.current!.instanceMatrix.needsUpdate = true;
  }, [bulbs]);

  return (
    <group>
      <mesh material={m.device}>
        <tubeGeometry args={[wire, 160, 0.003, 6, false]} />
      </mesh>
      <instancedMesh ref={ref} args={[undefined, m.fairyBulb, bulbs.length]}>
        <sphereGeometry args={[BULB_RADIUS, 12, 8]} />
      </instancedMesh>
    </group>
  );
}
