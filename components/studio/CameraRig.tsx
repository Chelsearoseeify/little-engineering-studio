'use client';

import { useEffect, useRef } from 'react';
import { CameraControls, CameraControlsImpl } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import { NARROW_ASPECT, resolvePose, type ViewId } from '@/lib/camera';

const { ACTION } = CameraControlsImpl;

/** How far (radians) visitors may drag around the overview angle. */
const AZIMUTH_RANGE = 0.35;
const POLAR_RANGE = 0.12;

interface CameraRigProps {
  view: ViewId;
  reducedMotion: boolean;
}

/**
 * Declarative camera: React state says *which* view, this component animates
 * there. Uses camera-controls' built-in damped transitions (no GSAP needed).
 *
 * - Wheel and touch are disabled so the page keeps scrolling normally.
 * - In overview, a small clamped drag lets visitors "peek" around the room.
 * - In focus views, user input is off; Back / Esc returns.
 */
export function CameraRig({ view, reducedMotion }: CameraRigProps) {
  const controls = useRef<CameraControlsImpl>(null);
  const isFirstRun = useRef(true);
  const narrow = useThree((s) => s.size.width / s.size.height < NARROW_ASPECT);

  useEffect(() => {
    const c = controls.current;
    if (!c) return;

    c.mouseButtons.wheel = ACTION.NONE;
    c.mouseButtons.middle = ACTION.NONE;
    c.mouseButtons.right = ACTION.NONE;
    c.touches.one = ACTION.NONE;
    c.touches.two = ACTION.NONE;
    c.touches.three = ACTION.NONE;
  }, []);

  useEffect(() => {
    const c = controls.current;
    if (!c) return;

    const pose = resolvePose(view, narrow);
    const animate = !reducedMotion && !isFirstRun.current;
    isFirstRun.current = false;

    // Limits are absolute angles: lift them during the transition, or the
    // camera would get clamped mid-flight.
    unlockAngles(c);
    c.mouseButtons.left = ACTION.NONE;

    let cancelled = false;
    c.setLookAt(...pose.position, ...pose.target, animate).then(() => {
      if (cancelled || view !== 'overview') return;
      lockAnglesAroundCurrent(c);
      c.mouseButtons.left = ACTION.ROTATE;
    });

    return () => {
      cancelled = true;
    };
  }, [view, narrow, reducedMotion]);

  return <CameraControls ref={controls} makeDefault smoothTime={0.55} draggingSmoothTime={0.2} />;
}

function unlockAngles(c: CameraControlsImpl) {
  c.minAzimuthAngle = -Infinity;
  c.maxAzimuthAngle = Infinity;
  c.minPolarAngle = 0;
  c.maxPolarAngle = Math.PI;
}

function lockAnglesAroundCurrent(c: CameraControlsImpl) {
  c.minAzimuthAngle = c.azimuthAngle - AZIMUTH_RANGE;
  c.maxAzimuthAngle = c.azimuthAngle + AZIMUTH_RANGE;
  c.minPolarAngle = c.polarAngle - POLAR_RANGE;
  c.maxPolarAngle = c.polarAngle + POLAR_RANGE;
}
