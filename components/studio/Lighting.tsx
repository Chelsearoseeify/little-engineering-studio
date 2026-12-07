'use client';

import { ContactShadows, Environment, Lightformer } from '@react-three/drei';
import { folder, useControls } from 'leva';
import { palette, sceneTones } from '@/lib/palette';
import { LAYOUT } from './Blockout';

/**
 * All lights live here so mood changes (and a future day/night mode) touch
 * one file. Exactly one shadow-casting light: the moon.
 *
 * Defaults are the current lookdev baseline; tweak live with ?debug.
 */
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
      moonIntensity: { value: 1.6, min: 0, max: 6, step: 0.05 },
      shadowRadius: { value: 6, min: 0, max: 20, step: 0.5 },
    }),
    lamp: folder({
      lampColor: palette.amberGlow,
      lampIntensity: { value: 2.2, min: 0, max: 10, step: 0.05 },
    }),
    contactShadows: folder({
      contactOpacity: { value: 0.45, min: 0, max: 1, step: 0.05 },
      contactBlur: { value: 2.4, min: 0, max: 6, step: 0.1 },
    }),
  });

  return (
    <>
      <hemisphereLight args={[l.skyColor, l.groundColor, l.hemiIntensity]} />

      {/* Moonlight from behind the window side; walls don't cast, so it reaches the desk */}
      <directionalLight
        position={[3.5, 5, -4]}
        color={l.moonColor}
        intensity={l.moonIntensity}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-radius={l.shadowRadius}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
        shadow-camera-left={-3}
        shadow-camera-right={3}
        shadow-camera-top={3}
        shadow-camera-bottom={-3}
        shadow-camera-near={0.5}
        shadow-camera-far={14}
      />

      {/* Warm desk lamp. No shadows: a second shadow map is the first thing perf would cut. */}
      <pointLight position={LAYOUT.lampBulb} color={l.lampColor} intensity={l.lampIntensity} distance={4} decay={2} />

      {/* Image-based light from a few soft panels: gives matte surfaces gentle variation, no HDR download */}
      <Environment resolution={64} environmentIntensity={l.envIntensity} frames={1}>
        <Lightformer form="rect" intensity={2} color={palette.amberGlow} position={[3, 2, 3]} scale={[3, 2, 1]} />
        <Lightformer form="rect" intensity={1.5} color={palette.lavender} position={[-3, 3, -2]} scale={[4, 3, 1]} />
        <Lightformer form="ring" intensity={1} color={sceneTones.moonlight} position={[2, 5, -4]} scale={2} />
      </Environment>

      <ContactShadows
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
