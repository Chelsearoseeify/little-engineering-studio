import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Studio } from '@/components/studio/Studio';
import { STATIC_SEGMENTS, routeFromSegments, routeTitle, routeToPath } from '@/lib/routes';
import styles from './page.module.css';

// The URL decides the whole tree (which panel is open), so there's no shared
// shell to prefetch. Moves inside the studio use pushState, not Next navigation,
// and every section is prerendered anyway.
export const instant = false;

/**
 * One page for every section (/, /work/current, /journey…): the studio is a
 * single scene, the URL only says which panel is open. Each section is
 * prerendered, so direct links and shares render the right panel on the server.
 */
export function generateStaticParams() {
  return STATIC_SEGMENTS.map((section) => ({ section }));
}

export async function generateMetadata({ params }: PageProps<'/[[...section]]'>): Promise<Metadata> {
  const route = routeFromSegments((await params).section);
  if (!route) return {};
  return { title: routeTitle(route), alternates: { canonical: routeToPath(route) } };
}

export default async function Home({ params }: PageProps<'/[[...section]]'>) {
  const route = routeFromSegments((await params).section);
  if (!route) notFound();

  return (
    <main>
      <Studio initialRoute={route}>
        <header className={styles.header}>
          <p className={styles.greeting}>Hey there! I’m Selene :)</p>
          <h1 className={styles.title}>Come in and have a look around.</h1>
          <p className={styles.lead}>
            I’m a software engineer who loves building intuitive experiences and making people’s lives a little easier.
            <br />
            I care about the details users notice and the architecture they never see.
          </p>
        </header>
        <footer className={styles.footer}>
          <p>Glad you stopped by</p>
        </footer>
        <Link href="/privacy" className={styles.privacyLink}>
          Privacy
        </Link>
      </Studio>
    </main>
  );
}
