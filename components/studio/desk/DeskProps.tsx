'use client';

import type { Materials } from '@/lib/materials';
import { Coaster } from './Coaster';
import { DeskMat } from './DeskMat';
import { Mouse } from './Mouse';
import { PenHolder } from './PenHolder';
import { WaterBottle } from './WaterBottle';

/**
 * Small lived-in props, built from primitives: a pen holder, a felt desk pad,
 * a mouse, a cork coaster under the mug and a glass water bottle. (The notepad is a model:
 * ASSETS.notepad, placed in Blockout.tsx.)
 * Positions live in LAYOUT.
 */
export function DeskProps({ m }: { m: Materials }) {
  return (
    <group>
      <PenHolder m={m} />
      <DeskMat m={m} />
      <Mouse m={m} />
      <Coaster m={m} />
      <WaterBottle m={m} />
    </group>
  );
}
