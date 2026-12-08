'use client';

import { useEffect, useMemo, useRef } from 'react';
import { Billboard } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { CanvasTexture, Color, type ShaderMaterial } from 'three';
import { LAYOUT } from '@/lib/layout';
import type { Materials } from '@/lib/materials';
import { palette } from '@/lib/colors';

/**
 * Coffee in the mug (ASSETS.coffeeMug, 9.5 cm tall, ≈ 8.7 cm across) and a
 * wisp of steam above it. The model's pivot is its bounding-box center, which
 * the handle (+x) pulls ~2 cm off the cup's axis; CUP corrects for that.
 */
export const CUP = { offsetX: -0.021, innerRadius: 0.038, coffeeLevel: 0.078 };
const STEAM = { width: 0.08, height: 0.17, opacity: 0.5, fps: 20 };

/**
 * The `{ }` the steam briefly forms: size (m), center height above the coffee
 * (under the mug's speech bubble), timings (s), and how much the plain steam thins meanwhile.
 */
const BRACES = { width: 0.17, height: 0.1, rise: 0.125, gather: 0.7, hold: 1.1, dissolve: 0.9, steamDip: 0.75, fps: 30 };
const BRACES_TOTAL = BRACES.gather + BRACES.hold + BRACES.dissolve;

interface CoffeeProps {
  m: Materials;
  reducedMotion: boolean;
  /** Bump to make the steam form `{ }` once (TalkingMug's easter egg). 0 = never yet. */
  braces?: number;
}

