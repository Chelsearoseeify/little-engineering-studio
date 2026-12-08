'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useThree } from '@react-three/fiber';
import { CanvasTexture, Color, type Material } from 'three';
import { Html, RoundedBox } from '@react-three/drei';
import { SKILL_CATEGORIES } from '@/lib/content';
import { LAYOUT, SHELF_THICKNESS } from '@/lib/layout';
import type { Materials } from '@/lib/materials';
import type { Vec3 } from '@/lib/math';
import { useClickable } from '../shared/useClickable';
import styles from '../studio.module.css';
import { drawShelfLabel } from './shelfLabel';
import type { ItemProps } from './types';

type BookRole = 'fabric' | 'ceramic' | 'leaf' | 'lampShade' | 'plastic' | 'woodDark';

interface Book {
  /** The technology on the spine (lib/content/skills.ts). */
  title: string;
  /** Its Skills category id. */
  category: string;
  width: number; // spine thickness
  height: number;
  role: BookRole;
  /** Index into SHADES: a lighter or darker tone of the role color. */
  shade: number;
  /** Lean angle (radians around z); leaning books rest on their neighbor. */
  lean?: number;
}

// Books borrow palette roles so they stay inside the scene's color set, mixed
// like a real shelf. Categories are told apart by space and bookends, not color.
const ROLES: BookRole[] = ['lampShade', 'leaf', 'ceramic', 'fabric', 'plastic', 'woodDark'];

/** Tones of a role color, as HSL offsets: lighter and darker, a touch warmer or cooler. */
const SHADES: { h: number; s: number; l: number }[] = [
  { h: 0, s: 0, l: 0 },
  { h: 0.015, s: -0.06, l: 0.07 },
  { h: -0.02, s: 0.05, l: -0.08 },
  { h: 0.01, s: 0.08, l: -0.03 },
  { h: -0.012, s: -0.08, l: 0.04 },
];

/** Stable 0..1 values per title, so every book keeps its size between visits. */
function hash(text: string, salt: number): number {
  let h = 2166136261 ^ salt;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return ((h >>> 0) % 1000) / 1000;
}

/** One book per tool: thin paperbacks (1.4 to 2.2 cm), 16 to 23 cm tall. */
function booksFor(categoryId: string): Book[] {
  const category = SKILL_CATEGORIES.find((c) => c.id === categoryId);
  const books: Book[] = [];
  for (const title of category?.tools ?? []) {
    const previous = books[books.length - 1];
    // Color from the title, never the same role as the book before it.
    let role = ROLES[Math.floor(hash(title, 3) * ROLES.length)];
    if (role === previous?.role) role = ROLES[(ROLES.indexOf(role) + 2) % ROLES.length];
    books.push({
      title,
      category: categoryId,
      width: 0.014 + Math.round(hash(title, 1) * 4) * 0.002,
      height: 0.16 + hash(title, 2) * 0.07,
      role,
      shade: Math.floor(hash(title, 4) * SHADES.length),
    });
  }
  return books;
}

type RowItem = Book | 'bookend';

/** Upright books, a bookend between categories; the last book of the row leans. */
function uprightRow(categoryIds: string[]): RowItem[] {
  const items: RowItem[] = [];
  categoryIds.forEach((id, i) => {
    if (i > 0) items.push('bookend');
    items.push(...booksFor(id));
  });
  const last = items[items.length - 1];
  if (last !== 'bookend') items[items.length - 1] = { ...last, lean: 0.32 };
  return items;
}

/** Wood block between categories, like the shelf: width, height, depth (m), and the space on each side of it. */
const BOOKEND = { width: 0.016, height: 0.11, depth: 0.13, space: 0.028 };
const BOOK_DEPTH = 0.14;

// Top shelf: languages and architecture standing, workflow tools in a stack.
// Bottom shelf: design systems and quality standing, then the pothos and the diffuser.
const TOP_ROW = uprightRow(['languages', 'architecture']);
const BOTTOM_ROW = uprightRow(['design-systems', 'quality']);
const TOP_STACK = booksFor('workflow');
/** Stack center, from the shelf's center (m). */
const TOP_STACK_X = 0.43;
/** Where the upright rows start, from the shelf's center (m): 3 cm in from the left end. */
const ROW_START = -LAYOUT.wall.shelves.width / 2 + 0.03;

/** Shelf tag size (m): hangs a little below the board's 3 cm front edge. */
const TAG = { height: 0.036, maxWidth: 0.2, drop: 0.008 };

interface Tag {
  text: string;
  /** Center along the shelf, from the shelf's center (m). */
  x: number;
  width: number;
}

const labelOf = (id: string) => SKILL_CATEGORIES.find((c) => c.id === id)?.shelfLabel ?? id;

