'use client';

import { useMemo } from 'react';
import { Shape, Vector2 } from 'three';
import { DESK_MAT_THICKNESS, LAYOUT } from '@/lib/layout';
import type { Materials } from '@/lib/materials';
import { CUP } from './Coffee';

/**
 * Small lived-in props, built from primitives: a pen cup, a felt desk pad,
 * a mouse, a cork coaster under the mug and a glass water bottle. (The notepad is a model:
 * ASSETS.notepad, placed in Blockout.tsx.)
 * Positions live in LAYOUT.
 */
export function DeskProps({ m }: { m: Materials }) {
  return (
    <group>
      <PenCup m={m} />
      <DeskMat m={m} />
      <Mouse m={m} />
      <Coaster m={m} />
      <WaterBottle m={m} />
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
    <group position={LAYOUT.desk.penCup.position}>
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

/* ------------------------------------------------------------ desk pad -- */

/** Thin felt pad with rounded corners (a rounded rectangle, extruded). */
function DeskMat({ m }: { m: Materials }) {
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

/* --------------------------------------------------------------- mouse -- */

/** Mouse half-sizes (m): a 6.2 × 2.9 × 10.8 cm dome. */
const MOUSE = { halfWidth: 0.031, height: 0.029, halfLength: 0.054 };

/** Wireless mouse: a flattened dome (white plastic) with a scroll wheel. */
function Mouse({ m }: { m: Materials }) {
  const { halfWidth, height, halfLength } = MOUSE;
  return (
    <group position={LAYOUT.desk.mouse.position} rotation={[0, LAYOUT.desk.mouse.rotationY, 0]}>
      {/* Upper half of a sphere, scaled into a dome; highest a bit toward the back like a real mouse */}
      <mesh scale={[halfWidth, height, halfLength]} position={[0, 0, 0.006]} material={m.whitePlastic} castShadow receiveShadow>
        <sphereGeometry args={[1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
      </mesh>
      {/* Scroll wheel, between the buttons near the front (front = toward the monitor, -z) */}
      <mesh position={[0, height * 0.86, -halfLength * 0.42]} rotation={[0, 0, Math.PI / 2]} material={m.device}>
        <cylinderGeometry args={[0.0055, 0.0055, 0.005, 16]} />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------- coaster -- */

/** Dark wood disc with a low lip (darker than the desk so it reads), under the mug (LAYOUT.desk.mug sits on its top). */
function Coaster({ m }: { m: Materials }) {
  const { radius, thickness } = LAYOUT.desk.coaster;
  const [x, y, z] = LAYOUT.desk.mug.position;
  return (
    <group position={[x + CUP.offsetX, y - thickness, z]}>
      <mesh position={[0, thickness / 2, 0]} material={m.woodDark} castShadow receiveShadow>
        <cylinderGeometry args={[radius, radius, thickness, 40]} />
      </mesh>
      <mesh position={[0, thickness, 0]} rotation={[Math.PI / 2, 0, 0]} material={m.woodDark} castShadow>
        <torusGeometry args={[radius - 0.002, 0.002, 6, 40]} />
      </mesh>
    </group>
  );
}

/* -------------------------------------------------------- water bottle -- */

/** Glass bottle profile (radius, height) in m, bottom to neck top: ≈ 19 cm tall, 6.6 cm across. */
const BOTTLE_PROFILE: [number, number][] = [
  [0, 0],
  [0.029, 0],
  [0.033, 0.005],
  [0.033, 0.13],
  [0.03, 0.15],
  [0.022, 0.165],
  [0.016, 0.172],
  [0.016, 0.19],
];
/** Water inside: a closed solid a hair inside the glass, filled to WATER_LEVEL. */
const WATER_LEVEL = 0.1;
const WATER_PROFILE: [number, number][] = [
  [0, 0.003],
  [0.028, 0.003],
  [0.0315, 0.007],
  [0.0315, WATER_LEVEL],
  [0, WATER_LEVEL],
];
const CAP = { radius: 0.019, height: 0.03, bottom: 0.168 };

const lathePoints = (profile: [number, number][]) => profile.map(([r, y]) => new Vector2(r, y));

/**
 * Glass water bottle with a cork cap. Glass and water are transparent and
 * cast no shadow (a solid shadow would read as an opaque bottle); the cap does.
 * Water draws first, then the glass over it.
 */
function WaterBottle({ m }: { m: Materials }) {
  const glass = useMemo(() => lathePoints(BOTTLE_PROFILE), []);
  const water = useMemo(() => lathePoints(WATER_PROFILE), []);
  return (
    <group position={LAYOUT.desk.bottle.position}>
      <mesh material={m.water} renderOrder={1}>
        <latheGeometry args={[water, 40]} />
      </mesh>
      <mesh material={m.glass} renderOrder={2}>
        <latheGeometry args={[glass, 40]} />
      </mesh>
      <mesh position={[0, CAP.bottom + CAP.height / 2, 0]} material={m.cork} castShadow>
        <cylinderGeometry args={[CAP.radius, CAP.radius, CAP.height, 32]} />
      </mesh>
    </group>
  );
}
