'use client';

import { JOURNEY, JOURNEY_CATEGORY_LABELS, findProject } from '@/lib/content';
import { Panel } from './Panel';
import styles from '../studio.module.css';

interface JourneyPanelProps {
  /** Contextual link to the project in Selected work, instead of repeating it here. */
  onOpenProject: () => void;
  onClose: () => void;
}

/** HTML side of the pinboard: the journey as a chronological timeline, newest first. */
export function JourneyPanel({ onOpenProject, onClose }: JourneyPanelProps) {
  return (
    <Panel eyebrow="My journey" title="How I got here" wide onClose={onClose}>
      <ol className={styles.timeline}>
        {JOURNEY.map((entry) => {
          const project = entry.projectId ? findProject(entry.projectId) : undefined;
          return (
            <li key={entry.id} className={styles.timelineItem} data-category={entry.category}>
              <p className={styles.cardMeta}>
                <span className={styles.tag} data-category={entry.category}>
                  {JOURNEY_CATEGORY_LABELS[entry.category]}
                </span>
                <span>{entry.period}</span>
              </p>
              <h3 className={styles.cardTitle}>{entry.title}</h3>
              {entry.place && <p className={styles.timelinePlace}>{entry.place}</p>}
              <p>{entry.description}</p>
              {(entry.links?.length || project) && (
                <p className={styles.timelineLinks}>
                  {entry.links?.map((l) => (
                    <a key={l.href} href={l.href} target="_blank" rel="noreferrer">
                      {l.label}
                    </a>
                  ))}
                  {project && (
                    <button type="button" className={styles.linkButton} onClick={onOpenProject}>
                      See the project in Selected work
                    </button>
                  )}
                </p>
              )}
            </li>
          );
        })}
      </ol>
    </Panel>
  );
}
