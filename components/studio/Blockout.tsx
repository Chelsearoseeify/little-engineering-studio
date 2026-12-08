'use client';

import { Suspense, useMemo, useRef, useState } from 'react';
import { RoundedBox, useCursor } from '@react-three/drei';
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { Quaternion, Vector3 } from 'three';
import { ASSETS } from '@/lib/assets';
import { cubicBezier } from '@/lib/easing';
import type { Selection } from '@/lib/content';
import { DESK_TOP, LAYOUT } from '@/lib/layout';
import type { Materials } from '@/lib/materials';
import type { Vec3 } from '@/lib/views';
import { Asset } from './Asset';
import { DeskProps } from './DeskProps';
import { Coffee } from './Coffee';
import { Receipt } from './Receipt';
import { Room } from './Room';
import { WallDecor } from './WallDecor';

/**
 * Blockout: every object built from rounded primitives, in real-world meters.
 * Purpose is to lock camera, composition and lighting before real assets
 * arrive. Each group here is later replaced by an <Asset> with the same
 * position and footprint.
 */

interface BlockoutProps {
  materials: Materials;
  onSelectMonitor: () => void;
  onSelectReceipt: () => void;
  reducedMotion: boolean;
  selection: Selection | null;
  onSelectItem: (item: Selection) => void;
}

export function Blockout({ materials, onSelectMonitor, onSelectReceipt, reducedMotion, selection, onSelectItem }: BlockoutProps) {
  return (
    <group>
      <Room m={materials} reducedMotion={reducedMotion} />
      <WallDecor m={materials} selection={selection} onSelectItem={onSelectItem} />
      {/* Real model; the blockout desk shows while it loads */}
      <Suspense fallback={<BlockoutDesk m={materials} />}>
        <Asset spec={ASSETS.deskSetDesk} position={LAYOUT.desk.frame.position} materials={materials} />
      </Suspense>
      <Monitor m={materials} onSelect={onSelectMonitor} />
      <Suspense
        fallback={
          <RoundedBox args={[0.38, 0.02, 0.13]} radius={0.008} position={[LAYOUT.desk.keyboard.position[0], DESK_TOP + 0.01, LAYOUT.desk.keyboard.position[2]]} material={materials.plastic} castShadow />
        }
      >
        <Asset spec={ASSETS.computerKeyboard} {...LAYOUT.desk.keyboard} materials={materials} />
      </Suspense>
      <Suspense fallback={null}>
        <Asset spec={ASSETS.laptop} {...LAYOUT.desk.laptop} materials={materials} />
      </Suspense>
      <Suspense fallback={<BlockoutMug m={materials} />}>
        <Asset spec={ASSETS.coffeeMug} position={LAYOUT.desk.mug.position} materials={materials} />
        <Coffee m={materials} reducedMotion={reducedMotion} />
      </Suspense>
      <Lamp m={materials} />
      <FloorLamp m={materials} />
      <DeskProps m={materials} />
      <Suspense fallback={null}>
        <Asset spec={ASSETS.notepad} {...LAYOUT.desk.notepad} materials={materials} />
      </Suspense>
      <Receipt m={materials} onSelect={onSelectReceipt} />
      <Suspense fallback={null}>
        <Asset spec={ASSETS.floorCushionCream} {...LAYOUT.floor.cushions[0]} materials={materials} />
        <Asset spec={ASSETS.floorCushionMauve} {...LAYOUT.floor.cushions[1]} materials={materials} />
      </Suspense>
      <Suspense fallback={<Chair m={materials} />}>
        <Asset
          spec={ASSETS.officeChair}
          position={LAYOUT.floor.chair.position}
          rotationY={LAYOUT.floor.chair.rotationY}
          materials={materials}
        />
      </Suspense>
      <Suspense fallback={<Plant m={materials} />}>
        <Asset spec={ASSETS.monstera} position={LAYOUT.floor.plant.position} materials={materials} />
      </Suspense>
      <Suspense fallback={null}>
        <HangingChair m={materials} />
      </Suspense>
      <Suspense fallback={null}>
        <Asset spec={ASSETS.rhyzomePlant} {...LAYOUT.desk.plant} materials={materials} />
      </Suspense>
      <Suspense fallback={null}>
        <Asset spec={ASSETS.indoorPlant} {...LAYOUT.window.sillPlant} materials={materials} />
      </Suspense>
    </group>
  );
}

type PartProps = { m: Materials };

/* ---------------------------------------------------------------- desk -- */

