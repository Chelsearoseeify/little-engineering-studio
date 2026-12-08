import { Studio } from '@/components/studio/Studio';
import styles from './page.module.css';

export default function Home() {
  return (
    <main>
      <Studio>
        <header className={styles.header}>
          <p className={styles.greeting}>Hey there! I’m Selene :)</p>
          <h1 className={styles.title}>Come in and have a look around.</h1>
          <p className={styles.lead}>
            I’m a software engineer with a soft spot for thoughtful design and intuitive experiences. I
            care about the details users notice and the architecture they never see.
          </p>
        </header>
      </Studio>
    </main>
  );
}
