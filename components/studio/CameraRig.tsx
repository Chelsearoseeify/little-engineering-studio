'use client';

import { useEffect, useRef } from 'react';
import { CameraControls, CameraControlsImpl } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import { Vector3 } from 'three';
import { NARROW_ASPECT, resolvePose, type ViewId } from '@/lib/camera';

const { ACTION } = CameraControlsImpl;

/** How far (radians) visitors may drag around the overview angle. */
const AZIMUTH_RANGE = 0.35;
const POLAR_RANGE = 0.12;
/**
 * Wheel / pinch zoom in overview, as a fraction of the overview distance.
 * Zooming out stops at the framed view (1): further out, the room's edges show.
 */
const ZOOM_IN_LIMIT = 0.4;

interface CameraRigProps {
  view: ViewId;
  reducedMotion: boolean;
}

/**
 * Declarative camera: React state says *which* view, this component animates
 * there. Uses camera-controls' built-in damped transitions (no GSAP needed).
 *
 * - In overview, a small clamped drag (one finger on touch) lets visitors
 *   "peek" around the room, and the wheel / trackpad pinch / two-finger pinch
 *   zooms in, never out past the framed view. The page is one screen, so the
 *   wheel has nothing else to scroll.
 * - In focus views, user input is off; Back / Esc returns.
 */
export function CameraRig({ view, reducedMotion }: CameraRigProps) {
  const controls = useRef<CameraControlsImpl>(null);
  const isFirstRun = useRef(true);
  const narrow = useThree((s) => s.size.width / s.size.height < NARROW_ASPECT);

  useEffect(() => {
    const c = controls.current;
    if (!c) return;

    c.mouseButtons.middle = ACTION.NONE;
    c.mouseButtons.right = ACTION.NONE;
    c.touches.three = ACTION.NONE;
    setOverviewInput(c, false);
  }, []);

  // ?debug: log the camera pose whenever it comes to rest, ready to paste into lib/camera/views.ts.
  useEffect(() => {
    const c = controls.current;
    if (!c || !new URLSearchParams(window.location.search).has('debug')) return;
    const round = (v: { x: number; y: number; z: number }) => [v.x, v.y, v.z].map((n) => +n.toFixed(2));
    const logPose = () =>
      console.info('[camera]', JSON.stringify({ position: round(c.getPosition(new Vector3())), target: round(c.getTarget(new Vector3())) }));
    c.addEventListener('rest', logPose);
    return () => c.removeEventListener('rest', logPose);
  }, []);

  useEffect(() => {
    const c = controls.current;
    if (!c) return;

    const pose = resolvePose(view, narrow);
    const animate = !reducedMotion && !isFirstRun.current;
    isFirstRun.current = false;

    // Limits are absolute angles: lift them during the transition, or the
    // camera would get clamped mid-flight.
    unlockLimits(c);
    setOverviewInput(c, false);

    let cancelled = false;
    c.setLookAt(...pose.position, ...pose.target, animate).then(() => {
      if (cancelled || view !== 'overview') return;
      lockAroundCurrent(c);
      setOverviewInput(c, true);
    });

    return () => {
      cancelled = true;
    };
  }, [view, narrow, reducedMotion]);

  return <CameraControls ref={controls} makeDefault smoothTime={0.55} draggingSmoothTime={0.2} />;
}

/** Peek (drag / one finger) and zoom (wheel / pinch): on in overview only. */
function setOverviewInput(c: CameraControlsImpl, enabled: boolean) {
  c.mouseButtons.left = enabled ? ACTION.ROTATE : ACTION.NONE;
  c.mouseButtons.wheel = enabled ? ACTION.DOLLY : ACTION.NONE;
  c.touches.one = enabled ? ACTION.TOUCH_ROTATE : ACTION.NONE;
  c.touches.two = enabled ? ACTION.TOUCH_DOLLY : ACTION.NONE;
}

function unlockLimits(c: CameraControlsImpl) {
  c.minAzimuthAngle = -Infinity;
  c.maxAzimuthAngle = Infinity;
  c.minPolarAngle = 0;
  c.maxPolarAngle = Math.PI;
  c.minDistance = 0;
  c.maxDistance = Infinity;
}

function lockAroundCurrent(c: CameraControlsImpl) {
  c.minAzimuthAngle = c.azimuthAngle - AZIMUTH_RANGE;
  c.maxAzimuthAngle = c.azimuthAngle + AZIMUTH_RANGE;
  c.minPolarAngle = c.polarAngle - POLAR_RANGE;
  c.maxPolarAngle = c.polarAngle + POLAR_RANGE;
  c.minDistance = c.distance * ZOOM_IN_LIMIT;
  c.maxDistance = c.distance;
}
