'use client';

import type { Materials } from '@/lib/materials';
import { Coaster } from './Coaster';
import { DeskMat } from './DeskMat';
import { Mouse } from './Mouse';
import { PenCup } from './PenCup';
import { WaterBottle } from './WaterBottle';

/**
 * Small lived-in props, built from primitives: a pen cup, a felt desk pad,
 * a mouse, a cork coaster under the mug and a glass water bottle. (The notepad is a model:
 * ASSETS.notepad, placed in Blockout.tsx.)
 * Positions live in LAYOUT.
 */
export function DeskProps({ m }: { m: Materials }) {
  return (
    <group>
      <PenCup m={m} />
      <DeskMat m={m} />
      <Mouse m={m} />
      <Coaster m={m} />
      <WaterBottle m={m} />
    </group>
  );
}
