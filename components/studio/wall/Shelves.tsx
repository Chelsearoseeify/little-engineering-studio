'use client';

import { RoundedBox } from '@react-three/drei';
import { LAYOUT, SHELF_THICKNESS } from '@/lib/layout';
import type { Materials } from '@/lib/materials';
import type { Vec3 } from '@/lib/math';
import { useClickable } from '../shared/useClickable';
import type { ItemProps } from './types';

type BookRole = 'fabric' | 'ceramic' | 'leaf' | 'lampShade' | 'plastic' | 'woodDark' | 'paper';

interface Book {
  width: number; // spine thickness
  height: number;
  role: BookRole;
  /** Lean angle (radians around z); leaning books rest on their neighbor. */
  lean?: number;
}

// Books borrow palette roles so they stay inside the scene's color set.
const UPRIGHT_BOOKS: Book[] = [
  { width: 0.032, height: 0.2, role: 'fabric' },
  { width: 0.026, height: 0.22, role: 'lampShade' },
  { width: 0.04, height: 0.18, role: 'plastic' },
  { width: 0.03, height: 0.21, role: 'leaf' },
  { width: 0.024, height: 0.19, role: 'ceramic' },
  { width: 0.036, height: 0.2, role: 'woodDark' },
  { width: 0.028, height: 0.17, role: 'lampShade', lean: 0.32 },
];

const STACKED_BOOKS: Book[] = [
  { width: 0.035, height: 0.24, role: 'woodDark' },
  { width: 0.03, height: 0.22, role: 'ceramic' },
  { width: 0.028, height: 0.2, role: 'paper' },
];

const BOOK_DEPTH = 0.14;

export function Shelves({ m, selectedBook, onSelectItem }: { m: Materials; selectedBook: number; onSelectItem: ItemProps['onSelectItem'] }) {
  const { x, ys, width, depth } = LAYOUT.wall.shelves;
  const back = LAYOUT.room.back;
  const z = back + depth / 2;

  return (
    <group position={[x, 0, z]}>
      {ys.map((y) => (
        <group key={y} position={[0, y, 0]}>
          <RoundedBox args={[width, SHELF_THICKNESS, depth]} radius={0.008} material={m.wood} castShadow receiveShadow />
          {/* Hidden-bracket look: two small blocks under the board */}
          {[-1, 1].map((side) => (
            <RoundedBox
              key={side}
              args={[0.03, 0.05, depth * 0.7]}
              radius={0.006}
              position={[side * (width / 2 - 0.08), -0.04, -depth * 0.15]}
              material={m.woodDark}
            />
          ))}
        </group>
      ))}
      {/* Top shelf: a row of upright books, the last one leaning */}
      <BookRow m={m} selectedBook={selectedBook} onSelectItem={onSelectItem} position={[-width / 2 + 0.05, ys[ys.length - 1] + SHELF_THICKNESS / 2, 0]} />
      {/* Lower shelf: a flat stack + a small vase */}
      <BookStack m={m} selectedBook={selectedBook} onSelectItem={onSelectItem} position={[-width / 2 + 0.16, ys[0] + SHELF_THICKNESS / 2, 0.005]} />
      <group position={[width / 2 - 0.12, ys[0] + SHELF_THICKNESS / 2, 0.01]}>
        <ReedDiffuser m={m} />
      </group>
    </group>
  );
}

/** Diffuser sizes (m): tapered glass body, short neck, oil fill height, reed length. */
const DIFFUSER = { bottom: 0.045, top: 0.035, height: 0.12, neckHeight: 0.02, oilLevel: 0.07, reedLength: 0.24, reedInside: 0.09 };

/**
 * Pink glass reed diffuser: see-through body (like the water bottle) with rose
 * oil inside, reeds dipping into it. Oil draws first, then the glass over it.
 */
