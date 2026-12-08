'use client';

import { useEffect, useMemo, useRef } from 'react';
import { Color } from 'three';
import { useThree } from '@react-three/fiber';
import { ASSETS } from '@/lib/assets';
import { LAYOUT } from '@/lib/layout';
import { Asset } from '../Asset';
import type { PartProps } from '../shared/partProps';
import { useClickable } from '../shared/useClickable';
import { createLaptopScreenTexture } from './laptopScreen';

/** Screen glow, idle vs hovered: a touch dimmer than the monitor (Monitor.tsx), it's smaller and further back. */
const SCREEN_GLOW = { idle: 1.1, hover: 1.7 };

/** Open laptop showing a design tool (laptopScreen.ts). Opens Selected work; the screen brightens on hover. */
export function Laptop({ m, onSelect }: PartProps & { onSelect: () => void }) {
  const invalidate = useThree((s) => s.invalidate);
  const { hovered, handlers } = useClickable(onSelect);
  const texture = useMemo(() => createLaptopScreenTexture(), []);
  const screen = useMemo(() => {
    const material = m.screen.clone();
    // Clay pass: the role material has no emissive, keep it that way.
    if (m.screen.emissive.getHex() !== 0) {
      material.emissive = new Color('#ffffff');
      material.emissiveMap = texture;
      material.emissiveIntensity = SCREEN_GLOW.idle;
    }
    return material;
  }, [m.screen, texture]);
  const materials = useMemo(() => ({ ...m, screen }), [m, screen]);
  useEffect(() => () => screen.dispose(), [screen]);
  useEffect(() => () => texture.dispose(), [texture]);

  // Three objects are tweaked imperatively; read them through a ref (as in Monitor.tsx).
  const live = useRef(screen);
  useEffect(() => {
    live.current = screen;
  }, [screen]);
  useEffect(() => {
    const material = live.current;
    if (material.emissive.getHex() === 0) return;
    material.emissiveIntensity = hovered ? SCREEN_GLOW.hover : SCREEN_GLOW.idle;
    invalidate();
  }, [hovered, screen, invalidate]);

  return (
    <group {...handlers}>
      <Asset spec={ASSETS.laptop} {...LAYOUT.desk.laptop} materials={materials} />
    </group>
  );
}
