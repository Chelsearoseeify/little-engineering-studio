'use client';

import type { ViewId } from '@/lib/camera';
import styles from './studio.module.css';

export type NavDestination = 'monitor' | 'pinboard' | 'bookshelf' | 'receipt';

const LINKS: { view: NavDestination; label: string }[] = [
  { view: 'monitor', label: 'Work' },
  { view: 'pinboard', label: 'Pinboard' },
  { view: 'bookshelf', label: 'Bookshelf' },
  { view: 'receipt', label: 'Credits' },
];

interface StudioNavProps {
  view: ViewId;
  onNavigate: (view: NavDestination) => void;
  onHome: () => void;
}

/**
 * Persistent top bar: secondary destinations live here so the intro keeps a
 * single primary CTA. Stays usable in every view, so it doubles as a way to
 * hop between panels without going back to the overview first.
 */
export function StudioNav({ view, onNavigate, onHome }: StudioNavProps) {
  return (
    <header className={styles.navBar}>
      <button type="button" className={styles.navBrand} onClick={onHome} aria-current={view === 'overview' ? 'page' : undefined}>
        The little engineering studio<span className={styles.srOnly}>, back to the studio overview</span>
      </button>
      <nav aria-label="Main">
        <ul className={styles.navList}>
          {LINKS.map(({ view: target, label }) => (
            <li key={target}>
              <button
                type="button"
                className={styles.navLink}
                onClick={() => onNavigate(target)}
                aria-current={view === target ? 'page' : undefined}
              >
                {label}
              </button>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
