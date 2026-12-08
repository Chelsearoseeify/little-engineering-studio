'use client';

import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { RoundedBox, useCursor } from '@react-three/drei';
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { Color } from 'three';
import { ASSETS } from '@/lib/assets';
import { cubicBezier } from '@/lib/math';
import { LAYOUT } from '@/lib/layout';
import { Asset } from '../Asset';
import { CLICK_DRAG_TOLERANCE_PX } from '../shared/interaction';
import type { PartProps } from '../shared/partProps';
import { ScreenSlideshow } from './screenSlides';

/** Screen glow: idle vs hovered emissive intensity, and the fade between them. */
const SCREEN_GLOW = { idle: 1.25, hover: 1.8, duration: 0.45 };
/** Fast start, long soft settle — like a backlight warming up. */
const screenEase = cubicBezier(0.22, 1, 0.36, 1);
/** Slow in, slow out: one picture dissolving into the next. */
const slideEase = cubicBezier(0.65, 0, 0.35, 1);
/** Idle slideshow: seconds each slide holds, cross-fade length, frames requested per second while fading. */
const SLIDES = { hold: 5, fade: 1.2, fps: 30 };

export function Monitor({ m, onSelect, reducedMotion }: PartProps & { onSelect: () => void; reducedMotion: boolean }) {
  const [hovered, setHovered] = useState(false);
  const invalidate = useThree((s) => s.invalidate);
  useCursor(hovered);

  // The monitor gets its own screen material (the laptop keeps the shared one):
  // the slideshow texture drives the emissive, so the picture itself glows.
  const slideshow = useMemo(() => new ScreenSlideshow(), []);
  const screen = useMemo(() => {
    const material = m.screen.clone();
    // Clay pass: the role material has no emissive, keep it that way.
    if (m.screen.emissive.getHex() !== 0) {
      material.emissive = new Color('#ffffff');
      material.emissiveMap = slideshow.texture;
      material.emissiveIntensity = SCREEN_GLOW.idle;
    }
    return material;
  }, [m.screen, slideshow]);
  const materials = useMemo(() => ({ ...m, screen }), [m, screen]);
  useEffect(() => () => screen.dispose(), [screen]);
  useEffect(() => () => slideshow.dispose(), [slideshow]);
  // Three objects are tweaked imperatively in the frame loop; read them through a ref.
  const live = useRef({ screen, slideshow });
  useEffect(() => {
    live.current = { screen, slideshow };
  }, [screen, slideshow]);

  // Tween state: from → to over SCREEN_GLOW.duration. Starting from the current
  // value keeps it smooth when the pointer leaves mid-fade.
  const fade = useRef({ from: SCREEN_GLOW.idle, to: SCREEN_GLOW.idle, t: 1 });
  // Slideshow state: current slide, and when the cross-fade to the next one started (ms), if fading.
  const slide = useRef({ index: 0, fadeStart: null as number | null });

  // Idle cycle: hold, then request frames only for the length of the cross-fade
  // (the scene renders on demand). Reduced motion: the first slide, still.
  useEffect(() => {
    if (reducedMotion) {
      slide.current = { index: 0, fadeStart: null };
      slideshow.show(0, 0);
      invalidate();
      return;
    }
    let frames: number | undefined;
    let stop: number | undefined;
    const startFade = () => {
      slide.current.fadeStart = performance.now();
      frames = window.setInterval(() => invalidate(), 1000 / SLIDES.fps);
      // A little past the fade, so the last frame lands on t = 1.
      stop = window.setTimeout(() => window.clearInterval(frames), SLIDES.fade * 1000 + 100);
    };
    const cycle = window.setInterval(startFade, (SLIDES.hold + SLIDES.fade) * 1000);
    return () => {
      window.clearInterval(cycle);
      window.clearInterval(frames);
      window.clearTimeout(stop);
    };
  }, [reducedMotion, slideshow, invalidate]);

  useFrame((_, delta) => {
    const { screen, slideshow } = live.current;
    const f = fade.current;
    if (f.t < 1) {
      f.t = Math.min(1, f.t + delta / SCREEN_GLOW.duration);
      screen.emissiveIntensity = f.from + (f.to - f.from) * screenEase(f.t);
      invalidate();
    }
    const s = slide.current;
    if (s.fadeStart !== null) {
      const t = Math.min(1, (performance.now() - s.fadeStart) / (SLIDES.fade * 1000));
      if (t < 1) {
        slideshow.show(s.index, slideEase(t));
      } else {
        s.index = (s.index + 1) % slideshow.count;
        s.fadeStart = null;
        slideshow.show(s.index, 0);
      }
    }
  });

  const setHover = (e: ThreeEvent<PointerEvent>, value: boolean) => {
    e.stopPropagation();
    setHovered(value);
    fade.current = { from: live.current.screen.emissiveIntensity, to: value ? SCREEN_GLOW.hover : SCREEN_GLOW.idle, t: 0 };
    invalidate();
  };

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (e.delta > CLICK_DRAG_TOLERANCE_PX) return; // a drag, not a click
    onSelect();
  };

  const { position, rotationY } = LAYOUT.desk.monitor;
  return (
    <group onClick={handleClick} onPointerOver={(e) => setHover(e, true)} onPointerOut={(e) => setHover(e, false)}>
      <Suspense fallback={<BlockoutMonitor m={m} />}>
        <Asset spec={ASSETS.computerMonitor} position={position} rotationY={rotationY} materials={materials} />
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