/** One tag per category in a row, centered under its books. `offset` = the row's start, from the shelf center. */
function rowTags(row: PlacedRow, offset: number): Tag[] {
  const spans = new Map<string, [number, number]>();
  for (const { book, position } of row.books) {
    const [from, to] = spans.get(book.category) ?? [Infinity, -Infinity];
    spans.set(book.category, [Math.min(from, position[0] - book.width / 2), Math.max(to, position[0] + book.width / 2)]);
  }
  return [...spans].map(([id, [from, to]]) => ({
    text: labelOf(id),
    x: offset + (from + to) / 2,
    width: Math.min(TAG.maxWidth, (to - from) * 0.8),
  }));
}

type MaterialFor = (book: Book) => Material;

/** A tinted copy of each role material per shade, disposed with the shelves. */
function useBookMaterials(m: Materials): MaterialFor {
  const tones = useMemo(() => {
    const map = new Map<string, Material>();
    for (const role of ROLES) {
      SHADES.forEach((tone, shade) => {
        const material = m[role].clone();
        // Cream is near white: lighter tones would clip, so its range sits lower.
        const base = role === 'plastic' ? -0.08 : 0;
        if ('color' in material && material.color instanceof Color) material.color.offsetHSL(tone.h, tone.s, tone.l + base);
        map.set(`${role}:${shade}`, material);
      });
    }
    return map;
  }, [m]);
  useEffect(() => () => tones.forEach((material) => material.dispose()), [tones]);
  return useCallback((book: Book) => tones.get(`${book.role}:${book.shade}`) ?? m[book.role], [tones, m]);
}

