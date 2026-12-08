'use client';

import { ContactShadows, Environment, Lightformer } from '@react-three/drei';
import { folder, useControls } from 'leva';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';
import { palette, sceneTones } from '@/lib/colors';
import { LAYOUT } from '@/lib/layout';
import type { Vec3 } from '@/lib/math';
import { stringLightSpanCenters } from './wall/StringLights';

/**
 * All lights live here so mood changes (and a future day/night mode) touch
 * one file. Exactly one shadow-casting light: the moon (blocked by the
 * curtains except through their gap).
 *
 * Defaults are the current lookdev baseline; tweak live with ?debug.
 */
/** Low point of each string-light span, pulled a bit off the wall. */
const FAIRY_GLOWS: Vec3[] = stringLightSpanCenters().map(([x, y, z]) => [x, y, z + 0.15]);

// Required once before any RectAreaLight renders with standard materials.
RectAreaLightUniformsLib.init();

/** Soft light through the sheer curtains: a panel on the window's inner face, facing into the room. */
const WINDOW_GLOW = {
  position: [
    LAYOUT.room.left + 0.05,
    (LAYOUT.window.sill + LAYOUT.window.sill + LAYOUT.window.straight + LAYOUT.window.width / 2) / 2,
    LAYOUT.window.centerZ,
  ] as Vec3,
  width: LAYOUT.window.width,
  height: LAYOUT.window.straight + LAYOUT.window.width / 2,
};

const FLOOR_LAMP_BULB: Vec3 = [
  LAYOUT.floor.lamp.position[0] + LAYOUT.floor.lamp.bulb[0],
  LAYOUT.floor.lamp.position[1] + LAYOUT.floor.lamp.bulb[1],
  LAYOUT.floor.lamp.position[2] + LAYOUT.floor.lamp.bulb[2],
];

export function Lighting() {
  const l = useControls('Lighting', {
    ambient: folder({
      skyColor: '#7A5C9E',
      groundColor: palette.warmCream,
      hemiIntensity: { value: 0.9, min: 0, max: 3, step: 0.05 },
      envIntensity: { value: 0.35, min: 0, max: 2, step: 0.05 },
    }),
    moon: folder({
      moonColor: sceneTones.moonlight,
      moonIntensity: { value: 2.6, min: 0, max: 6, step: 0.05 },
      windowGlow: { value: 0.8, min: 0, max: 5, step: 0.05 },
      shadowRadius: { value: 3, min: 0, max: 20, step: 0.5 },
    }),
    lamp: folder({
      lampColor: palette.amberGlow,
      lampIntensity: { value: 2.2, min: 0, max: 10, step: 0.05 },
    }),
    screen: folder({
      screenGlow: { value: 0.35, min: 0, max: 3, step: 0.05 },
    }),
    floorLamp: folder({
      floorLampIntensity: { value: 1.0, min: 0, max: 8, step: 0.05 },
    }),
    stringLights: folder({
      fairyIntensity: { value: 0.35, min: 0, max: 3, step: 0.05 },
    }),
    contactShadows: folder({
      contactOpacity: { value: 0.45, min: 0, max: 1, step: 0.05 },
      contactBlur: { value: 2.4, min: 0, max: 6, step: 0.1 },
    }),
  });

  return (
    <>
      <hemisphereLight args={[l.skyColor, l.groundColor, l.hemiIntensity]} />

      {/* Moonlight from outside the left wall: walls cast shadows, so it only enters through the arched window */}
      <directionalLight
        position={LAYOUT.window.moonLight}
        color={l.moonColor}
        intensity={l.moonIntensity}
        castShadow
        // The shadow box must cover every visible surface: anything outside it counts as lit,
        // which would let moonlight "through" the extended walls. 9 m box / 2048 px ≈ 4.4 mm per texel.
        shadow-mapSize={[2048, 2048]}
        shadow-radius={l.shadowRadius}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
        shadow-camera-left={-4.5}
        shadow-camera-right={4.5}
        shadow-camera-top={4.5}
        shadow-camera-bottom={-4.5}
        shadow-camera-near={0.5}
        shadow-camera-far={16}
      />

      {/*
        Moonlight diffused by the sheer curtains: a dull, shadowless glow from the whole window.
        The direct (shadowed) moonlight above only gets through the gap between the curtains.
        Local -z faces +x (into the room).
      */}
      <rectAreaLight
        position={WINDOW_GLOW.position}
        rotation={[0, -Math.PI / 2, 0]}
        width={WINDOW_GLOW.width}
        height={WINDOW_GLOW.height}
        color={l.moonColor}
        intensity={l.windowGlow}
      />

      {/* Warm desk lamp. No shadows: a second shadow map is the first thing perf would cut. */}
      <pointLight position={LAYOUT.desk.lamp.bulb} color={l.lampColor} intensity={l.lampIntensity} distance={4} decay={2} />

      {/* Monitor screen: a faint lavender spill on the keyboard and desk, so the screen reads as lit. Shadowless. */}
      <pointLight position={LAYOUT.desk.monitor.glow} color={palette.lavender} intensity={l.screenGlow} distance={1.2} decay={2} />

      {/* Floor lamp by the hanging chair. Shadowless, like the desk lamp. */}
      <pointLight position={FLOOR_LAMP_BULB} color={l.lampColor} intensity={l.floorLampIntensity} distance={3} decay={2} />

      {/* String lights: one soft glow per span, at the low point of the wire. No shadows. */}
      {FAIRY_GLOWS.map((position, i) => (
        <pointLight key={i} position={position} color={l.lampColor} intensity={l.fairyIntensity} distance={1.6} decay={2} />
      ))}

      {/* Image-based light from a few soft panels: gives matte surfaces gentle variation, no HDR download */}
      <Environment resolution={64} environmentIntensity={l.envIntensity} frames={1}>
        <Lightformer form="rect" intensity={2} color={palette.amberGlow} position={[3, 2, 3]} scale={[3, 2, 1]} />
        <Lightformer form="rect" intensity={1.5} color={palette.lavender} position={[-3, 3, -2]} scale={[4, 3, 1]} />
        <Lightformer form="ring" intensity={1} color={sceneTones.moonlight} position={[2, 5, -4]} scale={2} />
      </Environment>

      <ContactShadows
        // Covers the furnished area only (x -2.2..2.2, z -2.2..0.7), not the off-camera extension.
        position={[0, 0.017, -0.75]}
        scale={[4.4, 2.9]}
        resolution={512}
        far={1.2}
        blur={l.contactBlur}
        opacity={l.contactOpacity}
        color={palette.deepPlum}
        frames={1}
      />
    </>
  );
}
