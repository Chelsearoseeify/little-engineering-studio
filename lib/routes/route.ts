/**
 * The site's information architecture as data: every place a visitor can be,
 * its URL and its title. The 3D room, the nav, the intro CTA and direct URLs
 * all resolve to a Route, so content never depends on how it was reached.
 */

export type WorkTab = 'current' | 'selected';

export type Route =
  | { section: 'overview' }
  | { section: 'work'; tab: WorkTab }
  | { section: 'journey' }
  | { section: 'skills' }
  | { section: 'credits' };

export type Section = Route['section'];

/** Work opened from the nav, the CTA or a bare /work URL. The monitor opens Current instead. */
export const DEFAULT_WORK_TAB: WorkTab = 'selected';

export const OVERVIEW: Route = { section: 'overview' };

export function routeToPath(route: Route): string {
  switch (route.section) {
    case 'overview':
      return '/';
    case 'work':
      return `/work/${route.tab}`;
    default:
      return `/${route.section}`;
  }
}

/** URL path segments → Route, or null for anything that isn't a page (→ 404). */
export function routeFromSegments(segments: readonly string[] | undefined): Route | null {
  const [first, second, ...rest] = segments ?? [];
  if (rest.length > 0) return null;
  if (first === undefined) return OVERVIEW;
  if (first === 'work') {
    if (second === undefined) return { section: 'work', tab: DEFAULT_WORK_TAB };
    return second === 'current' || second === 'selected' ? { section: 'work', tab: second } : null;
  }
  if (second !== undefined) return null;
  return first === 'journey' || first === 'skills' || first === 'credits' ? { section: first } : null;
}

export function routeFromPath(pathname: string): Route | null {
  return routeFromSegments(pathname.split('/').filter(Boolean));
}

/** Every URL that is prerendered at build time. */
export const STATIC_SEGMENTS: string[][] = [[], ['work'], ['work', 'current'], ['work', 'selected'], ['journey'], ['skills'], ['credits']];

export const SITE_TITLE = 'Selene — The Little Engineering Studio';

const SECTION_TITLES: Record<Exclude<Section, 'overview' | 'work'>, string> = {
  journey: 'My journey',
  skills: 'Skills & toolkit',
  credits: 'Credits',
};

const WORK_TAB_TITLES: Record<WorkTab, string> = {
  current: 'Current work',
  selected: 'Selected work',
};

/** Short page name, or null for the overview (which uses the site title as is). */
export function routeLabel(route: Route): string | null {
  if (route.section === 'overview') return null;
  if (route.section === 'work') return WORK_TAB_TITLES[route.tab];
  return SECTION_TITLES[route.section];
}

export function routeTitle(route: Route): string {
  const label = routeLabel(route);
  return label ? `${label} · ${SITE_TITLE}` : SITE_TITLE;
}
