'use client';

import { useEffect, useRef } from 'react';
import { CREDITS, CREDITS_NOTE } from '@/lib/assets';
import styles from '../studio.module.css';

export const CREDITS_PANEL_ID = 'credits-panel';

interface CreditsPanelProps {
  onClose: () => void;
}

/** HTML side of the receipt on the desk: the 3D model credits. */
export function CreditsPanel({ onClose }: CreditsPanelProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Move focus into the panel so keyboard and screen-reader users land on the new content.
  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <section id={CREDITS_PANEL_ID} className={styles.panel} aria-labelledby="credits-heading">
      <p className={styles.eyebrow}>Receipt</p>
      <h2 id="credits-heading" ref={headingRef} tabIndex={-1} className={styles.panelTitle}>
        Made with
      </h2>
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
      <button type="button" className={styles.buttonGhost} onClick={onClose}>
        ← Back to the studio
      </button>
    </section>
  );
}
