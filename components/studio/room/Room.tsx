'use client';

import { useMemo } from 'react';
import { RoundedBox } from '@react-three/drei';
import { Path, Shape } from 'three';
import { LAYOUT } from '@/lib/layout';
import type { Materials } from '@/lib/materials';
import { Curtains } from '../window/Curtains';
import { Parquet } from '../floor/Parquet';
import { Carpet } from '../floor/Carpet';
import { ArchedWindow } from '../window/ArchedWindow';
import { NightView } from '../window/NightView';
import { traceArch } from '../window/arch';

/**
 * Floor, walls and the arched window.
 *
 * The left wall is a real slab with an arch-shaped hole (Shape + ExtrudeGeometry),
 * so walls can cast shadows: the moon is blocked everywhere except through the
 * window, which projects the window pattern onto the floor.
 */

const WALL_BEVEL = 0.02;

export function Room({ m, reducedMotion }: { m: Materials; reducedMotion: boolean }) {
  const { left, back, right, front, wallHeight, wallThickness: t } = LAYOUT.room;
  const floorWidth = right - left;
  const floorDepth = front - back;
  // Left wall runs from the back corner (including the overlap with the back wall) to the front.
  const leftWallLength = floorDepth + t;
  const leftWallCenterZ = (back - t + front) / 2;
  // Wall-local u axis maps to world -z, so the window's offset along the wall is mirrored.
  const windowU = leftWallCenterZ - LAYOUT.window.centerZ;

  return (
    <group>
      <RoundedBox
        args={[floorWidth, 0.2, floorDepth]}
        radius={0.04}
        position={[(left + right) / 2, -0.1, (back + front) / 2]}
        material={m.floor}
        receiveShadow
      />
      <Parquet m={m} />

      <RoundedBox
        args={[floorWidth + t, wallHeight, t]}
        radius={0.04}
        position={[(left - t + right) / 2, wallHeight / 2, back - t / 2]}
        material={m.wall}
        castShadow
        receiveShadow
      />

      {/*
        Left wall, built in its own 2D space: u runs along the wall, v is height,
        the slab is extruded through its thickness. Rotating by +90° on Y maps the
        extrusion onto world +x (into the room).
      */}
      <group position={[left - t, 0, leftWallCenterZ]} rotation={[0, Math.PI / 2, 0]}>
        <ArchedWall length={leftWallLength} height={wallHeight} thickness={t} windowU={windowU} m={m} />
        <group position={[windowU, 0, 0]}>
          <ArchedWindow thickness={t} m={m} />
        </group>
      </group>

      <NightView m={m} />

      <Curtains m={m} reducedMotion={reducedMotion} />

      <Carpet m={m} />
    </group>
  );
}

interface ArchedWallProps {
  length: number;
  height: number;
  thickness: number;
  /** Window center along the wall (wall-local u). */
  windowU: number;
  m: Materials;
}

function ArchedWall({ length, height, thickness, windowU, m }: ArchedWallProps) {
  const { width, sill, straight } = LAYOUT.window;

  const shape = useMemo(() => {
    // The bevel grows the outline outward and shrinks holes inward, so
    // compensate: outer bounds inset, hole cut slightly larger.
    const L = length / 2 - WALL_BEVEL;
    const outer = new Shape();
    outer.moveTo(-L, WALL_BEVEL);
    outer.lineTo(L, WALL_BEVEL);
    outer.lineTo(L, height - WALL_BEVEL);
    outer.lineTo(-L, height - WALL_BEVEL);
    outer.closePath();
    outer.holes.push(traceArch(new Path(), width / 2 + WALL_BEVEL, sill - WALL_BEVEL, sill + straight, true, windowU));
    return outer;
  }, [length, height, width, sill, straight, windowU]);

  return (
    <mesh position={[0, 0, WALL_BEVEL]} material={m.wall} castShadow receiveShadow>
      <extrudeGeometry
        args={[
          shape,
          {
            depth: thickness - 2 * WALL_BEVEL,
            bevelEnabled: true,
            bevelThickness: WALL_BEVEL,
            bevelSize: WALL_BEVEL,
            bevelSegments: 3,
            curveSegments: 48,
          },
        ]}
      />
    </mesh>
  );
}
