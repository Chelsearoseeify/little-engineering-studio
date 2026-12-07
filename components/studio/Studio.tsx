'use client';

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import dynamic from 'next/dynamic';
import type { ViewId } from '@/lib/views';
import { PROJECT_PANEL_ID, ProjectPanel } from './ProjectPanel';
import { useReducedMotion } from './useReducedMotion';
import styles from './studio.module.css';

// three.js stays out of the server render and the initial bundle.
const StudioCanvas = dynamic(() => import('./StudioCanvas'), { ssr: false });

interface StudioProps {
  /** Server-rendered intro, overlaid on the scene. */
  children: ReactNode;
}

/**
 * Owns the one piece of shared state — the current view — and wires the
 * three ways to change it: clicking the 3D monitor, the HTML buttons, and Esc.
 * The 3D scene is an enhancement; every action has an HTML equivalent.
 */
export function Studio({ children }: StudioProps) {
  const [view, setView] = useState<ViewId>('overview');
  const reducedMotion = useReducedMotion();
  const workButtonRef = useRef<HTMLButtonElement>(null);
  const previousView = useRef<ViewId>(view);

  const openWork = useCallback(() => setView('monitor'), []);
  const backToStudio = useCallback(() => setView('overview'), []);

  // Return focus to the trigger when coming back to the overview. Done after
  // render: until then the intro is still `inert` and can't receive focus.
  useEffect(() => {
    if (view === 'overview' && previousView.current !== 'overview') workButtonRef.current?.focus();
    previousView.current = view;
  }, [view]);

  useEffect(() => {
    if (view === 'overview') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') backToStudio();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [view, backToStudio]);

  const isOverview = view === 'overview';

  return (
    <div className={styles.stage} data-view={view}>
      <div className={styles.canvasLayer} aria-hidden="true">
        <StudioCanvas view={view} reducedMotion={reducedMotion} onSelectMonitor={openWork} />
      </div>

      <div className={styles.intro} inert={!isOverview}>
        {children}
        <nav className={styles.explore} aria-label="Explore the studio">
          <p className={styles.srOnly}>
            An illustrated 3D studio: a desk with a monitor, a desk lamp, a chair and a plant, by a window at night.
            Use these buttons to explore it.
          </p>
          <button
            ref={workButtonRef}
            type="button"
            className={styles.buttonPrimary}
            onClick={openWork}
            aria-controls={PROJECT_PANEL_ID}
            aria-expanded={view === 'monitor'}
          >
            Explore my work <span aria-hidden="true">→</span>
          </button>
          <p className={styles.hint} aria-hidden="true">
            …or click the monitor
          </p>
        </nav>
      </div>

      {view === 'monitor' && <ProjectPanel onClose={backToStudio} />}
    </div>
  );
}
