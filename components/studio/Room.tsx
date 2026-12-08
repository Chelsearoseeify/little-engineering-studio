'use client';

import { useMemo } from 'react';
import { RoundedBox } from '@react-three/drei';
import { Path, Shape } from 'three';
import { LAYOUT } from '@/lib/layout';
import type { Materials } from '@/lib/materials';
import { Curtains } from './Curtains';
import { Parquet } from './Parquet';

/**
 * Floor, walls and the arched window.
 *
 * The left wall is a real slab with an arch-shaped hole (Shape + ExtrudeGeometry),
 * so walls can cast shadows: the moon is blocked everywhere except through the
 * window, which projects the window pattern onto the floor.
 */

const WALL_BEVEL = 0.02;
const FRAME = { width: 0.07, depth: 0.1, bar: 0.035 };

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

/* -------------------------------------------------------------- carpet -- */

/** Rectangular carpet: a dark border slab with a lighter field inset on top. */
function Carpet({ m }: { m: Materials }) {
  const { centerX, centerZ, width, depth, border, rotationY } = LAYOUT.floor.carpet;
  return (
    <group position={[centerX, 0, centerZ]} rotation={[0, rotationY, 0]}>
      <RoundedBox args={[width, 0.012, depth]} radius={0.005} position={[0, 0.006, 0]} material={m.carpetBorder} receiveShadow />
      <mesh position={[0, 0.0125, 0]} rotation={[-Math.PI / 2, 0, 0]} material={m.carpet} receiveShadow>
        <planeGeometry args={[width - border * 2, depth - border * 2]} />
      </mesh>
    </group>
  );
}

/* ---------------------------------------------------------------- arch -- */

/**
 * Appends an arch outline to a Shape or Path: vertical sides from `bottom` to
 * `spring`, then a half circle on top. Clockwise for holes, counter-clockwise
 * for outer outlines (three.js expects holes wound opposite to their shape).
 */
function traceArch(path: Path, halfWidth: number, bottom: number, spring: number, clockwise: boolean, cx = 0) {
  if (clockwise) {
    path.moveTo(cx - halfWidth, bottom);
    path.lineTo(cx - halfWidth, spring);
    path.absarc(cx, spring, halfWidth, Math.PI, 0, true);
    path.lineTo(cx + halfWidth, bottom);
  } else {
    path.moveTo(cx - halfWidth, bottom);
    path.lineTo(cx + halfWidth, bottom);
    path.lineTo(cx + halfWidth, spring);
    path.absarc(cx, spring, halfWidth, 0, Math.PI, false);
  }
  path.closePath();
  return path;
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

/* -------------------------------------------------------------- window -- */

function ArchedWindow({ thickness, m }: { thickness: number; m: Materials }) {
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

/* ---------------------------------------------------------- night view -- */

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

function NightView({ m }: { m: Materials }) {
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
