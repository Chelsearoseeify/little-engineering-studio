'use client';

import { useEffect, useRef } from 'react';
import styles from '../studio.module.css';

export const PROJECT_PANEL_ID = 'selected-work-panel';

interface ProjectPanelProps {
  onClose: () => void;
}

/**
 * Placeholder project. Real case studies arrive in Phase 4 as semantic HTML
 * pages; this panel only proves the 3D → HTML handoff.
 */
export function ProjectPanel({ onClose }: ProjectPanelProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Move focus into the panel so keyboard and screen-reader users land on the new content.
  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <section id={PROJECT_PANEL_ID} className={styles.panel} aria-labelledby="selected-work-heading">
      <p className={styles.eyebrow}>Selected work</p>
      <h2 id="selected-work-heading" ref={headingRef} tabIndex={-1} className={styles.panelTitle}>
        Design system migration
      </h2>
      <p className={styles.panelLead}>
        Placeholder case study. Context, constraints, my role, the architecture and the trade-offs will live here.
      </p>
      <dl className={styles.facts}>
        <div>
          <dt>Role</dt>
          <dd>Frontend lead</dd>
        </div>
        <div>
          <dt>Stack</dt>
          <dd>React · TypeScript · Storybook</dd>
        </div>
        <div>
          <dt>Impact</dt>
          <dd>To be written</dd>
        </div>
      </dl>
      <button type="button" className={styles.buttonGhost} onClick={onClose}>
        ← Back to the studio
      </button>
    </section>
  );
}
