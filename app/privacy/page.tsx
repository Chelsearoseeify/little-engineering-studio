import type { Metadata } from 'next';
import Link from 'next/link';
import { SITE_TITLE } from '@/lib/routes';
import styles from './page.module.css';

export const metadata: Metadata = {
  title: `Privacy policy · ${SITE_TITLE}`,
  alternates: { canonical: '/privacy' },
};

const CONTROLLER_NAME = 'Selene Malosso';
const CONTROLLER_EMAIL = 'selene.malosso@gmail.com';
const LAST_UPDATED = '11 December 2026';

/**
 * GDPR information notice (art. 13). The site sets no cookies, runs no analytics
 * and self-hosts its fonts, so the only personal data is the hosting provider's
 * request logs. Update this page if analytics, forms or embeds are ever added.
 */
export default function PrivacyPage() {
  return (
    <main className={styles.page}>
      <article className={styles.article}>
        <Link href="/" className={styles.back}>
          ← Back to the studio
        </Link>

        <header className={styles.header}>
          <h1 className={styles.title}>Privacy policy</h1>
          <p className={styles.meta}>Last updated: {LAST_UPDATED}</p>
        </header>

        <p>
          This is my personal portfolio. It has no contact forms, no analytics, no ads and sets no cookies. This page
          explains the little personal data that is still processed when you visit, as required by the EU General Data
          Protection Regulation (GDPR).
        </p>

        <section className={styles.section}>
          <h2>Who is responsible</h2>
          <p>
            The data controller is {CONTROLLER_NAME}, a private individual based in Italy. For any privacy question or
            request, write to <a href={`mailto:${CONTROLLER_EMAIL}`}>{CONTROLLER_EMAIL}</a>.
          </p>
        </section>

        <section className={styles.section}>
          <h2>What data is processed</h2>
          <p>
            When you open the site, your browser sends a request to the server, as it does for any website. The hosting
            provider automatically records technical information about each request in its logs:
          </p>
          <ul>
            <li>your IP address;</li>
            <li>date and time of the request and the page requested;</li>
            <li>browser and operating system (user agent) and the referring page, if any.</li>
          </ul>
          <p>
            I don’t use this data to identify you, build profiles or track you across visits, and I don’t combine it with
            other sources.
          </p>
        </section>

        <section className={styles.section}>
          <h2>Why, and on what legal basis</h2>
          <p>
            The logs are needed to deliver the site, keep it secure and protect it from abuse (for example denial of
            service attacks). The legal basis is my legitimate interest in running a secure, working website (Art.
            6(1)(f) GDPR).
          </p>
        </section>

        <section className={styles.section}>
          <h2>Hosting provider</h2>
          <p>
            The site is hosted by Vercel Inc. (USA), which processes the
            logs on my behalf as a data processor. Data may be transferred to the United States: Vercel is certified
            under the EU-U.S. Data Privacy Framework, which the European Commission considers to provide an adequate
            level of protection. See{' '}
            <a href="https://vercel.com/legal/privacy-policy" target="_blank" rel="noopener noreferrer">
              Vercel’s privacy policy
            </a>{' '}
            for details.
          </p>
        </section>

        <section className={styles.section}>
          <h2>How long it is kept</h2>
          <p>
            Request logs are kept only for the short period defined by Vercel’s log retention policy and are then
            deleted automatically.
          </p>
        </section>

        <section className={styles.section}>
          <h2>Cookies, fonts and third parties</h2>
          <p>
            The site doesn’t set cookies or use local storage, and it doesn’t embed third-party content such as videos,
            maps or social widgets. Fonts are served from this site’s own server, so loading a page doesn’t contact
            Google or any other font provider.
          </p>
          <p>
            Some pages link to external sites (for example GitHub or projects I worked on). If you follow those links,
            the privacy policy of the site you land on applies.
          </p>
        </section>

        <section className={styles.section}>
          <h2>Your rights</h2>
          <p>
            Under the GDPR you can ask for access to your personal data, its rectification or erasure, the restriction of
            its processing, and you can object to the processing (Articles 15–21). Because the logs don’t contain your
            name, I may need some information from you (such as your IP address and the time of your visit) to find
            them.
          </p>
          <p>
            You also have the right to lodge a complaint with a supervisory authority. In Italy that is the{' '}
            <a href="https://www.garanteprivacy.it" target="_blank" rel="noopener noreferrer">
              Garante per la protezione dei dati personali
            </a>
            , or the authority of the EU country where you live or work.
          </p>
        </section>

        <section className={styles.section}>
          <h2>Changes</h2>
          <p>
            If the site starts processing data differently, I’ll update this page and the date at the top.
          </p>
        </section>
      </article>
    </main>
  );
}
