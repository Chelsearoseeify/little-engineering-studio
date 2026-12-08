import { deskAssets } from './desk';
import { floorAssets } from './floor';
import { spareAssets } from './spares';
import { wallAssets } from './wall';
import { windowAssets } from './window';

/** Every model by name, merged from the per-area files. */
export const ASSETS = { ...deskAssets, ...floorAssets, ...windowAssets, ...wallAssets, ...spareAssets } as const;
