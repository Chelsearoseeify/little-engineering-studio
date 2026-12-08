'use client';

import { CREDITS, CREDITS_NOTE } from '@/lib/assets';
import { Panel } from './Panel';
import styles from '../studio.module.css';

/** HTML side of the receipt on the desk: the 3D model credits. */
export function CreditsPanel({ onClose }: { onClose: () => void }) {
  return (
    <Panel eyebrow="Receipt" title="Made with" onClose={onClose}>
      <p className={styles.panelLead}>{CREDITS_NOTE}</p>
      <ul className={styles.creditList}>
        {CREDITS.map((c) => (
          <li key={c.source}>
            <a href={c.source} target="_blank" rel="noreferrer" className={styles.creditTitle}>
              {c.title}
            </a>
            <span className={styles.creditMeta}>
              {c.author} ·{' '}
              {c.licenseUrl ? (
                <a href={c.licenseUrl} target="_blank" rel="noreferrer license">
                  {c.licenseName}
                </a>
              ) : (
                c.licenseName
              )}
            </span>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
