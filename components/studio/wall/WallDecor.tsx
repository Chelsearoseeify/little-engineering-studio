'use client';

import type { Selection } from '@/lib/content';
import type { Materials } from '@/lib/materials';
import { Pinboard } from './Pinboard';
import { Poster } from './Poster';
import { Shelves } from './Shelves';
import { StringLights } from './StringLights';

/**
 * Back-wall decor above the desk, built from primitives: string lights,
 * floating shelves with books, and a pinboard. Positions live in LAYOUT;
 * the string lights' glow lights live in Lighting.tsx.
 *
 * Notes and books are clickable: hover lifts a note / slides a book out,
 * click opens it (camera moves to the pinboard / bookshelf view, HTML panel
 * shows its content — see lib/content). The open item stays lifted.
 */
interface WallDecorProps {
  m: Materials;
  selection: Selection | null;
  onSelectItem: (item: Selection) => void;
}

export function WallDecor({ m, selection, onSelectItem }: WallDecorProps) {
  const selectedNote = selection?.kind === 'note' ? selection.index : -1;
  const selectedBook = selection?.kind === 'book' ? selection.index : -1;
  return (
    <group>
      <StringLights m={m} />
      <Shelves m={m} selectedBook={selectedBook} onSelectItem={onSelectItem} />
      <Pinboard m={m} selectedNote={selectedNote} onSelectItem={onSelectItem} />
      <Poster m={m} />
    </group>
  );
}
