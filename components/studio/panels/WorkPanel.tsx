'use client';

import { useId, useRef, type KeyboardEvent } from 'react';
import { CURRENT_WORK, PROJECT_KIND_LABELS, SELECTED_WORK } from '@/lib/content';
import type { WorkTab } from '@/lib/routes';
import { Panel } from './Panel';
import styles from '../studio.module.css';

const TABS: { id: WorkTab; label: string; title: string }[] = [
  { id: 'current', label: 'Current work', title: 'What I’m doing now' },
  { id: 'selected', label: 'Selected work', title: 'What I’ve built' },
];

interface WorkPanelProps {
  tab: WorkTab;
  onTabChange: (tab: WorkTab) => void;
  onClose: () => void;
}

/**
 * One Work interface, two tabs. The monitor opens Current, the laptop / nav /
 * CTA open Selected; visitors switch freely. Each tab has its own URL, so the
 * tab change goes through the router (history entry) rather than local state.
 */
export function WorkPanel({ tab, onTabChange, onClose }: WorkPanelProps) {
  const baseId = useId();
  const tabRefs = useRef<Record<WorkTab, HTMLButtonElement | null>>({ current: null, selected: null });
  const active = TABS.find((t) => t.id === tab) ?? TABS[0];

  // WAI-ARIA tabs, automatic activation: arrows / Home / End move focus and select.
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const index = TABS.findIndex((t) => t.id === tab);
    const next =
      e.key === 'ArrowRight' ? (index + 1) % TABS.length
      : e.key === 'ArrowLeft' ? (index - 1 + TABS.length) % TABS.length
      : e.key === 'Home' ? 0
      : e.key === 'End' ? TABS.length - 1
      : null;
    if (next === null) return;
    e.preventDefault();
    onTabChange(TABS[next].id);
    tabRefs.current[TABS[next].id]?.focus();
  };

  const tabs = (
    <div role="tablist" aria-label="Work" className={styles.tabs} onKeyDown={onKeyDown}>
      {TABS.map((t) => (
        <button
          key={t.id}
          ref={(el) => {
            tabRefs.current[t.id] = el;
          }}
          type="button"
          role="tab"
          id={`${baseId}-tab-${t.id}`}
          aria-selected={t.id === tab}
          aria-controls={`${baseId}-panel-${t.id}`}
          tabIndex={t.id === tab ? 0 : -1}
          className={styles.tab}
          onClick={() => onTabChange(t.id)}
        >
          {t.label}
        </button>
      ))}
    </div>
  );

  return (
    <Panel eyebrow="Work" title={active.title} wide onClose={onClose} header={tabs}>
      {TABS.map((t) => (
        <div
          key={t.id}
          role="tabpanel"
          id={`${baseId}-panel-${t.id}`}
          aria-labelledby={`${baseId}-tab-${t.id}`}
          hidden={t.id !== tab}
          tabIndex={0}
          className={styles.tabPanel}
        >
          {t.id === 'current' ? <CurrentWorkTab /> : <SelectedWorkTab />}
        </div>
      ))}
    </Panel>
  );
}

function CurrentWorkTab() {
  const w = CURRENT_WORK;
  return (
    <>
      <dl className={styles.facts}>
        <div>
          <dt>Company</dt>
          <dd>
            <a href={w.companyUrl} target="_blank" rel="noreferrer" className={styles.inlineLink}>
              {w.company}
            </a>
          </dd>
        </div>
        <div>
          <dt>Role</dt>
          <dd>{w.role}</dd>
        </div>
        <div>
          <dt>Since</dt>
          <dd>{w.period}</dd>
        </div>
      </dl>
      <p className={styles.panelLead}>{w.summary}</p>

      <h3 className={styles.panelHeading}>What I work on</h3>
      <ul className={styles.cardList}>
        {w.projects.map((p) => (
          <li key={p.name} className={styles.card}>
            <p className={styles.cardMeta}>{p.period}</p>
            <h4 className={styles.cardTitle}>{p.name}</h4>
            <p>{p.description}</p>
            <ul className={styles.bulletList}>
              {p.highlights.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>
            {p.link && (
              <p>
                <a href={p.link.href} target="_blank" rel="noreferrer" className={styles.inlineLink}>
                  {p.link.label}
                </a>
              </p>
            )}
          </li>
        ))}
      </ul>

      <h3 className={styles.panelHeading}>About {w.company}</h3>
      <p className={styles.panelLead}>{w.about}</p>
      <dl className={styles.productList}>
        {w.products.map((p) => (
          <div key={p.name}>
            <dt className={styles.cardTitle}>{p.name}</dt>
            <dd>{p.description}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}

function SelectedWorkTab() {
  return (
    <ul className={styles.cardList}>
      {SELECTED_WORK.map((p) => (
        <li key={p.id} id={`project-${p.id}`} className={styles.card}>
          <p className={styles.cardMeta}>
            <span className={styles.tag}>{PROJECT_KIND_LABELS[p.kind]}</span>
            {p.period && <span>{p.period}</span>}
          </p>
          <h3 className={styles.cardTitle}>{p.title}</h3>
          <p>{p.summary}</p>
          {p.highlights && (
            <ul className={styles.bulletList}>
              {p.highlights.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>
          )}
          {p.stack.length > 0 && <p className={styles.cardStack}>{p.stack.join(' · ')}</p>}
          {(p.links?.repo || p.links?.live) && (
            <p className={styles.cardLinks}>
              {p.links.live && (
                <a href={p.links.live} target="_blank" rel="noreferrer" className={styles.inlineLink}>
                  Visit<span className={styles.srOnly}> {p.title}</span>
                </a>
              )}
              {p.links.repo && (
                <a href={p.links.repo} target="_blank" rel="noreferrer" className={styles.inlineLink}>
                  Code on GitHub<span className={styles.srOnly}> for {p.title}</span>
                </a>
              )}
            </p>
          )}
        </li>
      ))}
    </ul>
  );
}
