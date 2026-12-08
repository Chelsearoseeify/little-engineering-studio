'use client';

import { useEffect, useRef } from 'react';
import styles from '../studio.module.css';

export const DETAIL_PANEL_ID = 'detail-panel';

interface DetailPanelProps {
  eyebrow: string;
  title: string;
  subtitle?: string;
  body: string;
  /** Labels of every item in this group (notes or books), to switch between them. */
  items: string[];
  selected: number;
  onSelect: (index: number) => void;
  onClose: () => void;
}

/**
 * HTML side of a pinboard note or shelf book: the item's content plus a list
 * of its siblings, so everything clickable in 3D is reachable by keyboard too.
 */
export function DetailPanel({ eyebrow, title, subtitle, body, items, selected, onSelect, onClose }: DetailPanelProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Move focus into the panel when it opens (not on every item switch: the list button keeps focus).
  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <section id={DETAIL_PANEL_ID} className={styles.panel} aria-labelledby="detail-heading">
      <p className={styles.eyebrow}>{eyebrow}</p>
      <h2 id="detail-heading" ref={headingRef} tabIndex={-1} className={styles.panelTitle} aria-live="polite">
        {title}
      </h2>
      {subtitle && <p className={styles.panelSubtitle}>{subtitle}</p>}
      <p className={styles.panelLead}>{body}</p>
      <ul className={styles.itemList}>
        {items.map((label, i) => (
          <li key={i}>
            <button
              type="button"
              className={styles.itemButton}
              aria-current={i === selected ? 'true' : undefined}
              onClick={() => onSelect(i)}
            >
              {label}
            </button>
          </li>
        ))}
      </ul>
      <button type="button" className={styles.buttonGhost} onClick={onClose}>
        ← Back to the studio
      </button>
    </section>
  );
}