export function Shelves({ m, selectedBook, onSelectItem }: { m: Materials; selectedBook: number; onSelectItem: ItemProps['onSelectItem'] }) {
  const { x, ys, width, depth } = LAYOUT.wall.shelves;
  const back = LAYOUT.room.back;
  const z = back + depth / 2;
  const materialFor = useBookMaterials(m);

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
      {/* One book per tool in Skills. Indices run top row, bottom row, then the stack. */}
      <BookRow row={TOP_PLACED} first={0} m={m} materialFor={materialFor} selectedBook={selectedBook} onSelectItem={onSelectItem} position={[ROW_START, ys[ys.length - 1] + SHELF_THICKNESS / 2, 0]} />
      <BookRow row={BOTTOM_PLACED} first={TOP_PLACED.books.length} m={m} materialFor={materialFor} selectedBook={selectedBook} onSelectItem={onSelectItem} position={[ROW_START, ys[0] + SHELF_THICKNESS / 2, 0]} />
      <BookStack
        first={TOP_PLACED.books.length + BOTTOM_PLACED.books.length}
        m={m}
        materialFor={materialFor}
        selectedBook={selectedBook}
        onSelectItem={onSelectItem}
        position={[TOP_STACK_X, ys[ys.length - 1] + SHELF_THICKNESS / 2, 0.005]}
      />
      {/* Category tags on the boards' front edge, under each group */}
      {[
        { y: ys[ys.length - 1], tags: [...rowTags(TOP_PLACED, ROW_START), { text: labelOf('workflow'), x: TOP_STACK_X, width: 0.15 }] },
        { y: ys[0], tags: rowTags(BOTTOM_PLACED, ROW_START) },
      ].flatMap(({ y, tags }) =>
        tags.map((tag) => (
          <ShelfTag key={tag.text} tag={tag} position={[tag.x, y - TAG.drop, depth / 2 + 0.001]} />
        )),
      )}
      <group position={[width / 2 - 0.08, ys[0] + SHELF_THICKNESS / 2, 0.01]}>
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
 * Upright books side by side, bookends between categories. A leaning book
 * tilts back toward the row: its top-left corner rests against the previous
 * book, its base sits out from it.
 */
interface PlacedRow {
  books: Placed[];
  /** Bookend centers along the row (m). */
  bookends: number[];
}

function placeRow(items: RowItem[]): PlacedRow {
  let cursor = 0;
  const books: Placed[] = [];
  const bookends: number[] = [];
  for (const book of items) {
    if (book === 'bookend') {
      bookends.push(cursor + BOOKEND.space + BOOKEND.width / 2);
      cursor += BOOKEND.width + 2 * BOOKEND.space;
      continue;
    }
    const lean = book.lean ?? 0;
    const { width: w, height: h } = book;
    if (!lean) {
      books.push({ book, position: [cursor + w / 2, h / 2, 0], rotation: [0, 0, 0] });
      cursor += w + 0.002;
      continue;
    }
    // Rotated counter-clockwise by `lean`: leftmost point is the top-left corner
    // (touching the neighbor at x = cursor), lowest point the bottom-left corner (on the shelf).
    const sin = Math.sin(lean);
    const cos = Math.cos(lean);
    const x = cursor + (w / 2) * cos + (h / 2) * sin;
    const y = (w / 2) * sin + (h / 2) * cos;
    cursor += w * cos + h * sin;
    books.push({ book, position: [x, y, 0], rotation: [0, 0, lean] });
  }
  return { books, bookends };
}

/** Books lying flat, each on the one below, with a slight twist. */
function placeStack(books: Book[]): Placed[] {
  let y = 0;
  return books.map((book, i) => {
    const cy = y + book.width / 2;
    y += book.width;
    // Alternating small offset and twist, like a pile put down by hand.
    return { book, position: [(i % 2) * 0.01, cy, 0], rotation: [0, ((i % 3) - 1) * 0.06, 0] };
  });
}

const TOP_PLACED = placeRow(TOP_ROW);
const BOTTOM_PLACED = placeRow(BOTTOM_ROW);
const STACK_PLACED = placeStack(TOP_STACK);

interface BookGroupProps {
  m: Materials;
  materialFor: MaterialFor;
  position: Vec3;
  /** Index of this group's first book. */
  first: number;
  selectedBook: number;
  onSelectItem: ItemProps['onSelectItem'];
}

function BookRow({ row, first, m, materialFor, position, selectedBook, onSelectItem }: BookGroupProps & { row: PlacedRow }) {
  const { books, bookends } = row;
  return (
    <group position={position}>
      {bookends.map((bx) => (
        <RoundedBox
          key={bx}
          args={[BOOKEND.width, BOOKEND.height, BOOKEND.depth]}
          radius={0.003}
          position={[bx, BOOKEND.height / 2, 0]}
          material={m.wood}
          castShadow
          receiveShadow
        />
      ))}
      {books.map((placed, i) => (
        <BookItem
          key={placed.book.title}
          placed={placed}
          upright
          m={m}
          material={materialFor(placed.book)}
          index={first + i}
          selected={selectedBook === first + i}
          onSelectItem={onSelectItem}
        />
      ))}
    </group>
  );
}

function BookStack({ first, m, materialFor, position, selectedBook, onSelectItem }: BookGroupProps) {
  return (
    <group position={position}>
      {STACK_PLACED.map((placed, i) => (
        <BookItem
          key={placed.book.title}
          placed={placed}
          upright={false}
          m={m}
          material={materialFor(placed.book)}
          index={first + i}
          selected={selectedBook === first + i}
          onSelectItem={onSelectItem}
        />
      ))}
    </group>
  );
}

/** Hovered / open book: slides out toward the room, like pulling it off the shelf (about half its depth). */
const BOOK_PULL = 0.07;

function BookItem({ placed, upright, material, index, selected, onSelectItem }: ItemProps & { placed: Placed; upright: boolean; material: Material }) {
  const { book, position, rotation } = placed;
  const { hovered, handlers } = useClickable(() => onSelectItem({ kind: 'book', index }));
  const active = hovered || selected;
  const pull = active ? BOOK_PULL : 0;
  const [px, py, pz] = position;
  return (
    <group position={[px, py, pz + pull]}>
      <RoundedBox
        // Lying flat, the book's height becomes its length along x.
        args={upright ? [book.width, book.height, BOOK_DEPTH] : [book.height, book.width, BOOK_DEPTH + 0.01]}
        radius={0.004}
        rotation={rotation}
        material={material}
        castShadow
        receiveShadow
        {...handlers}
      />
      {/* Spines are too thin to print a readable title: the name shows on hover instead. */}
      {hovered && (
        <Html
          position={[0, (upright ? book.height : book.width) / 2 + 0.02, BOOK_DEPTH / 2]}
          center
          zIndexRange={[1, 0]}
          className={styles.bookLabel}
        >
          {book.title}
        </Html>
      )}
    </group>
  );
}

/** Paper tag with a category name, stuck to the front edge of a board. */
function ShelfTag({ tag, position }: { tag: Tag; position: Vec3 }) {
  const invalidate = useThree((s) => s.invalidate);
  const [texture, setTexture] = useState<CanvasTexture | null>(null);

  // Drawn once the page fonts are ready, so the tag uses DM Sans rather than a fallback.
  useEffect(() => {
    let created: CanvasTexture | null = null;
    let cancelled = false;
    document.fonts.ready.then(() => {
      if (cancelled) return;
      created = drawShelfLabel(tag.text, tag.width, TAG.height);
      setTexture(created);
      invalidate();
    });
    return () => {
      cancelled = true;
      created?.dispose();
    };
  }, [tag.text, tag.width, invalidate]);

  if (!texture) return null;
  return (
    <mesh position={position} receiveShadow>
      <planeGeometry args={[tag.width, TAG.height]} />
      <meshStandardMaterial map={texture} roughness={0.9} />
    </mesh>
  );
}
