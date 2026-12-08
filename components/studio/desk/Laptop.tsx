'use client';

import { useEffect, useMemo } from 'react';
import { Color } from 'three';
import { ASSETS } from '@/lib/assets';
import { LAYOUT } from '@/lib/layout';
import { Asset } from '../Asset';
import type { PartProps } from '../shared/partProps';
import { createLaptopScreenTexture } from './laptopScreen';

/** Screen glow: a touch dimmer than the monitor (Monitor.tsx), it's smaller and further back. */
const SCREEN_GLOW = 1.1;

/** Open laptop showing a design tool (laptopScreen.ts). Static: no hover, no slideshow. */
export function Laptop({ m }: PartProps) {
  const texture = useMemo(() => createLaptopScreenTexture(), []);
  const screen = useMemo(() => {
    const material = m.screen.clone();
    // Clay pass: the role material has no emissive, keep it that way.
    if (m.screen.emissive.getHex() !== 0) {
      material.emissive = new Color('#ffffff');
      material.emissiveMap = texture;
      material.emissiveIntensity = SCREEN_GLOW;
    }
    return material;
  }, [m.screen, texture]);
  const materials = useMemo(() => ({ ...m, screen }), [m, screen]);
  useEffect(() => () => screen.dispose(), [screen]);
  useEffect(() => () => texture.dispose(), [texture]);

  return <Asset spec={ASSETS.laptop} {...LAYOUT.desk.laptop} materials={materials} />;
}
