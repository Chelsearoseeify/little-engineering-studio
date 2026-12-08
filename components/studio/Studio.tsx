'use client';

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import dynamic from 'next/dynamic';
import { PINBOARD_NOTES, SHELF_BOOKS, type Selection } from '@/lib/content';
import type { ViewId } from '@/lib/camera';
import { CREDITS_PANEL_ID, CreditsPanel } from './panels/CreditsPanel';
import { DETAIL_PANEL_ID, DetailPanel } from './panels/DetailPanel';
import { PROJECT_PANEL_ID, ProjectPanel } from './panels/ProjectPanel';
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
 * the HTML buttons, and Esc.
 * The 3D scene is an enhancement; every action has an HTML equivalent.
 */
export function Studio({ children }: StudioProps) {
  const [view, setView] = useState<ViewId>('overview');
  const [selection, setSelection] = useState<Selection>({ kind: 'note', index: 0 });
  const reducedMotion = useReducedMotion();
  const workButtonRef = useRef<HTMLButtonElement>(null);
  const previousView = useRef<ViewId>(view);

  const openWork = useCallback(() => setView('monitor'), []);
  const openCredits = useCallback(() => setView('receipt'), []);
  const openItem = useCallback((item: Selection) => {
    setSelection(item);
    setView(item.kind === 'note' ? 'pinboard' : 'bookshelf');
  }, []);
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
        <StudioCanvas
          view={view}
          reducedMotion={reducedMotion}
          onSelectMonitor={openWork}
          onSelectReceipt={openCredits}
          selection={view === 'pinboard' || view === 'bookshelf' ? selection : null}
          onSelectItem={openItem}
        />
      </div>

      <div className={styles.intro} inert={!isOverview}>
        {children}
        <nav className={styles.explore} aria-label="Explore the studio">
          <p className={styles.srOnly}>
            An illustrated 3D studio: a desk with a monitor, a pinboard and a bookshelf above it, by a window at night.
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
          <button
            type="button"
            className={styles.buttonGhost}
            onClick={() => openItem({ kind: 'note', index: 0 })}
            aria-controls={DETAIL_PANEL_ID}
            aria-expanded={view === 'pinboard'}
          >
            Pinboard
          </button>
          <button
            type="button"
            className={styles.buttonGhost}
            onClick={() => openItem({ kind: 'book', index: 0 })}
            aria-controls={DETAIL_PANEL_ID}
            aria-expanded={view === 'bookshelf'}
          >
            Bookshelf
          </button>
          <button
            type="button"
            className={styles.buttonGhost}
            onClick={openCredits}
            aria-controls={CREDITS_PANEL_ID}
            aria-expanded={view === 'receipt'}
          >
            Credits
          </button>
          <p className={styles.hint} aria-hidden="true">
            …or click things in the room
          </p>
        </nav>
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
