'use client';

import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { RoundedBox, useCursor } from '@react-three/drei';
import { useThree, type ThreeEvent } from '@react-three/fiber';
import { CatmullRomCurve3, type InstancedMesh, Object3D, Vector3 } from 'three';
import type { Selection } from '@/lib/content';
import { LAYOUT } from '@/lib/layout';
import type { Materials } from '@/lib/materials';
import type { Vec3 } from '@/lib/views';

/**
 * Back-wall decor above the desk, built from primitives: string lights,
 * floating shelves with books, and a pinboard. Positions live in LAYOUT;
 * the string lights' glow lights live in Lighting.tsx.
 *
 * Notes and books are clickable: hover lifts a note / slides a book out,
 * click opens it (camera moves to the pinboard / bookshelf view, HTML panel
 * shows its content — see lib/content.ts). The open item stays lifted.
 */
interface WallDecorProps {
  m: Materials;
  selection: Selection | null;
  onSelectItem: (item: Selection) => void;
}

interface ItemProps {
  m: Materials;
  index: number;
  selected: boolean;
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

const CLICK_DRAG_TOLERANCE_PX = 4;

/** Hover state + pointer handlers for a clickable item (frameloop is "demand", so each change requests a frame). */
function useClickable(onActivate: () => void) {
  const [hovered, setHovered] = useState(false);
  const invalidate = useThree((s) => s.invalidate);
  useCursor(hovered);

  const setHover = (value: boolean) => (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    setHovered(value);
    invalidate();
  };

  return {
    hovered,
    handlers: {
      onPointerOver: setHover(true),
      onPointerOut: setHover(false),
      onClick: (e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation();
        if (e.delta > CLICK_DRAG_TOLERANCE_PX) return; // a drag, not a click
        onActivate();
      },
    },
  };
}

/* -------------------------------------------------------- string lights -- */

/** Point at `t` (0..1) along the wire between two anchors: a parabola, close enough to a catenary for a light wire. */
function wirePoint(a: Vector3, b: Vector3, t: number): Vector3 {
  const p = a.clone().lerp(b, t);
  p.y -= LAYOUT.wall.stringLights.sagPerMeter * a.distanceTo(b) * 4 * t * (1 - t);
  return p;
}

function spans(): [Vector3, Vector3][] {
  const anchors = LAYOUT.wall.stringLights.anchors.map((a) => new Vector3(...a));
  return anchors.slice(1).map((b, i) => [anchors[i], b]);
}

/** Lowest point of each span — Lighting puts a soft glow there. */
export function stringLightSpanCenters(): Vec3[] {
  return spans().map(([a, b]) => wirePoint(a, b, 0.5).toArray());
}

const BULB_RADIUS = 0.017;

function StringLights({ m }: { m: Materials }) {
  const { bulbSpacing } = LAYOUT.wall.stringLights;
  const wire = useMemo(
    () => new CatmullRomCurve3(spans().flatMap(([a, b], s) => Array.from({ length: 25 }, (_, i) => i).filter((i) => s === 0 || i > 0).map((i) => wirePoint(a, b, i / 24)))),
    [],
  );
  // Bulbs evenly spaced along each span, none on the anchors themselves.
  const bulbs = useMemo(
    () =>
      spans().flatMap(([a, b]) => {
        const count = Math.max(1, Math.round(a.distanceTo(b) / bulbSpacing) - 1);
        return Array.from({ length: count }, (_, i) => wirePoint(a, b, (i + 1) / (count + 1)));
      }),
    [bulbSpacing],
  );

  const ref = useRef<InstancedMesh>(null);
  useLayoutEffect(() => {
    const dummy = new Object3D();
    bulbs.forEach((p, i) => {
      // Bulbs hang just below the wire.
      dummy.position.set(p.x, p.y - BULB_RADIUS * 1.4, p.z);
      dummy.updateMatrix();
      ref.current!.setMatrixAt(i, dummy.matrix);
    });
    ref.current!.instanceMatrix.needsUpdate = true;
  }, [bulbs]);

  return (
    <group>
      <mesh material={m.device}>
        <tubeGeometry args={[wire, 160, 0.003, 6, false]} />
      </mesh>
      <instancedMesh ref={ref} args={[undefined, m.fairyBulb, bulbs.length]}>
        <sphereGeometry args={[BULB_RADIUS, 12, 8]} />
      </instancedMesh>
    </group>
  );
}

/* -------------------------------------------------------------- shelves -- */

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
const SHELF_THICKNESS = 0.03;

function Shelves({ m, selectedBook, onSelectItem }: { m: Materials; selectedBook: number; onSelectItem: ItemProps['onSelectItem'] }) {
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
        <mesh position={[0, 0.06, 0]} material={m.ceramic} castShadow>
          <cylinderGeometry args={[0.035, 0.045, 0.12, 24]} />
        </mesh>
        <mesh position={[0, 0.125, 0]} material={m.ceramic}>
          <cylinderGeometry args={[0.022, 0.03, 0.02, 24]} />
        </mesh>
        {/* A couple of dried stems */}
        {[-0.25, 0.1, 0.35].map((tilt, i) => (
          <mesh key={i} position={[Math.sin(tilt) * 0.06, 0.2, 0]} rotation={[0, 0, -tilt]} material={m.woodDark}>
            <cylinderGeometry args={[0.003, 0.003, 0.17, 5]} />
          </mesh>
        ))}
      </group>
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

/** Book indices (lib/content.ts SHELF_BOOKS): the upright row first, then the stack. */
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

/** Hovered / open book: slides toward the room; upright books also lift (readable from the front). */
const BOOK_PULL = 0.035;
const BOOK_LIFT = 0.035;

function BookItem({ placed, upright, m, index, selected, onSelectItem }: ItemProps & { placed: Placed; upright: boolean }) {
  const { book, position, rotation } = placed;
  const { hovered, handlers } = useClickable(() => onSelectItem({ kind: 'book', index }));
  const active = hovered || selected;
  const pull = active ? BOOK_PULL : 0;
  const lift = active && upright ? BOOK_LIFT : 0;
  return (
    <RoundedBox
      // Lying flat, the book's height becomes its length along x.
      args={upright ? [book.width, book.height, BOOK_DEPTH] : [book.height, book.width, BOOK_DEPTH + 0.01]}
      radius={0.004}
      position={[position[0], position[1] + lift, position[2] + pull]}
      rotation={rotation}
      material={m[book.role]}
      castShadow
      receiveShadow
      {...handlers}
    />
  );
}

/* --------------------------------------------------------------- poster -- */

const POSTER_FRAME = 0.025;
const POSTER_DEPTH = 0.02;

/**
 * Framed art print: an abstract night landscape in the palette — moon, two
 * rounded hills, a band of sky. Layers stack a few mm apart to avoid z-fighting.
 */
function Poster({ m }: { m: Materials }) {
  const { x, y, width, height } = LAYOUT.wall.poster;
  const w = width - POSTER_FRAME * 2;
  const h = height - POSTER_FRAME * 2;
  const front = POSTER_DEPTH / 2 + 0.001;
  const layer = (i: number) => front + i * 0.0008;

  return (
    <group position={[x, y, LAYOUT.room.back + POSTER_DEPTH / 2]}>
      <RoundedBox args={[width, height, POSTER_DEPTH]} radius={0.006} material={m.woodDark} castShadow receiveShadow />
      {/* Paper with a white margin */}
      <mesh position={[0, 0, layer(0)]} material={m.paper}>
        <planeGeometry args={[w, h]} />
      </mesh>
      {/* Artwork area: sky */}
      <mesh position={[0, 0.02, layer(1)]} material={m.carpetBorder}>
        <planeGeometry args={[w * 0.82, h * 0.78]} />
      </mesh>
      {/* Moon */}
      <mesh position={[w * 0.14, h * 0.2, layer(2)]} material={m.ceramic}>
        <circleGeometry args={[w * 0.17, 40]} />
      </mesh>
      {/* Hills: half-discs clipped by the artwork's bottom edge */}
      <mesh position={[-w * 0.16, -h * 0.37 + 0.02, layer(3)]} material={m.lampShade}>
        <circleGeometry args={[w * 0.3, 40, 0, Math.PI]} />
      </mesh>
      <mesh position={[w * 0.18, -h * 0.37 + 0.02, layer(4)]} material={m.leaf}>
        <circleGeometry args={[w * 0.24, 40, 0, Math.PI]} />
      </mesh>
      {/* Title strip under the art */}
      <mesh position={[0, -h * 0.445, layer(1)]} material={m.woodDark}>
        <planeGeometry args={[w * 0.3, 0.008]} />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------- pinboard -- */

interface Note {
  /** Center on the board, in board space (0,0 = center). */
  x: number;
  y: number;
  width: number;
  height: number;
  tilt: number;
  role: 'paper' | 'lampShade' | 'ceramic' | 'leaf';
  pin: 'ceramic' | 'lampShade' | 'leaf' | 'fabric';
  /** Polaroid: a dark "photo" inset on the paper. */
  photo?: boolean;
}

const NOTES: Note[] = [
  { x: -0.28, y: 0.1, width: 0.17, height: 0.21, tilt: 0.06, role: 'paper', pin: 'fabric', photo: true },
  { x: -0.06, y: 0.12, width: 0.2, height: 0.14, tilt: -0.04, role: 'paper', pin: 'ceramic' },
  { x: 0.2, y: 0.08, width: 0.12, height: 0.12, tilt: 0.1, role: 'lampShade', pin: 'leaf' },
  { x: -0.12, y: -0.13, width: 0.12, height: 0.12, tilt: -0.08, role: 'ceramic', pin: 'lampShade' },
  { x: 0.1, y: -0.12, width: 0.15, height: 0.19, tilt: 0.03, role: 'paper', pin: 'lampShade', photo: true },
  { x: 0.32, y: -0.1, width: 0.1, height: 0.1, tilt: -0.12, role: 'leaf', pin: 'ceramic' },
];

const BOARD_DEPTH = 0.03;
const FRAME_WIDTH = 0.035;

function Pinboard({ m, selectedNote, onSelectItem }: { m: Materials; selectedNote: number; onSelectItem: ItemProps['onSelectItem'] }) {
  const { x, y, width, height } = LAYOUT.wall.pinboard;
  const front = BOARD_DEPTH / 2 + 0.001;

  return (
    <group position={[x, y, LAYOUT.room.back + BOARD_DEPTH / 2]}>
      <RoundedBox args={[width, height, BOARD_DEPTH]} radius={0.01} material={m.woodDark} castShadow receiveShadow />
      <mesh position={[0, 0, front]} material={m.cork} receiveShadow>
        <planeGeometry args={[width - FRAME_WIDTH * 2, height - FRAME_WIDTH * 2]} />
      </mesh>
      {NOTES.map((note, i) => (
        <NoteItem key={i} note={note} z={front + 0.002 + i * 0.0005} m={m} index={i} selected={selectedNote === i} onSelectItem={onSelectItem} />
      ))}
    </group>
  );
}

/** Hovered / open note: lifts off the cork, grows a little and straightens. */
function NoteItem({ note, z, m, index, selected, onSelectItem }: ItemProps & { note: Note; z: number }) {
  const { hovered, handlers } = useClickable(() => onSelectItem({ kind: 'note', index }));
  const active = hovered || selected;
  return (
    <group
      position={[note.x, note.y, z + (active ? 0.012 : 0)]}
      rotation={[0, 0, active ? note.tilt * 0.4 : note.tilt]}
      scale={active ? 1.07 : 1}
      {...handlers}
    >
      <mesh material={m[note.role]} receiveShadow>
        <planeGeometry args={[note.width, note.height]} />
      </mesh>
      {note.photo && (
        <mesh position={[0, note.height * 0.08, 0.0005]} material={m.device}>
          <planeGeometry args={[note.width * 0.84, note.width * 0.84]} />
        </mesh>
      )}
      <mesh position={[0, note.height / 2 - 0.018, 0.008]} material={m[note.pin]} castShadow>
        <sphereGeometry args={[0.009, 12, 8]} />
      </mesh>
    </group>
  );
}
