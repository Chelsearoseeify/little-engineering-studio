'use client';

import type { MouseEvent, ReactNode, Ref } from 'react';
import { DEFAULT_WORK_TAB, OVERVIEW, routeToPath, type Route } from '@/lib/routes';
import styles from './studio.module.css';

const LINKS: { route: Route; label: string }[] = [
  { route: { section: 'work', tab: DEFAULT_WORK_TAB }, label: 'Work' },
  { route: { section: 'journey' }, label: 'Journey' },
  { route: { section: 'skills' }, label: 'Skills' },
  { route: { section: 'credits' }, label: 'Credits' },
];

interface StudioNavProps {
  route: Route;
  onNavigate: (route: Route) => void;
}

/**
 * Persistent top bar: the conventional way to every section, so the room is
 * never required. Real links (each section has a URL); plain clicks are
 * handled in-app so the 3D scene stays loaded.
 */
export function StudioNav({ route, onNavigate }: StudioNavProps) {
  return (
    <header className={styles.navBar}>
      <StudioLink route={OVERVIEW} onNavigate={onNavigate} className={styles.navBrand} current={route.section === 'overview'}>
        The little engineering studio<span className={styles.srOnly}>, back to the studio overview</span>
      </StudioLink>
      <nav aria-label="Main">
        <ul className={styles.navList}>
          {LINKS.map((link) => (
            <li key={link.route.section}>
              <StudioLink route={link.route} onNavigate={onNavigate} className={styles.navLink} current={route.section === link.route.section}>
                {link.label}
              </StudioLink>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}

interface StudioLinkProps {
  route: Route;
  onNavigate: (route: Route) => void;
  className?: string;
  current?: boolean;
  ref?: Ref<HTMLAnchorElement>;
  children: ReactNode;
}

/** An <a> to a studio route: modified clicks (new tab, etc.) stay native, plain clicks navigate in-app. */
export function StudioLink({ route, onNavigate, className, current, ref, children }: StudioLinkProps) {
  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    onNavigate(route);
  };
  return (
    <a ref={ref} href={routeToPath(route)} className={className} onClick={onClick} aria-current={current ? 'page' : undefined}>
      {children}
    </a>
  );
}
