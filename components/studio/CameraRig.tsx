'use client';

import { useEffect, useRef } from 'react';
import { CameraControls, CameraControlsImpl } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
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

/** Keyboard speeds while a key is held: radians/s for peeking, fraction of the framed distance/s for zoom. */
const KEY_AZIMUTH_SPEED = 0.6;
const KEY_POLAR_SPEED = 0.3;
const KEY_ZOOM_SPEED = 0.9;

type KeyAction = 'left' | 'right' | 'up' | 'down' | 'zoomIn' | 'zoomOut';

/** By `KeyboardEvent.code` (layout-independent position, so WASD works on AZERTY too) … */
const KEYS_BY_CODE: Record<string, KeyAction> = {
  ArrowLeft: 'left',
  KeyA: 'left',
  ArrowRight: 'right',
  KeyD: 'right',
  ArrowUp: 'up',
  KeyW: 'up',
  ArrowDown: 'down',
  KeyS: 'down',
  NumpadAdd: 'zoomIn',
  NumpadSubtract: 'zoomOut',
};

/** … and by `KeyboardEvent.key` for zoom, whose keys move around between layouts. */
const KEYS_BY_KEY: Record<string, KeyAction> = { '+': 'zoomIn', '=': 'zoomIn', '-': 'zoomOut', _: 'zoomOut' };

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
 * - Keyboard mirrors that in overview: hold arrows / WASD to peek, + / - to
 *   zoom. Cmd/Ctrl/Alt combos are left alone so browser zoom keeps working.
 * - In focus views, user input is off; Back / Esc returns.
 */
export function CameraRig({ view, reducedMotion }: CameraRigProps) {
  const controls = useRef<CameraControlsImpl>(null);
  const isFirstRun = useRef(true);
  const narrow = useThree((s) => s.size.width / s.size.height < NARROW_ASPECT);
  /** True once the overview pose is reached and limits are locked: same gate as drag / pinch. */
  const inputEnabled = useRef(false);
  const held = useRef(new Set<KeyAction>());
  /** Distance of the framed overview, so zoom speed doesn't depend on the scene's scale. */
  const framedDistance = useRef(1);

  useEffect(() => {
    const keyAction = (e: KeyboardEvent) => KEYS_BY_CODE[e.code] ?? KEYS_BY_KEY[e.key];
    const isTyping = (t: EventTarget | null) =>
      t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));

    const onKeyDown = (e: KeyboardEvent) => {
      if (!inputEnabled.current || e.metaKey || e.ctrlKey || e.altKey || isTyping(e.target)) return;
      const action = keyAction(e);
      if (!action) return;
      e.preventDefault();
      held.current.add(action);
    };
    const onKeyUp = (e: KeyboardEvent) => {
      const action = keyAction(e);
      if (action) held.current.delete(action);
    };
    // Releasing a key while the tab is in the background never fires keyup.
    const release = () => held.current.clear();

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', release);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', release);
    };
  }, []);

  useFrame((_, delta) => {
    const c = controls.current;
    const keys = held.current;
    if (!c || !inputEnabled.current || keys.size === 0) return;
    const dt = Math.min(delta, 0.1); // no jump after a dropped frame
    const axis = (neg: KeyAction, pos: KeyAction) => (keys.has(pos) ? 1 : 0) - (keys.has(neg) ? 1 : 0);

    const azimuth = axis('right', 'left') * KEY_AZIMUTH_SPEED * dt;
    const polar = axis('down', 'up') * KEY_POLAR_SPEED * dt;
    const zoom = axis('zoomOut', 'zoomIn') * KEY_ZOOM_SPEED * framedDistance.current * dt;
    if (azimuth || polar) c.rotate(azimuth, polar, true);
    if (zoom) c.dolly(zoom, true);
  });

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
    inputEnabled.current = false;
    held.current.clear();

    let cancelled = false;
    c.setLookAt(...pose.position, ...pose.target, animate).then(() => {
      if (cancelled || view !== 'overview') return;
      lockAroundCurrent(c);
      setOverviewInput(c, true);
      framedDistance.current = c.distance;
      inputEnabled.current = true;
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
