'use client';

import { useEffect, useMemo, useRef } from 'react';
import { Billboard } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { Color, type ShaderMaterial } from 'three';
import { LAYOUT } from '@/lib/layout';
import type { Materials } from '@/lib/materials';
import { palette } from '@/lib/palette';

/**
 * Coffee in the mug (ASSETS.coffeeMug, 9.5 cm tall, ≈ 8.7 cm across) and a
 * wisp of steam above it. The model's pivot is its bounding-box center, which
 * the handle (+x) pulls ~2 cm off the cup's axis; CUP corrects for that.
 */
export const CUP = { offsetX: -0.021, innerRadius: 0.038, coffeeLevel: 0.078 };
const STEAM = { width: 0.08, height: 0.17, opacity: 0.5, fps: 20 };

export function Coffee({ m, reducedMotion }: { m: Materials; reducedMotion: boolean }) {
  const [x, y, z] = LAYOUT.desk.mug.position;
  return (
    <group position={[x + CUP.offsetX, y, z]}>
      <mesh position={[0, CUP.coffeeLevel, 0]} rotation={[-Math.PI / 2, 0, 0]} material={m.coffee} receiveShadow>
        <circleGeometry args={[CUP.innerRadius, 32]} />
      </mesh>
      <Steam baseY={CUP.coffeeLevel + 0.004} animate={!reducedMotion} />
    </group>
  );
}

const STEAM_VERTEX = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec3 p = position;
    float h = uv.y;
    // Sway grows with height, two slow waves so it never looks mechanical.
    p.x += (sin(h * 6.0 - uTime * 1.3) * 0.012 + sin(h * 13.0 - uTime * 2.1) * 0.005) * h;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

const STEAM_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uOpacity;
  uniform vec3 uColor;
  varying vec2 vUv;
  void main() {
    // Soft sides, fade in above the coffee, fade out toward the top.
    float edge = smoothstep(0.0, 0.35, vUv.x) * smoothstep(1.0, 0.65, vUv.x);
    float fade = smoothstep(0.0, 0.18, vUv.y) * (1.0 - smoothstep(0.45, 1.0, vUv.y));
    // Two curling wisps rising over time.
    float curl = sin(vUv.y * 7.0 - uTime * 1.1) * 1.8;
    float a = pow(0.5 + 0.5 * sin(vUv.x * 9.0 + curl + vUv.y * 3.0), 3.0);
    float b = pow(0.5 + 0.5 * sin(vUv.x * 6.0 - curl * 0.8 - vUv.y * 4.0 + 1.7), 4.0);
    float alpha = edge * fade * max(a, b * 0.8) * uOpacity;
    if (alpha < 0.003) discard;
    gl_FragColor = vec4(uColor, alpha);
  }
`;

/**
 * Steam: one soft plane that always faces the camera (around the vertical
 * axis), animated in the shader. The scene renders on demand, so while steam
 * is shown we request frames at STEAM.fps (not every display frame).
 * Reduced motion: the steam stays, still.
 */
function Steam({ baseY, animate }: { baseY: number; animate: boolean }) {
  const material = useRef<ShaderMaterial>(null);
  const invalidate = useThree((s) => s.invalidate);
  // Stable object: a new one on re-render would reset the animation time.
  const uniforms = useMemo(
    () => ({ uTime: { value: 0 }, uOpacity: { value: STEAM.opacity }, uColor: { value: new Color(palette.warmCream) } }),
    [],
  );

  useEffect(() => {
    if (!animate) return;
    const id = window.setInterval(() => invalidate(), 1000 / STEAM.fps);
    return () => window.clearInterval(id);
  }, [animate, invalidate]);

  useFrame((_, delta) => {
    if (animate && material.current) material.current.uniforms.uTime.value += Math.min(delta, 0.1);
  });

  return (
    <Billboard position={[0, baseY + STEAM.height / 2, 0]} lockX lockZ>
      <mesh renderOrder={2}>
        <planeGeometry args={[STEAM.width, STEAM.height, 1, 24]} />
        <shaderMaterial
          ref={material}
          vertexShader={STEAM_VERTEX}
          fragmentShader={STEAM_FRAGMENT}
          uniforms={uniforms}
          transparent
          depthWrite={false}
        />
      </mesh>
    </Billboard>
  );
}
