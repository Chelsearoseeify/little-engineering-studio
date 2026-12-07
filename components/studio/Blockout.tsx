'use client';

import { useMemo, useState } from 'react';
import { RoundedBox, useCursor } from '@react-three/drei';
import { useThree, type ThreeEvent } from '@react-three/fiber';
import { Quaternion, Vector3 } from 'three';
import type { Materials } from '@/lib/materials';
import type { Vec3 } from '@/lib/views';

/**
 * Blockout: every object built from rounded primitives, in real-world meters.
 * Purpose is to lock camera, composition and lighting before real assets
 * arrive. Each group here is later replaced by an <Asset> with the same
 * position and footprint.
 */

const DESK_TOP = 0.75;

/** Shared layout so lights and camera presets can reference object positions. */
export const LAYOUT = {
  room: { width: 4.4, depth: 2.9, wallHeight: 2.8 },
  desk: { position: [0.15, 0, -1.8] as Vec3, width: 1.5, depth: 0.7 },
  monitor: { position: [0, DESK_TOP, -1.95] as Vec3 },
  lamp: { position: [0.8, DESK_TOP, -1.98] as Vec3 },
  /** World position of the lamp bulb — used by Lighting for the warm light. */
  lampBulb: [0.58, 1.14, -1.88] as Vec3,
  chair: { position: [0.05, 0, -1.05] as Vec3, rotationY: 0.35 },
  plant: { position: [-1.6, 0, -1.65] as Vec3 },
  window: { position: [1.55, 1.55, -2.19] as Vec3, width: 0.95, height: 1.2 },
} as const;

interface BlockoutProps {
  materials: Materials;
  onSelectMonitor: () => void;
}

export function Blockout({ materials, onSelectMonitor }: BlockoutProps) {
  return (
    <group>
      <Room m={materials} />
      <Desk m={materials} />
      <Monitor m={materials} onSelect={onSelectMonitor} />
      <Lamp m={materials} />
      <Chair m={materials} />
      <Plant m={materials} />
    </group>
  );
}

type PartProps = { m: Materials };

/* ---------------------------------------------------------------- room -- */

function Room({ m }: PartProps) {
  // Back and left walls sit at x/z = -width/2; the floor only extends as far
  // forward as the furniture needs, so the camera isn't framing empty floor.
  const { width, depth, wallHeight } = LAYOUT.room;
  const half = width / 2;
  const floorCenterZ = -half + depth / 2;
  const wall = 0.15;
  const win = LAYOUT.window;

  return (
    <group>
      {/* Floor slab — diorama style, the room floats on the background */}
      <RoundedBox args={[width, 0.2, depth]} radius={0.04} position={[0, -0.1, floorCenterZ]} material={m.floor} receiveShadow />
      {/* Walls receive shadows but don't cast them, so moonlight "enters" without a window cut-out */}
      <RoundedBox
        args={[width, wallHeight, wall]}
        radius={0.04}
        position={[0, wallHeight / 2, -half - wall / 2]}
        material={m.wall}
        receiveShadow
      />
      <RoundedBox
        args={[wall, wallHeight, depth + wall]}
        radius={0.04}
        position={[-half - wall / 2, wallHeight / 2, floorCenterZ - wall / 2]}
        material={m.wall}
        receiveShadow
      />

      {/* Rug under the chair */}
      <mesh position={[0.05, 0.008, -1.15]} scale={[1, 1, 0.7]} material={m.rug} receiveShadow>
        <cylinderGeometry args={[1.05, 1.05, 0.016, 48]} />
      </mesh>

      {/* Window: night sky plane + cream frame */}
      <group position={win.position}>
        <mesh position={[0, 0, 0.005]} material={m.nightSky}>
          <planeGeometry args={[win.width, win.height]} />
        </mesh>
        <mesh position={[0.22, 0.32, 0.01]} material={m.bulb}>
          <circleGeometry args={[0.07, 32]} />
        </mesh>
        <WindowFrame m={m} width={win.width} height={win.height} />
      </group>
    </group>
  );
}

function WindowFrame({ m, width, height }: PartProps & { width: number; height: number }) {
  const bar = 0.06;
  const depth = 0.07;
  return (
    <group position={[0, 0, depth / 2]}>
      <RoundedBox args={[width + bar, bar, depth]} radius={0.015} position={[0, height / 2, 0]} material={m.plastic} />
      <RoundedBox args={[width + bar, bar, depth]} radius={0.015} position={[0, -height / 2, 0]} material={m.plastic} />
      <RoundedBox args={[bar, height, depth]} radius={0.015} position={[-width / 2, 0, 0]} material={m.plastic} />
      <RoundedBox args={[bar, height, depth]} radius={0.015} position={[width / 2, 0, 0]} material={m.plastic} />
      <RoundedBox args={[bar * 0.6, height, depth * 0.8]} radius={0.01} position={[0, 0, 0]} material={m.plastic} />
      <RoundedBox args={[width, bar * 0.6, depth * 0.8]} radius={0.01} position={[0, 0.1, 0]} material={m.plastic} />
      {/* Sill */}
      <RoundedBox
        args={[width + 0.2, 0.05, 0.18]}
        radius={0.02}
        position={[0, -height / 2 - 0.04, 0.06]}
        material={m.plastic}
        castShadow
      />
    </group>
  );
}

