'use client';

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import dynamic from 'next/dynamic';
import { IconArrowRight } from '@tabler/icons-react';
import type { JourneyCategory, Selection } from '@/lib/content';
import type { ViewId } from '@/lib/camera';
import { DEFAULT_WORK_TAB, OVERVIEW, routeFromPath, routeTitle, routeToPath, type Route, type Section } from '@/lib/routes';
import { CreditsPanel } from './panels/CreditsPanel';
import { JourneyPanel } from './panels/JourneyPanel';
import { SkillsPanel } from './panels/SkillsPanel';
import { WorkPanel } from './panels/WorkPanel';
import { StudioLink, StudioNav } from './StudioNav';
import { useReducedMotion } from './useReducedMotion';
import styles from './studio.module.css';

// three.js stays out of the server render and the initial bundle.
const StudioCanvas = dynamic(() => import('./StudioCanvas'), { ssr: false });

/** Where the camera goes for each section. */
const CAMERA_VIEW: Record<Section, ViewId> = {
  overview: 'overview',
  work: 'monitor',
  journey: 'pinboard',
  skills: 'bookshelf',
  credits: 'receipt',
};

interface StudioProps {
  /** Resolved on the server from the URL, so direct links render the right panel straight away. */
  initialRoute: Route;
  /** Server-rendered intro, overlaid on the scene. */
  children: ReactNode;
}

/**
 * Owns the current route and wires every way to change it: objects in the
 * room, the top nav, the intro CTA, panel links, Esc, and browser back /
 * forward. Each change gets its own URL and history entry (pushState), so the
 * page never reloads and the 3D scene stays put.
 * The 3D scene is an enhancement; every route has an HTML way in.
 */
export function Studio({ initialRoute, children }: StudioProps) {
  const [route, setRoute] = useState<Route>(initialRoute);
  /** Journey timeline filter, set by the category notes on the pinboard. Cleared when leaving the journey. */
  const [journeyFilter, setJourneyFilter] = useState<JourneyCategory | null>(null);
  const reducedMotion = useReducedMotion();
  const workLinkRef = useRef<HTMLAnchorElement>(null);
  const previousSection = useRef<Section>(route.section);
  /** Whatever had focus when we left the overview (CTA or nav link), to restore on return. */
  const returnFocusRef = useRef<HTMLElement | null>(null);

  const go = useCallback((next: Route) => {
    // Leaving the overview: remember the trigger before panels move focus to their heading.
    if (previousSection.current === 'overview' && next.section !== 'overview') {
      const active = document.activeElement;
      returnFocusRef.current = active instanceof HTMLElement && active !== document.body ? active : null;
    }
    const path = routeToPath(next);
    if (path !== window.location.pathname) window.history.pushState(null, '', path);
    if (next.section !== 'journey') setJourneyFilter(null);
    setRoute(next);
  }, []);

  // Back / forward: the URL is the source of truth.
  useEffect(() => {
    const onPopState = () => {
      const next = routeFromPath(window.location.pathname) ?? OVERVIEW;
      if (next.section !== 'journey') setJourneyFilter(null);
      setRoute(next);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    document.title = routeTitle(route);
  }, [route]);

  const backToStudio = useCallback(() => go(OVERVIEW), [go]);
  // Nav: staying in the current section keeps its state (e.g. the open Work tab).
  const navigate = useCallback(
    (next: Route) => {
      if (next.section !== route.section) go(next);
    },
    [go, route.section],
  );

  // 3D entry points.
  const openCurrentWork = useCallback(() => go({ section: 'work', tab: 'current' }), [go]);
  const openSelectedWork = useCallback(() => go({ section: 'work', tab: 'selected' }), [go]);
  const openCredits = useCallback(() => go({ section: 'credits' }), [go]);
  // A category note filters the timeline to it; anything else on the board shows it all.
  const openItem = useCallback(
    (item: Selection) => {
      if (item.kind === 'note') {
        go({ section: 'journey' });
        setJourneyFilter(item.category ?? null);
      } else {
        go({ section: 'skills' });
      }
    },
    [go],
  );

  // Return focus to the trigger when coming back to the overview. Done after
  // render: until then the intro is still `inert` and can't receive focus.
  useEffect(() => {
    if (route.section === 'overview' && previousSection.current !== 'overview') {
      const target = returnFocusRef.current;
      (target?.isConnected ? target : workLinkRef.current)?.focus();
    }
    previousSection.current = route.section;
  }, [route.section]);

  useEffect(() => {
    if (route.section === 'overview') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') backToStudio();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [route.section, backToStudio]);

  const isOverview = route.section === 'overview';

  return (
    <div className={styles.stage} data-view={CAMERA_VIEW[route.section]}>
      <div className={styles.canvasLayer} aria-hidden="true">
        <StudioCanvas
          view={CAMERA_VIEW[route.section]}
          reducedMotion={reducedMotion}
          onSelectMonitor={openCurrentWork}
          onSelectLaptop={openSelectedWork}
          onSelectReceipt={openCredits}
          selection={null}
          onSelectItem={openItem}
        />
      </div>

      <StudioNav route={route} onNavigate={navigate} />

      <div className={styles.intro} inert={!isOverview}>
        {children}
        <div className={styles.explore}>
          <p className={styles.srOnly}>
            An illustrated 3D studio: a desk with a monitor and a laptop, a pinboard and a bookshelf above it, by a
            window at night. Use the main navigation to explore it.
          </p>
          <StudioLink
            ref={workLinkRef}
            route={{ section: 'work', tab: DEFAULT_WORK_TAB }}
            onNavigate={go}
            className={styles.buttonPrimary}
          >
            Explore my work <IconArrowRight size={18} stroke={2} aria-hidden="true" />
          </StudioLink>
        </div>
      </div>

      {route.section === 'work' && (
        <WorkPanel tab={route.tab} onTabChange={(tab) => go({ section: 'work', tab })} onClose={backToStudio} />
      )}
      {route.section === 'journey' && (
        <JourneyPanel
          filter={journeyFilter}
          onFilterChange={setJourneyFilter}
          onOpenProject={() => go({ section: 'work', tab: 'selected' })}
          onClose={backToStudio}
        />
      )}
      {route.section === 'skills' && <SkillsPanel onClose={backToStudio} />}
      {route.section === 'credits' && <CreditsPanel onClose={backToStudio} />}
    </div>
  );
}
