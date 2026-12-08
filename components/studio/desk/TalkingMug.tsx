'use client';

import { useCallback, useEffect, useRef, useState, type AnimationEvent, type ReactNode } from 'react';
import { Html } from '@react-three/drei';
import { MUG_QUIPS } from '@/lib/content';
import { LAYOUT } from '@/lib/layout';
import { useClickable } from '../shared/useClickable';
import styles from '../studio.module.css';
import { CUP } from './Coffee';

/** Every how many lines the steam also forms `{ }`. */
const BRACES_EVERY = 3;
/** How long a line stays up (ms). */
const SHOW_MS = 3400;
/** Bubble anchor above the cup (m): clears the steam. */
const BUBBLE_HEIGHT = 0.27;

/** Random order, every line once before any repeats, never the same line twice in a row. */
function useShuffleBag(lines: string[]) {
  const bag = useRef<string[]>([]);
  const last = useRef<string | null>(null);
  return useCallback(() => {
    if (bag.current.length === 0) {
      bag.current = [...lines].sort(() => Math.random() - 0.5);
      if (bag.current[bag.current.length - 1] === last.current) bag.current.reverse();
    }
    const next = bag.current.pop() ?? lines[0];
    last.current = next;
    return next;
  }, [lines]);
}

/**
 * Easter egg: click the mug and it says something, in a cartoon speech bubble.
 * Every few lines the steam forms `{ }` too (Coffee.tsx). Wraps the mug model, its
 * coffee and steam, so the whole cup is the target.
 * Not a section: no URL, no history. Esc or a click elsewhere closes it.
 */
export function TalkingMug({ children }: { children: (braces: number) => ReactNode }) {
  const nextLine = useShuffleBag(MUG_QUIPS);
  // `count` restarts the pop animation when a new line replaces the current one;
  // `leaving` plays the shrink, and the bubble unmounts when it ends.
  const [quip, setQuip] = useState<{ text: string; count: number; leaving: boolean } | null>(null);
  const close = useCallback(() => setQuip((q) => (q && !q.leaving ? { ...q, leaving: true } : q)), []);
  // Lines said so far, and the `{ }` trigger for the steam (bumped every BRACES_EVERY lines).
  const said = useRef(0);
  const [braces, setBraces] = useState(0);
  const { handlers } = useClickable(() => {
    said.current += 1;
    if (said.current % BRACES_EVERY === 0) setBraces((b) => b + 1);
    setQuip({ text: nextLine(), count: said.current, leaving: false });
  });

  const showing = quip !== null && !quip.leaving;
  useEffect(() => {
    if (!showing) return;
    const id = window.setTimeout(close, SHOW_MS);
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close();
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(id);
      window.removeEventListener('keydown', onKey);
    };
  }, [showing, quip?.count, close]);

  // The exit ended (keyframes "bubble-out", or "bubble-fade-out" with reduced motion): remove the bubble.
  const onAnimationEnd = (e: AnimationEvent<HTMLParagraphElement>) => {
    if (e.target === e.currentTarget && e.animationName.endsWith('-out')) setQuip(null);
  };

  const [x, y, z] = LAYOUT.desk.mug.position;
  return (
    <group {...handlers} onPointerMissed={close}>
      {children(braces)}
      {/* Always mounted, so screen readers hear each new line through the live region. */}
      <Html position={[x + CUP.offsetX, y + BUBBLE_HEIGHT, z]} zIndexRange={[1, 0]} className={styles.bubbleAnchor}>
        <div role="status" aria-live="polite">
          {quip && (
            <div className={styles.bubbleFloat}>
              <p key={quip.count} className={styles.bubble} data-leaving={quip.leaving || undefined} onAnimationEnd={onAnimationEnd}>
                {quip.text}
              </p>
            </div>
          )}
        </div>
      </Html>
    </group>
  );
}