/* ---------------------------------------------------------------- desk -- */

function Desk({ m }: PartProps) {
  const { position, width, depth } = LAYOUT.desk;
  const legH = DESK_TOP - 0.05;
  const drawerW = 0.4;
  const drawerX = width / 2 - drawerW / 2 - 0.02;
  const front = depth / 2 - 0.03;

  return (
    <group position={position}>
      <RoundedBox args={[width, 0.05, depth]} radius={0.02} position={[0, DESK_TOP - 0.025, 0]} material={m.wood} castShadow receiveShadow />
      {/* Left side panel */}
      <RoundedBox
        args={[0.05, legH, depth - 0.06]}
        radius={0.02}
        position={[-width / 2 + 0.05, legH / 2, 0]}
        material={m.wood}
        castShadow
        receiveShadow
      />
      {/* Drawer unit */}
      <RoundedBox args={[drawerW, legH, depth - 0.06]} radius={0.03} position={[drawerX, legH / 2, 0]} material={m.wood} castShadow receiveShadow />
      {[0.48, 0.2].map((y) => (
        <group key={y} position={[drawerX, y, front]}>
          <RoundedBox args={[drawerW - 0.06, 0.22, 0.025]} radius={0.01} material={m.ceramic} castShadow />
          <mesh position={[0, 0, 0.022]} material={m.plastic}>
            <sphereGeometry args={[0.018, 16, 12]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------- monitor -- */

const CLICK_DRAG_TOLERANCE_PX = 4;

function Monitor({ m, onSelect }: PartProps & { onSelect: () => void }) {
  const [hovered, setHovered] = useState(false);
  const invalidate = useThree((s) => s.invalidate);
  useCursor(hovered);

  const setHover = (value: boolean) => (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    setHovered(value);
    // Shared material, single screen: tweak imperatively, then request a frame (frameloop="demand").
    m.screen.emissiveIntensity = value ? 0.9 : 0.4;
    invalidate();
  };

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (e.delta > CLICK_DRAG_TOLERANCE_PX) return; // a drag, not a click
    onSelect();
  };

  return (
    <group position={LAYOUT.monitor.position}>
      <group onClick={handleClick} onPointerOver={setHover(true)} onPointerOut={setHover(false)}>
        <RoundedBox args={[0.22, 0.015, 0.15]} radius={0.006} position={[0, 0.0075, -0.02]} material={m.device} castShadow />
        <RoundedBox args={[0.05, 0.22, 0.03]} radius={0.012} position={[0, 0.12, -0.04]} material={m.device} castShadow />
        <RoundedBox args={[0.64, 0.4, 0.035]} radius={0.015} position={[0, 0.34, 0]} material={m.device} castShadow />
        <mesh position={[0, 0.345, 0.0185]} material={m.screen}>
          <planeGeometry args={[0.6, 0.355]} />
        </mesh>
      </group>
      {/* Keyboard + mug: small props that sell the scale */}
      <RoundedBox args={[0.38, 0.02, 0.13]} radius={0.008} position={[0, 0.01, 0.3]} material={m.plastic} castShadow />
      <group position={[0.42, 0, 0.32]}>
        <mesh position={[0, 0.045, 0]} material={m.ceramic} castShadow>
          <cylinderGeometry args={[0.038, 0.034, 0.09, 24]} />
        </mesh>
        <mesh position={[0.042, 0.047, 0]} material={m.ceramic}>
          <torusGeometry args={[0.022, 0.007, 8, 16]} />
        </mesh>
      </group>
    </group>
  );
}

/* ---------------------------------------------------------------- lamp -- */

function Lamp({ m }: PartProps) {
  // Joints in lamp-local space: base → elbow → head.
  const base: Vec3 = [0, 0.03, 0];
  const elbow: Vec3 = [0.06, 0.34, 0.02];
  const head: Vec3 = [-0.18, 0.46, 0.08];

  return (
    <group position={LAYOUT.lamp.position}>
      <mesh position={[0, 0.0125, 0]} material={m.lampShade} castShadow>
        <cylinderGeometry args={[0.08, 0.09, 0.025, 32]} />
      </mesh>
      <Segment from={base} to={elbow} radius={0.012} material={m.plastic} />
      <Segment from={elbow} to={head} radius={0.012} material={m.plastic} />
      <Joint at={elbow} m={m} />
      <group position={head} rotation={[0, 0, -0.6]}>
        <mesh position={[0, -0.03, 0]} material={m.lampShade} castShadow>
          <cylinderGeometry args={[0.035, 0.09, 0.12, 32, 1, true]} />
        </mesh>
        <mesh position={[0, 0.03, 0]} material={m.lampShade}>
          <sphereGeometry args={[0.036, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
        </mesh>
        <mesh position={[0, -0.05, 0]} material={m.bulb}>
          <sphereGeometry args={[0.03, 24, 16]} />
        </mesh>
      </group>
    </group>
  );
}

function Joint({ at, m }: PartProps & { at: Vec3 }) {
  return (
    <mesh position={at} material={m.lampShade}>
      <sphereGeometry args={[0.02, 16, 12]} />
    </mesh>
  );
}

const UP = new Vector3(0, 1, 0);

/** Capsule spanning two points — handy for arms, stems, legs. */
function Segment({ from, to, radius, material }: { from: Vec3; to: Vec3; radius: number; material: Materials[keyof Materials] }) {
  const { position, quaternion, length } = useMemo(() => {
    const a = new Vector3(...from);
    const b = new Vector3(...to);
    const dir = b.clone().sub(a);
    return {
      position: a.clone().add(b).multiplyScalar(0.5),
      quaternion: new Quaternion().setFromUnitVectors(UP, dir.clone().normalize()),
      length: dir.length(),
    };
  }, [from, to]);

  return (
    <mesh position={position} quaternion={quaternion} material={material} castShadow>
      <capsuleGeometry args={[radius, length, 4, 12]} />
    </mesh>
  );
}

/* --------------------------------------------------------------- chair -- */

function Chair({ m }: PartProps) {
  const { position, rotationY } = LAYOUT.chair;
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 0.03, 0]} material={m.device} castShadow receiveShadow>
        <cylinderGeometry args={[0.26, 0.28, 0.05, 32]} />
      </mesh>
      <mesh position={[0, 0.24, 0]} material={m.device} castShadow>
        <cylinderGeometry args={[0.03, 0.03, 0.38, 16]} />
      </mesh>
      <RoundedBox args={[0.54, 0.13, 0.5]} radius={0.06} smoothness={5} position={[0, 0.47, 0]} material={m.fabric} castShadow receiveShadow />
      <RoundedBox
        args={[0.52, 0.56, 0.13]}
        radius={0.065}
        smoothness={5}
        position={[0, 0.83, 0.24]}
        rotation={[-0.12, 0, 0]}
        material={m.fabric}
        castShadow
        receiveShadow
      />
    </group>
  );
}

/* --------------------------------------------------------------- plant -- */

interface Leaf {
  yaw: number;
  tilt: number;
  length: number;
}

/** Deterministic leaf layout: two rings, golden-angle spacing, no Math.random. */
function makeLeaves(): Leaf[] {
  const leaves: Leaf[] = [];
  const golden = 2.39996;
  for (let i = 0; i < 12; i++) {
    const outer = i < 7;
    leaves.push({
      yaw: i * golden,
      tilt: outer ? 0.85 + (i % 3) * 0.1 : 0.25 + (i % 2) * 0.15,
      length: outer ? 0.26 + (i % 2) * 0.04 : 0.34,
    });
  }
  return leaves;
}

const LEAVES = makeLeaves();

function Plant({ m }: PartProps) {
  return (
    <group position={LAYOUT.plant.position}>
      <mesh position={[0, 0.18, 0]} material={m.ceramic} castShadow receiveShadow>
        <cylinderGeometry args={[0.2, 0.15, 0.36, 32]} />
      </mesh>
      <mesh position={[0, 0.36, 0]} rotation={[Math.PI / 2, 0, 0]} material={m.ceramic} castShadow>
        <torusGeometry args={[0.195, 0.02, 12, 32]} />
      </mesh>
      <mesh position={[0, 0.35, 0]} material={m.soil}>
        <cylinderGeometry args={[0.185, 0.185, 0.02, 32]} />
      </mesh>
      {LEAVES.map((leaf, i) => (
        <LeafMesh key={i} leaf={leaf} m={m} />
      ))}
    </group>
  );
}

function LeafMesh({ leaf, m }: PartProps & { leaf: Leaf }) {
  return (
    <group position={[0, 0.34, 0]} rotation={[0, leaf.yaw, 0]}>
      <group rotation={[leaf.tilt, 0, 0]}>
        <mesh position={[0, leaf.length, 0]} scale={[0.085, leaf.length, 0.028]} material={m.leaf} castShadow>
          <sphereGeometry args={[1, 20, 14]} />
        </mesh>
      </group>
    </group>
  );
}