/** Placeholder desk — shown while the real model loads. */
function BlockoutDesk({ m }: PartProps) {
  const { position, width, depth } = LAYOUT.desk.frame;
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

/** Screen glow: idle vs hovered emissive intensity, and the fade between them. */
const SCREEN_GLOW = { idle: 0.4, hover: 0.9, duration: 0.45 };
/** Fast start, long soft settle — like a backlight warming up. */
const screenEase = cubicBezier(0.22, 1, 0.36, 1);

function Monitor({ m, onSelect }: PartProps & { onSelect: () => void }) {
  const [hovered, setHovered] = useState(false);
  const invalidate = useThree((s) => s.invalidate);
  useCursor(hovered);

  // Tween state: from → to over SCREEN_GLOW.duration. Starting from the current
  // value keeps it smooth when the pointer leaves mid-fade.
  const fade = useRef({ screen: m.screen, from: SCREEN_GLOW.idle, to: SCREEN_GLOW.idle, t: 1 });

  // Shared material, single screen: tweak imperatively. Frames are requested only while fading (frameloop="demand").
  useFrame((_, delta) => {
    const f = fade.current;
    if (f.t >= 1) return;
    f.t = Math.min(1, f.t + delta / SCREEN_GLOW.duration);
    f.screen.emissiveIntensity = f.from + (f.to - f.from) * screenEase(f.t);
    invalidate();
  });

  const setHover = (e: ThreeEvent<PointerEvent>, value: boolean) => {
    e.stopPropagation();
    setHovered(value);
    fade.current = { screen: m.screen, from: m.screen.emissiveIntensity, to: value ? SCREEN_GLOW.hover : SCREEN_GLOW.idle, t: 0 };
    invalidate();
  };

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (e.delta > CLICK_DRAG_TOLERANCE_PX) return; // a drag, not a click
    onSelect();
  };

  return (
    <group onClick={handleClick} onPointerOver={(e) => setHover(e, true)} onPointerOut={(e) => setHover(e, false)}>
      <Suspense fallback={<BlockoutMonitor m={m} />}>
        <Asset spec={ASSETS.computerMonitor} {...LAYOUT.desk.monitor} materials={m} />
      </Suspense>
    </group>
  );
}

/** Placeholder monitor — shown while the real model loads. */
function BlockoutMonitor({ m }: PartProps) {
  return (
    <group position={LAYOUT.desk.monitor.position}>
      <group>
        <RoundedBox args={[0.22, 0.015, 0.15]} radius={0.006} position={[0, 0.0075, -0.02]} material={m.device} castShadow />
        <RoundedBox args={[0.05, 0.22, 0.03]} radius={0.012} position={[0, 0.12, -0.04]} material={m.device} castShadow />
        <RoundedBox args={[0.64, 0.4, 0.035]} radius={0.015} position={[0, 0.34, 0]} material={m.device} castShadow />
        <mesh position={[0, 0.345, 0.0185]} material={m.screen}>
          <planeGeometry args={[0.6, 0.355]} />
        </mesh>
      </group>
    </group>
  );
}

/* ----------------------------------------------------------------- mug -- */

/** Placeholder mug — shown while the real model loads. */
function BlockoutMug({ m }: PartProps) {
  return (
    <group position={LAYOUT.desk.mug.position}>
      <mesh position={[0, 0.045, 0]} material={m.ceramic} castShadow>
        <cylinderGeometry args={[0.038, 0.034, 0.09, 24]} />
      </mesh>
      <mesh position={[0.042, 0.047, 0]} material={m.ceramic}>
        <torusGeometry args={[0.022, 0.007, 8, 16]} />
      </mesh>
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
    <group position={LAYOUT.desk.lamp.position}>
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

/** Tripod floor lamp: three wooden legs meeting under a drum shade, bulb inside. */
const FLOOR_LAMP = { legSpread: 0.22, apex: 1.22, shadeY: 1.4, shadeHeight: 0.3, shadeTop: 0.16, shadeBottom: 0.21 };
const TRIPOD_APEX: Vec3 = [0, FLOOR_LAMP.apex, 0];
const TRIPOD_FEET: Vec3[] = [0, 1, 2].map((i) => {
  const a = (i / 3) * Math.PI * 2 + 0.4;
  return [Math.cos(a) * FLOOR_LAMP.legSpread, 0.012, Math.sin(a) * FLOOR_LAMP.legSpread] as Vec3;
});

function FloorLamp({ m }: PartProps) {
  const { shadeY, shadeHeight, shadeTop, shadeBottom } = FLOOR_LAMP;
  return (
    <group position={LAYOUT.floor.lamp.position}>
      {TRIPOD_FEET.map((foot, i) => (
        <Segment key={i} from={foot} to={TRIPOD_APEX} radius={0.012} material={m.wood} />
      ))}
      {/* Center stem from the apex up into the shade */}
      <Segment from={TRIPOD_APEX} to={[0, shadeY - 0.02, 0]} radius={0.008} material={m.device} />
      <mesh position={[0, shadeY, 0]} material={m.lampShade} castShadow>
        <cylinderGeometry args={[shadeTop, shadeBottom, shadeHeight, 40, 1, true]} />
      </mesh>
      <mesh position={LAYOUT.floor.lamp.bulb} material={m.bulb}>
        <sphereGeometry args={[0.04, 20, 14]} />
      </mesh>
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
  const { position, rotationY } = LAYOUT.floor.chair;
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

/* ------------------------------------------------------- hanging chair -- */

/** Hook position relative to the fitted model's bottom-center pivot (from the source file). */
const HANGING_CHAIR_HOOK: Vec3 = [0, 2.25, -0.087];

function HangingChair({ m }: PartProps) {
  const { position, rotationY } = LAYOUT.floor.hangingChair;
  const [hx, hy, hz] = HANGING_CHAIR_HOOK;
  // Rope from the hook up to the top of the walls (the camera never sees the ceiling).
  const ropeLength = LAYOUT.room.wallHeight - position[1] - hy;
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <Asset spec={ASSETS.hangingChair} position={[0, 0, 0]} materials={m} />
      <mesh position={[hx, hy + ropeLength / 2, hz]} material={m.wood} castShadow>
        <cylinderGeometry args={[0.012, 0.012, ropeLength, 8]} />
      </mesh>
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
    <group position={LAYOUT.floor.plant.position}>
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
