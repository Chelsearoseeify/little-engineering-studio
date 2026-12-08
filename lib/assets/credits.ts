import { ASSETS } from './catalog';
import type { AssetSpec } from './spec';

export interface Credit {
  title: string;
  author: string;
  source: string;
  licenseName: string;
  licenseUrl?: string;
}

/** "CC BY 4.0 (http://…)" → name + URL. */
function parseLicense(license: string): { licenseName: string; licenseUrl?: string } {
  const match = license.match(/^(.*?)\s*\((https?:\/\/[^)]+)\)\s*$/);
  return match ? { licenseName: match[1], licenseUrl: match[2] } : { licenseName: license };
}

/**
 * Every model file shipped in public/models, one entry per source (models split
 * into several files, or used twice, share one credit). Includes models kept in
 * the repo but not shown in the scene: their files are still served.
 */
function collectCredits(): Credit[] {
  const bySource = new Map<string, Credit>();
  for (const spec of Object.values(ASSETS) as AssetSpec[]) {
    const { title, author, source, license } = spec.credit;
    if (!bySource.has(source)) bySource.set(source, { title, author, source, ...parseLicense(license) });
  }
  return [...bySource.values()].sort((a, b) => a.title.localeCompare(b.title));
}

/** Attribution required by the models' Creative Commons licenses (BY / BY-SA). Shown in the notepad panel. */
export const CREDITS: readonly Credit[] = collectCredits();

export const CREDITS_NOTE =
  'The studio uses these 3D models under Creative Commons licenses. All were modified: optimized, simplified, re-colored and, for some, split into parts. Everything else in the room is built in code.';
