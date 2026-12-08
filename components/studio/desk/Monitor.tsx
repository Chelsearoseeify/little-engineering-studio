'use client';

import { Suspense, useRef, useState } from 'react';
import { RoundedBox, useCursor } from '@react-three/drei';
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { ASSETS } from '@/lib/assets';
import { cubicBezier } from '@/lib/math';
import { LAYOUT } from '@/lib/layout';
import { Asset } from '../Asset';
import { CLICK_DRAG_TOLERANCE_PX } from '../shared/interaction';
import type { PartProps } from '../shared/partProps';

/** Screen glow: idle vs hovered emissive intensity, and the fade between them. */
const SCREEN_GLOW = { idle: 0.4, hover: 0.9, duration: 0.45 };
/** Fast start, long soft settle — like a backlight warming up. */
const screenEase = cubicBezier(0.22, 1, 0.36, 1);

export function Monitor({ m, onSelect }: PartProps & { onSelect: () => void }) {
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
