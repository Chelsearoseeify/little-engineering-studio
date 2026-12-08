import { Credits } from '@/components/Credits';
import { Studio } from '@/components/studio/Studio';
import styles from './page.module.css';

export default function Home() {
  return (
    <main>
      <Studio>
        <header className={styles.header}>
          <p className={styles.greeting}>Hi, I’m Selene</p>
          <h1 className={styles.title}>
            Frontend engineer who loves building thoughtful, scalable and <em>delightful</em> products.
          </h1>
          <p className={styles.lead}>
            I turn complex requirements into maintainable frontends, with a focus on user experience, quality and
            long-term impact.
          </p>
        </header>
      </Studio>
      <Credits />
    </main>
  );
}