export function Coffee({ m, reducedMotion, braces = 0 }: CoffeeProps) {
  const [x, y, z] = LAYOUT.desk.mug.position;
  return (
    <group position={[x + CUP.offsetX, y, z]}>
      <mesh position={[0, CUP.coffeeLevel, 0]} rotation={[-Math.PI / 2, 0, 0]} material={m.coffee} receiveShadow>
        <circleGeometry args={[CUP.innerRadius, 32]} />
      </mesh>
      <Steam baseY={CUP.coffeeLevel + 0.004} animate={!reducedMotion} braces={braces} />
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
  uniform float uDip;
  varying vec2 vUv;
  void main() {
    // Soft sides, fade in above the coffee, fade out toward the top.
    float edge = smoothstep(0.0, 0.35, vUv.x) * smoothstep(1.0, 0.65, vUv.x);
    float fade = smoothstep(0.0, 0.18, vUv.y) * (1.0 - smoothstep(0.45, 1.0, vUv.y));
    // Two curling wisps rising over time.
    float curl = sin(vUv.y * 7.0 - uTime * 1.1) * 1.8;
    float a = pow(0.5 + 0.5 * sin(vUv.x * 9.0 + curl + vUv.y * 3.0), 3.0);
    float b = pow(0.5 + 0.5 * sin(vUv.x * 6.0 - curl * 0.8 - vUv.y * 4.0 + 1.7), 4.0);
    float alpha = edge * fade * max(a, b * 0.8) * uOpacity * (1.0 - uDip);
    if (alpha < 0.003) discard;
    gl_FragColor = vec4(uColor, alpha);
  }
`;

const BRACES_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

/**
 * The braces mask, smudged by waves: loose wisps while gathering, sharp while
 * held, then stretched and lifted as they drift apart. uForm 0 → 1 → 0 is the
 * shape's presence; uLoose is how much the waves pull it apart.
 */
const BRACES_FRAGMENT = /* glsl */ `
  uniform sampler2D uMask;
  uniform float uTime;
  uniform float uForm;
  uniform float uLoose;
  uniform float uLift;
  uniform float uOpacity;
  uniform vec3 uColor;
  varying vec2 vUv;
  void main() {
    vec2 uv = vUv;
    uv.y -= uLift;
    uv.x += (sin(uv.y * 14.0 + uTime * 2.3) * 0.05 + sin(uv.y * 31.0 - uTime * 3.1) * 0.02) * uLoose;
    uv.y += sin(uv.x * 11.0 - uTime * 1.7) * 0.06 * uLoose;
    float mask = texture2D(uMask, uv).a;
    float wisp = 0.85 + 0.15 * sin(vUv.y * 20.0 - uTime * 2.0 + vUv.x * 6.0);
    float alpha = min(1.0, mask * 1.4) * wisp * uForm * uOpacity;
    if (alpha < 0.003) discard;
    gl_FragColor = vec4(uColor, alpha);
  }
`;

/** `{ }` in a soft, blurred monospace, drawn once into the alpha of a small texture. */
function drawBracesMask(): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 160;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.filter = 'blur(2.5px)';
    ctx.fillStyle = '#fff';
    ctx.font = '700 130px ui-monospace, Menlo, Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('{ }', 128, 84);
  }
  return new CanvasTexture(canvas);
}

/** Shape presence (0..1), looseness and lift at `t` seconds into the braces animation. */
function bracesEnvelope(t: number) {
  const smooth = (x: number) => x * x * (3 - 2 * x);
  const clamp = (x: number) => Math.min(1, Math.max(0, x));
  if (t < BRACES.gather) {
    const k = smooth(clamp(t / BRACES.gather));
    return { form: k, loose: 1 - k, lift: 0 };
  }
  if (t < BRACES.gather + BRACES.hold) return { form: 1, loose: 0, lift: 0 };
  const k = smooth(clamp((t - BRACES.gather - BRACES.hold) / BRACES.dissolve));
  return { form: 1 - k, loose: k * 1.4, lift: k * 0.25 };
}

/**
 * Steam: one soft plane that always faces the camera (around the vertical
 * axis), animated in the shader. The scene renders on demand, so while steam
 * is shown we request frames at STEAM.fps (not every display frame).
 * Reduced motion: the steam stays, still.
 */
function Steam({ baseY, animate, braces }: { baseY: number; animate: boolean; braces: number }) {
  const material = useRef<ShaderMaterial>(null);
  const bracesMaterial = useRef<ShaderMaterial>(null);
  /** performance.now() when the current `{ }` started, or null. */
  const bracesStart = useRef<number | null>(null);
  const mask = useMemo(() => drawBracesMask(), []);
  useEffect(() => () => mask.dispose(), [mask]);
  const invalidate = useThree((s) => s.invalidate);
  // Stable object: a new one on re-render would reset the animation time.
  const uniforms = useMemo(
    () => ({ uTime: { value: 0 }, uOpacity: { value: STEAM.opacity }, uColor: { value: new Color(palette.warmCream) }, uDip: { value: 0 } }),
    [],
  );
  const bracesUniforms = useMemo(
    () => ({
      uMask: { value: mask },
      uTime: { value: 0 },
      uForm: { value: 0 },
      uLoose: { value: 1 },
      uLift: { value: 0 },
      uOpacity: { value: 1 },
      uColor: { value: new Color(palette.warmCream) },
    }),
    [mask],
  );

  // A new `braces` value plays the shape once; frames are requested for its length
  // (the steam's own interval may be off under reduced motion).
  useEffect(() => {
    if (braces === 0) return;
    bracesStart.current = performance.now();
    const id = window.setInterval(() => invalidate(), 1000 / BRACES.fps);
    const stop = window.setTimeout(() => {
      window.clearInterval(id);
      bracesStart.current = null;
      invalidate();
    }, BRACES_TOTAL * 1000 + 100);
    return () => {
      window.clearInterval(id);
      window.clearTimeout(stop);
    };
  }, [braces, invalidate]);

  useEffect(() => {
    if (!animate) return;
    const id = window.setInterval(() => invalidate(), 1000 / STEAM.fps);
    return () => window.clearInterval(id);
  }, [animate, invalidate]);

  useFrame((_, delta) => {
    const steam = material.current;
    const shape = bracesMaterial.current;
    if (!steam || !shape) return;
    if (animate) steam.uniforms.uTime.value += Math.min(delta, 0.1);
    const start = bracesStart.current;
    const t = start === null ? BRACES_TOTAL : (performance.now() - start) / 1000;
    const env = t < BRACES_TOTAL ? bracesEnvelope(t) : { form: 0, loose: 1, lift: 0 };
    // Reduced motion: the shape fades in and out, without the swirl.
    shape.uniforms.uTime.value += animate ? Math.min(delta, 0.1) : 0;
    shape.uniforms.uForm.value = env.form;
    shape.uniforms.uLoose.value = animate ? env.loose : 0;
    shape.uniforms.uLift.value = animate ? env.lift : 0;
    steam.uniforms.uDip.value = env.form * BRACES.steamDip;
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
      {/* The `{ }`, in the upper part of the steam; invisible (discarded) until played. */}
      <mesh position={[0, BRACES.rise - STEAM.height / 2, 0]} renderOrder={3}>
        <planeGeometry args={[BRACES.width, BRACES.height]} />
        <shaderMaterial
          ref={bracesMaterial}
          vertexShader={BRACES_VERTEX}
          fragmentShader={BRACES_FRAGMENT}
          uniforms={bracesUniforms}
          transparent
          depthWrite={false}
        />
      </mesh>
    </Billboard>
  );
}
