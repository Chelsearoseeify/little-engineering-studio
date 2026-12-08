'use client';

import { useEffect, useMemo, useState } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { StatsGl } from '@react-three/drei';
import { Leva, folder, useControls } from 'leva';
import { AgXToneMapping, ACESFilmicToneMapping, NeutralToneMapping, type ToneMapping } from 'three';
import { createClayMaterial, createMaterials, disposeMaterials, type Materials } from '@/lib/materials';
import type { Selection } from '@/lib/content';
import { views, type ViewId } from '@/lib/camera';
import { Blockout } from './Blockout';
import { CameraRig } from './CameraRig';
import { Lighting } from './Lighting';
import styles from './studio.module.css';

interface StudioCanvasProps {
  view: ViewId;
  reducedMotion: boolean;
  onSelectMonitor: () => void;
  onSelectLaptop: () => void;
  onSelectReceipt: () => void;
  /** Note/book to highlight in 3D, or null for none. */
  selection: Selection | null;
  onSelectItem: (item: Selection) => void;
}

/**
 * Loaded via next/dynamic with ssr:false — everything three.js lives behind
 * this boundary, so it never runs on the server or blocks first paint.
 */
export default function StudioCanvas(props: StudioCanvasProps) {
  // Lookdev panel only with ?debug. Safe to read window: this module is client-only.
  const [debug] = useState(() => new URLSearchParams(window.location.search).has('debug'));

  return (
    <>
      <Leva hidden={!debug} collapsed={false} titleBar={{ title: 'Lookdev' }} />
      <Canvas
        className={styles.canvas}
        frameloop="demand"
        dpr={[1, 1.5]}
        shadows="percentage"
        camera={{ fov: 25, near: 0.1, far: 50, position: [...views.overview.position] }}
        gl={{ antialias: true, alpha: true }}
        fallback={<p className={styles.fallback}>Your browser can’t display the 3D studio. Everything is still here: use the navigation above.</p>}
      >
        <Scene {...props} debug={debug} />
      </Canvas>
    </>
  );
}

const TONE_MAPPINGS: Record<string, ToneMapping> = {
  AgX: AgXToneMapping,
  Neutral: NeutralToneMapping,
  ACES: ACESFilmicToneMapping,
};

function Scene({ view, reducedMotion, onSelectMonitor, onSelectLaptop, onSelectReceipt, selection, onSelectItem, debug }: StudioCanvasProps & { debug: boolean }) {
  const lookdev = useControls('Lookdev', {
    render: folder({
      toneMapping: { value: 'AgX', options: Object.keys(TONE_MAPPINGS) },
      exposure: { value: 1.1, min: 0.2, max: 3, step: 0.05 },
    }),
    passes: folder({
      clay: false,
      wireframe: false,
      stats: false,
    }),
  });

  const materials = useLookdevMaterials(lookdev.clay, lookdev.wireframe);
  useToneMapping(TONE_MAPPINGS[lookdev.toneMapping], lookdev.exposure);

  return (
    <>
      <CameraRig view={view} reducedMotion={reducedMotion} />
      <Lighting />
      <Blockout materials={materials} onSelectMonitor={onSelectMonitor} onSelectLaptop={onSelectLaptop} onSelectReceipt={onSelectReceipt} reducedMotion={reducedMotion} selection={selection} onSelectItem={onSelectItem} />
      {debug && lookdev.stats && <StatsGl className={styles.stats} />}
    </>
  );
}

/** Role materials, swappable for a single clay material during the clay pass. */
function useLookdevMaterials(clay: boolean, wireframe: boolean): Materials {
  const base = useMemo(() => createMaterials(), []);
  const clayMaterial = useMemo(() => createClayMaterial(), []);
  const invalidate = useThree((s) => s.invalidate);

  useEffect(() => () => disposeMaterials([...Object.values(base), clayMaterial]), [base, clayMaterial]);

  useEffect(() => {
    for (const material of [...Object.values(base), clayMaterial]) material.wireframe = wireframe;
    invalidate();
  }, [base, clayMaterial, wireframe, invalidate]);

  return useMemo(() => {
    if (!clay) return base;
    return Object.fromEntries(Object.keys(base).map((role) => [role, clayMaterial])) as Materials;
  }, [base, clay, clayMaterial]);
}

function useToneMapping(toneMapping: ToneMapping, exposure: number) {
  const get = useThree((s) => s.get);

  useEffect(() => {
    // Read the renderer imperatively: it's a mutable three object, not React state.
    // three recompiles affected programs automatically when toneMapping changes.
    const { gl, invalidate } = get();
    gl.toneMapping = toneMapping;
    gl.toneMappingExposure = exposure;
    invalidate();
  }, [get, toneMapping, exposure]);
}
