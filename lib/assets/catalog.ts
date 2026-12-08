import { deskAssets } from './desk';
import { floorAssets } from './floor';
import { spareAssets } from './spares';
import { windowAssets } from './window';

/** Every model by name, merged from the per-area files. */
export const ASSETS = { ...deskAssets, ...floorAssets, ...windowAssets, ...spareAssets } as const;