function ReedDiffuser({ m }: { m: Materials }) {
  const { bottom, top, height, neckHeight, oilLevel, reedLength, reedInside } = DIFFUSER;
  // Radius of the tapered body at the oil surface.
  const oilTop = bottom + ((top - bottom) * oilLevel) / height;
  return (
    <group>
      <mesh position={[0, oilLevel / 2 + 0.002, 0]} material={m.diffuserOil} renderOrder={1}>
        <cylinderGeometry args={[oilTop - 0.003, bottom - 0.003, oilLevel, 24]} />
      </mesh>
      <mesh position={[0, height / 2, 0]} material={m.roseGlass} renderOrder={2}>
        <cylinderGeometry args={[top, bottom, height, 24]} />
      </mesh>
      <mesh position={[0, height + neckHeight / 2, 0]} material={m.roseGlass} renderOrder={2}>
        <cylinderGeometry args={[0.022, 0.03, neckHeight, 24]} />
      </mesh>
      {/* Reeds fan out from the neck; their lower part shows through the glass, in the oil */}
      {[-0.25, 0.1, 0.35].map((tilt, i) => (
        <group key={i} position={[0, height, 0]} rotation={[0, 0, -tilt]}>
          <mesh position={[0, reedLength / 2 - reedInside, 0]} material={m.woodDark}>
            <cylinderGeometry args={[0.003, 0.003, reedLength, 5]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

interface Placed {
  book: Book;
  position: Vec3;
  rotation: Vec3;
}

/**
 * Upright books side by side. A leaning book tilts back toward the row: its
 * top-left corner rests against the previous book, its base sits out from it.
 */
function placeRow(books: Book[]): Placed[] {
  let cursor = 0;
  return books.map((book) => {
    const lean = book.lean ?? 0;
    const { width: w, height: h } = book;
    if (!lean) {
      const placed: Placed = { book, position: [cursor + w / 2, h / 2, 0], rotation: [0, 0, 0] };
      cursor += w + 0.002;
      return placed;
    }
    // Rotated counter-clockwise by `lean`: leftmost point is the top-left corner
    // (touching the neighbor at x = cursor), lowest point the bottom-left corner (on the shelf).
    const sin = Math.sin(lean);
    const cos = Math.cos(lean);
    const x = cursor + (w / 2) * cos + (h / 2) * sin;
    const y = (w / 2) * sin + (h / 2) * cos;
    cursor += w * cos + h * sin;
    return { book, position: [x, y, 0], rotation: [0, 0, lean] };
  });
}

/** Books lying flat, each on the one below, with a slight twist. */
function placeStack(books: Book[]): Placed[] {
  let y = 0;
  return books.map((book, i) => {
    const cy = y + book.width / 2;
    y += book.width;
    return { book, position: [(i % 2) * 0.01, cy, 0], rotation: [0, (i - 1) * 0.08, 0] };
  });
}

const ROW = placeRow(UPRIGHT_BOOKS);
const STACK = placeStack(STACKED_BOOKS);

interface BookGroupProps {
  m: Materials;
  position: Vec3;
  selectedBook: number;
  onSelectItem: ItemProps['onSelectItem'];
}

/** Book indices (lib/content SHELF_BOOKS): the upright row first, then the stack. */
function BookRow({ m, position, selectedBook, onSelectItem }: BookGroupProps) {
  return (
    <group position={position}>
      {ROW.map((placed, i) => (
        <BookItem key={i} placed={placed} upright m={m} index={i} selected={selectedBook === i} onSelectItem={onSelectItem} />
      ))}
    </group>
  );
}

function BookStack({ m, position, selectedBook, onSelectItem }: BookGroupProps) {
  return (
    <group position={position}>
      {STACK.map((placed, i) => {
        const index = ROW.length + i;
        return (
          <BookItem
            key={i}
            placed={placed}
            upright={false}
            m={m}
            index={index}
            selected={selectedBook === index}
            onSelectItem={onSelectItem}
          />
        );
      })}
    </group>
  );
}

/** Hovered / open book: slides out toward the room, like pulling it off the shelf (about half its depth). */
const BOOK_PULL = 0.07;

function BookItem({ placed, upright, m, index, selected, onSelectItem }: ItemProps & { placed: Placed; upright: boolean }) {
  const { book, position, rotation } = placed;
  const { hovered, handlers } = useClickable(() => onSelectItem({ kind: 'book', index }));
  const active = hovered || selected;
  const pull = active ? BOOK_PULL : 0;
  return (
    <RoundedBox
      // Lying flat, the book's height becomes its length along x.
      args={upright ? [book.width, book.height, BOOK_DEPTH] : [book.height, book.width, BOOK_DEPTH + 0.01]}
      radius={0.004}
      position={[position[0], position[1], position[2] + pull]}
      rotation={rotation}
      material={m[book.role]}
      castShadow
      receiveShadow
      {...handlers}
    />
  );
}
