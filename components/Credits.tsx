import { ASSETS, type AssetSpec } from '@/lib/assets';
import styles from './Credits.module.css';

interface Credit {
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

/**
 * Attribution required by the models' Creative Commons licenses (BY / BY-SA):
 * title, author, source, license, and a note that they were modified.
 */
export function Credits() {
  const credits = collectCredits();
  return (
    <footer className={styles.footer}>
      <details className={styles.details}>
        <summary className={styles.summary}>3D model credits</summary>
        <p className={styles.note}>
          The studio uses these 3D models under Creative Commons licenses. All were modified: optimized, simplified,
          re-colored and, for some, split into parts. Everything else in the room is built in code.
        </p>
        <ul className={styles.list}>
          {credits.map((c) => (
            <li key={c.source}>
              <a href={c.source} target="_blank" rel="noreferrer">
                {c.title}
              </a>{' '}
              by {c.author} —{' '}
              {c.licenseUrl ? (
                <a href={c.licenseUrl} target="_blank" rel="noreferrer license">
                  {c.licenseName}
                </a>
              ) : (
                c.licenseName
              )}
            </li>
          ))}
        </ul>
      </details>
    </footer>
  );
}
