'use client';

import { SKILL_CATEGORIES } from '@/lib/content';
import { Panel } from './Panel';
import styles from '../studio.module.css';

/** HTML side of the bookshelf. Presentation still to be designed: a plain list of categories for now. */
export function SkillsPanel({ onClose }: { onClose: () => void }) {
  return (
    <Panel eyebrow="Skills & toolkit" title="What I know" onClose={onClose}>
      <ul className={styles.cardList}>
        {SKILL_CATEGORIES.map((c) => (
          <li key={c.id} className={styles.card}>
            <h3 className={styles.cardTitle}>{c.title}</h3>
            <p>{c.description}</p>
            {c.tools.length > 0 && <p className={styles.cardStack}>{c.tools.join(' · ')}</p>}
          </li>
        ))}
      </ul>
    </Panel>
  );
}
