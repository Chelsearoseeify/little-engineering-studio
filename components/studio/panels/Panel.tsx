'use client';

import { useEffect, useId, useRef, type ReactNode } from 'react';
import { IconArrowLeft } from '@tabler/icons-react';
import styles from '../studio.module.css';

interface PanelProps {
  eyebrow: string;
  title: string;
  /** Wider variant for structured content (Work, Journey, Skills). */
  wide?: boolean;
  onClose: () => void;
  /** Between the title and the scrolling body, e.g. tabs. */
  header?: ReactNode;
  children: ReactNode;
}

/**
 * Shell shared by every section panel: eyebrow and the way back on one row,
 * focusable title, and a body that scrolls on its own. One panel per section, so content
 * reads the same whether it was opened from the room, the nav or a URL.
 */
export function Panel({ eyebrow, title, wide, onClose, header, children }: PanelProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const headingId = useId();

  // Move focus into the panel when it opens (not on every re-render, e.g. switching tabs).
  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <section className={wide ? `${styles.panel} ${styles.panelWide}` : styles.panel} aria-labelledby={headingId}>
      <div className={styles.panelTop}>
        <p className={styles.eyebrow}>{eyebrow}</p>
        <button type="button" className={`${styles.buttonGhost} ${styles.panelBack}`} onClick={onClose}>
          <IconArrowLeft size={14} stroke={2} aria-hidden="true" /> Back to the studio
        </button>
      </div>
      <h2 id={headingId} ref={headingRef} tabIndex={-1} className={styles.panelTitle}>
        {title}
      </h2>
      {header}
      <div className={styles.panelBody}>{children}</div>
    </section>
  );
}
