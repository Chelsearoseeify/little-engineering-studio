'use client';

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import dynamic from 'next/dynamic';
import { IconArrowRight } from '@tabler/icons-react';
import { PINBOARD_NOTES, SHELF_BOOKS, type Selection } from '@/lib/content';
import type { ViewId } from '@/lib/camera';
import { CreditsPanel } from './panels/CreditsPanel';
import { DetailPanel } from './panels/DetailPanel';
import { PROJECT_PANEL_ID, ProjectPanel } from './panels/ProjectPanel';
import { StudioNav, type NavDestination } from './StudioNav';
import { useReducedMotion } from './useReducedMotion';
import styles from './studio.module.css';

// three.js stays out of the server render and the initial bundle.
const StudioCanvas = dynamic(() => import('./StudioCanvas'), { ssr: false });

interface StudioProps {
  /** Server-rendered intro, overlaid on the scene. */
  children: ReactNode;
}

/**
 * Owns the shared state — the current view, plus which note/book is open —
 * and wires the ways to change it: clicking the 3D monitor, notes and books,
 * the top nav, the intro CTA, and Esc.
 * The 3D scene is an enhancement; every action has an HTML equivalent.
 */
export function Studio({ children }: StudioProps) {
  const [view, setView] = useState<ViewId>('overview');
  const [selection, setSelection] = useState<Selection>({ kind: 'note', index: 0 });
  const reducedMotion = useReducedMotion();
  const workButtonRef = useRef<HTMLButtonElement>(null);
  const previousView = useRef<ViewId>(view);
  /** Whatever had focus when we left the overview (CTA or nav button), to restore on return. */
  const returnFocusRef = useRef<HTMLElement | null>(null);

  // Leaving the overview: remember what had focus (CTA or nav button) so it can be
  // restored on return. Captured here, before panels move focus to their heading.
  const go = useCallback((next: ViewId) => {
    if (previousView.current === 'overview') {
      const active = document.activeElement;
      returnFocusRef.current = active instanceof HTMLElement && active !== document.body ? active : null;
    }
    setView(next);
  }, []);

  const openWork = useCallback(() => go('monitor'), [go]);
  const openCredits = useCallback(() => go('receipt'), [go]);
  const openItem = useCallback(
    (item: Selection) => {
      setSelection(item);
      go(item.kind === 'note' ? 'pinboard' : 'bookshelf');
    },
    [go],
  );
  const backToStudio = useCallback(() => setView('overview'), []);

  const navigate = useCallback(
    (target: NavDestination) => {
      if (target === view) return;
      if (target === 'pinboard') openItem({ kind: 'note', index: 0 });
      else if (target === 'bookshelf') openItem({ kind: 'book', index: 0 });
      else go(target);
    },
    [view, go, openItem],
  );

  // Return focus to the trigger when coming back to the overview. Done after
  // render: until then the intro is still `inert` and can't receive focus.
  useEffect(() => {
    if (view === 'overview' && previousView.current !== 'overview') {
      const target = returnFocusRef.current;
      (target?.isConnected ? target : workButtonRef.current)?.focus();
    }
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
        <StudioCanvas
          view={view}
          reducedMotion={reducedMotion}
          onSelectMonitor={openWork}
          onSelectReceipt={openCredits}
          selection={view === 'pinboard' || view === 'bookshelf' ? selection : null}
          onSelectItem={openItem}
        />
      </div>

      <StudioNav view={view} onNavigate={navigate} onHome={backToStudio} />

      <div className={styles.intro} inert={!isOverview}>
        {children}
        <div className={styles.explore}>
          <p className={styles.srOnly}>
            An illustrated 3D studio: a desk with a monitor, a pinboard and a bookshelf above it, by a window at night.
            Use the main navigation to explore it.
          </p>
          <button
            ref={workButtonRef}
            type="button"
            className={styles.buttonPrimary}
            onClick={openWork}
            aria-controls={PROJECT_PANEL_ID}
            aria-expanded={view === 'monitor'}
          >
            Explore my work <IconArrowRight size={18} stroke={2} aria-hidden="true" />
          </button>
        </div>
      </div>

      {view === 'monitor' && <ProjectPanel onClose={backToStudio} />}
      {view === 'receipt' && <CreditsPanel onClose={backToStudio} />}
      {view === 'pinboard' && (
        <DetailPanel
          eyebrow="Pinboard"
          title={PINBOARD_NOTES[selection.index].title}
          body={PINBOARD_NOTES[selection.index].body}
          items={PINBOARD_NOTES.map((n) => n.title)}
          selected={selection.index}
          onSelect={(index) => setSelection({ kind: 'note', index })}
          onClose={backToStudio}
        />
      )}
      {view === 'bookshelf' && (
        <DetailPanel
          eyebrow="Bookshelf"
          title={SHELF_BOOKS[selection.index].title}
          subtitle={SHELF_BOOKS[selection.index].author}
          body={SHELF_BOOKS[selection.index].note}
          items={SHELF_BOOKS.map((b) => b.title)}
          selected={selection.index}
          onSelect={(index) => setSelection({ kind: 'book', index })}
          onClose={backToStudio}
        />
      )}
    </div>
  );
}
