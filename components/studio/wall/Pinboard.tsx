'use client';

import { Suspense, useEffect, useRef, useState, type Ref } from 'react';
import { RoundedBox, useTexture } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { SRGBColorSpace, type CanvasTexture, type Group } from 'three';
import { JOURNEY_CATEGORY_LABELS, PHOTOS, TODO_NOTES, type JourneyCategory, type Photo } from '@/lib/content';
import { LAYOUT } from '@/lib/layout';
import type { Vec3 } from '@/lib/math';
import type { Materials } from '@/lib/materials';
import { useClickable } from '../shared/useClickable';
import { createNoteTexture, drawNoteLabel, drawTodoNote } from './handwriting';
import type { ItemProps } from './types';

interface Note {
  /** Center on the board, in board space (0,0 = center). */
  x: number;
  y: number;
  width: number;
  height: number;
  tilt: number;
  role: 'paper' | 'lampShade' | 'ceramic' | 'leaf';
  pin: 'ceramic' | 'lampShade' | 'leaf' | 'fabric';
  /** Polaroid: a "photo" inset on the paper, dark until it has a picture. */
  photo?: boolean;
  /** The polaroid's picture, and the caption written on its back (lib/content/photos.ts). Click flips it. */
  photoOf?: Photo;
  /** The photo's width / height (default 1, square); the polaroid's height should fit it. */
  photoAspect?: number;
  /** Sticky note for a journey category, labelled by hand. Color it like the timeline's dot. */
  category?: JourneyCategory;
  /** Easter egg: the TODO note. Not part of the timeline; a click flips its text instead. */
  todo?: boolean;
}

// Scattered like a real board: varied tilts and heights, room around each
// photo, the TODO in the top right corner. Category notes are
// colored like the timeline's dots (education lavender, career peach, freelance sage).
const POLAROID = { width: 0.13, height: 0.16 };
const CATEGORY_NOTE = { width: 0.11, height: 0.11 };
const NOTES: Note[] = [
  // Top: a polaroid, a category note, a polaroid, the TODO.
  { x: -0.31, y: 0.12, ...POLAROID, tilt: 0.12, role: 'paper', pin: 'fabric', photo: true, photoOf: PHOTOS.glencoe },
  { x: -0.14, y: 0.18, ...CATEGORY_NOTE, tilt: -0.15, role: 'leaf', pin: 'lampShade', category: 'freelance' },
  { x: 0.03, y: 0.11, ...POLAROID, tilt: 0.1, role: 'paper', pin: 'ceramic', photo: true, photoOf: PHOTOS.strawHat },
  { x: 0.275, y: 0.13, width: 0.27, height: 0.21, tilt: -0.05, role: 'paper', pin: 'ceramic', todo: true },
  // Bottom: polaroids and category notes taking turns, at uneven heights.
  { x: -0.32, y: -0.12, ...POLAROID, tilt: -0.1, role: 'paper', pin: 'lampShade', photo: true, photoOf: PHOTOS.foggyHike },
  { x: -0.15, y: -0.19, ...CATEGORY_NOTE, tilt: 0.11, role: 'ceramic', pin: 'leaf', category: 'career' },
  {
    x: 0,
    y: -0.08,
    width: 0.12,
    height: 0.2,
    tilt: -0.07,
    role: 'paper',
    pin: 'fabric',
    photo: true,
    photoOf: PHOTOS.inlineSkates,
    photoAspect: 400 / 556,
  },
  { x: 0.16, y: -0.17, ...CATEGORY_NOTE, tilt: -0.12, role: 'lampShade', pin: 'ceramic', category: 'education' },
  { x: 0.32, y: -0.1, ...POLAROID, tilt: 0.09, role: 'paper', pin: 'leaf', photo: true, photoOf: PHOTOS.mouseEars },
];

const BOARD_DEPTH = 0.03;
const FRAME_WIDTH = 0.035;

export function Pinboard({ m, selectedNote, onSelectItem }: { m: Materials; selectedNote: number; onSelectItem: ItemProps['onSelectItem'] }) {
  const { x, y, width, height } = LAYOUT.wall.pinboard;
  const front = BOARD_DEPTH / 2 + 0.001;
  // The whole board opens the journey too, not just the notes. Notes stop
  // propagation, so a polaroid still lifts on its own and the TODO keeps its joke.
  const board = useClickable(() => onSelectItem({ kind: 'note', index: -1 }));

  return (
    <group position={[x, y, LAYOUT.room.back + BOARD_DEPTH / 2]}>
      <group {...board.handlers}>
        <RoundedBox args={[width, height, BOARD_DEPTH]} radius={0.01} material={m.woodDark} castShadow receiveShadow />
        <mesh position={[0, 0, front]} material={m.cork} receiveShadow>
          <planeGeometry args={[width - FRAME_WIDTH * 2, height - FRAME_WIDTH * 2]} />
        </mesh>
      </group>
      {NOTES.map((note, i) =>
        note.todo ? (
          <TodoNoteItem key={i} note={note} z={front + 0.002 + i * 0.0005} m={m} />
        ) : note.photo ? (
          <PolaroidItem key={i} note={note} z={front + 0.002 + i * 0.0005} m={m} />
        ) : (
          <NoteItem key={i} note={note} z={front + 0.002 + i * 0.0005} m={m} index={i} selected={selectedNote === i} onSelectItem={onSelectItem} />
        ),
      )}
    </group>
  );
}

/** Hovered / open note: lifts off the cork, grows a little and straightens. */
function NoteItem({ note, z, m, index, selected, onSelectItem }: ItemProps & { note: Note; z: number }) {
  const { hovered, handlers } = useClickable(() => onSelectItem({ kind: 'note', index, category: note.category }));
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
      {note.category && <NoteLabel note={note} text={JOURNEY_CATEGORY_LABELS[note.category]} />}
      <mesh position={[0, note.height / 2 - 0.018, 0.008]} material={m[note.pin]} castShadow>
        <sphereGeometry args={[0.009, 12, 8]} />
      </mesh>
    </group>
  );
}

/** Flipping a polaroid: how long it takes (s) and how far it comes off the cork on the way round (m). */
const FLIP = { duration: 0.6, lift: 0.03 };

const easeInOut = (k: number) => (k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2);

/**
 * A polaroid: the photo on the front, its caption handwritten on the back.
 * A click spins it round on its pin to read the back, another spins it back.
 * Doesn't open the journey: it's just a photo.
 */
function PolaroidItem({ note, z, m }: { note: Note; z: number; m: Materials }) {
  const invalidate = useThree((s) => s.invalidate);
  const [flipped, setFlipped] = useState(false);
  const card = useRef<Group>(null);
  /** performance.now() of the last flip, and the angle it started from (so a click mid-flip turns back smoothly). */
  const flip = useRef<{ at: number; from: number } | null>(null);
  const { hovered, handlers } = useClickable(() => {
    flip.current = { at: performance.now(), from: card.current?.rotation.y ?? 0 };
    setFlipped((f) => !f);
    invalidate();
  });

  useFrame(() => {
    const g = card.current;
    const f = flip.current;
    if (!g || !f) return;
    const k = Math.min(1, (performance.now() - f.at) / 1000 / FLIP.duration);
    const to = flipped ? Math.PI : 0;
    g.rotation.y = f.from + (to - f.from) * easeInOut(k);
    // Lift off the cork while edge-on, so the card never cuts into it.
    g.position.z = Math.abs(Math.sin(g.rotation.y)) * FLIP.lift;
    if (k < 1) invalidate();
    else flip.current = null;
  });

  const active = hovered;
  return (
    <group
      position={[note.x, note.y, z + (active ? 0.012 : 0)]}
      rotation={[0, 0, active ? note.tilt * 0.4 : note.tilt]}
      scale={active ? 1.07 : 1}
      {...handlers}
    >
      {/* Spins round the vertical line through the pin, which stays put. */}
      <group ref={card}>
        <mesh material={m[note.role]} receiveShadow>
          <planeGeometry args={[note.width, note.height]} />
        </mesh>
        <PolaroidPhoto note={note} m={m} />
        <group rotation={[0, Math.PI, 0]} position={[0, 0, -0.0005]}>
          <mesh material={m[note.role]} receiveShadow>
            <planeGeometry args={[note.width, note.height]} />
          </mesh>
          {note.photoOf && <NoteLabel note={note} text={note.photoOf.caption} y={0.55} size={0.2} />}
        </group>
      </group>
      <mesh position={[0, note.height / 2 - 0.018, 0.008]} material={m[note.pin]} castShadow>
        <sphereGeometry args={[0.009, 12, 8]} />
      </mesh>
    </group>
  );
}

/** Polaroid layout: the photo's size and center, with the same border on the top and sides. */
function polaroidLayout(note: Note) {
  const border = note.width * 0.08;
  const width = note.width - border * 2;
  const height = width / (note.photoAspect ?? 1);
  return { border, width, height, centerY: note.height / 2 - border - height / 2 };
}

/** One handwritten line on a note (category name, polaroid caption), once the handwriting font has loaded. */
function NoteLabel({ note, text, y, size }: { note: Note; text: string; y?: number; size?: number }) {
  const [texture, setTexture] = useState<CanvasTexture | null>(null);
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    let created: CanvasTexture | null = null;
    let cancelled = false;
    const family = getComputedStyle(document.documentElement).getPropertyValue('--font-caveat').trim();
    document.fonts
      .load(`600 32px ${family || 'cursive'}`)
      .catch(() => undefined)
      .then(() => {
        if (cancelled) return;
        created = createNoteTexture(note.width, note.height);
        drawNoteLabel(created, text, { y, size });
        setTexture(created);
        invalidate();
      });
    return () => {
      cancelled = true;
      created?.dispose();
    };
  }, [note.width, note.height, text, y, size, invalidate]);
  if (!texture) return null;
  return (
    <mesh position={[0, 0, 0.0005]}>
      <planeGeometry args={[note.width, note.height]} />
      <meshStandardMaterial map={texture} transparent roughness={0.9} />
    </mesh>
  );
}

/**
 * A polaroid's photo: the picture once loaded, the dark placeholder until then
 * (or without one). Same border on the top and sides; the wide strip is below.
 */
function PolaroidPhoto({ note, m }: { note: Note; m: Materials }) {
  const { width, height, centerY } = polaroidLayout(note);
  const position: Vec3 = [0, centerY, 0.0005];
  const placeholder = (
    <mesh position={position} material={m.device}>
      <planeGeometry args={[width, height]} />
    </mesh>
  );
  if (!note.photoOf) return placeholder;
  return (
    <Suspense fallback={placeholder}>
      <PhotoPrint src={note.photoOf.src} position={position} width={width} height={height} />
    </Suspense>
  );
}

function PhotoPrint({ src, position, width, height }: { src: string; position: Vec3; width: number; height: number }) {
  const texture = useTexture(src, (t) => {
    t.colorSpace = SRGBColorSpace;
  });
  return (
    <mesh position={position}>
      <planeGeometry args={[width, height]} />
      {/* A touch of roughness and less than full white, like a print under the room's light. */}
      <meshStandardMaterial map={texture} roughness={0.75} color="#e9e2e6" />
    </mesh>
  );
}

/** How long the TODO note wiggles when clicked (s), and how far it swings (radians). */
const WIGGLE = { duration: 0.5, angle: 0.06 };
/** Crossing out (s): draw the line, pause, write the reality. */
const CROSS = { strike: 0.5, pause: 0.2, write: 1.3 };
const CROSS_TOTAL = CROSS.strike + CROSS.pause + CROSS.write;
/**
 * Swapping notes (s, m): the old one falls off (gravity, a spin, a drift
 * sideways) for `fall`; the new one is pressed on from `delay`, over `pin`,
 * starting `lift` off the cork and `grow` larger.
 */
const SWAP = { fall: 0.8, gravity: 3, spin: 2.2, drift: 0.12, delay: 0.25, pin: 0.35, lift: 0.04, grow: 0.25 };

type TodoPhase = 'promise' | 'crossing' | 'crossed';

const easeOut = (k: number) => 1 - (1 - k) ** 3;

/**
 * Easter egg: "TODO: Stop adding features to this portfolio." Click it and a
 * line goes through the promise, then what actually happened is written
 * underneath ("Add one more feature."). Click again and the note falls off the
 * board while a fresh one, with the next TODO from TODO_NOTES, is pinned in its
 * place, round and round. Doesn't open the journey: it isn't part of it.
 *
 * Two textures take turns: the falling note keeps its own while the new one is
 * drawn on the other.
 */
function TodoNoteItem({ note, z, m }: { note: Note; z: number; m: Materials }) {
  const invalidate = useThree((s) => s.invalidate);
  const [pair, setPair] = useState(0);
  const [phase, setPhase] = useState<TodoPhase>('promise');
  const [textures, setTextures] = useState<[CanvasTexture, CanvasTexture] | null>(null);
  /** Which texture the pinned note shows; the other is free (or on the falling note). */
  const [slot, setSlot] = useState<0 | 1>(0);
  const [falling, setFalling] = useState<0 | 1 | null>(null);
  const pinned = useRef<Group>(null);
  const fallingRef = useRef<Group>(null);
  /** performance.now() of the last click (wiggle, crossing out) and of the last swap. */
  const clickedAt = useRef<number | null>(null);
  const swappedAt = useRef<number | null>(null);

  const { hovered, handlers } = useClickable(() => {
    if (phase === 'crossing' || falling !== null) return;
    if (phase === 'promise') {
      clickedAt.current = performance.now();
      setPhase('crossing');
    } else {
      // Crossed out: drop it, pin the next one.
      swappedAt.current = performance.now();
      clickedAt.current = null;
      setFalling(slot);
      setSlot(slot === 0 ? 1 : 0);
      setPair((p) => (p + 1) % TODO_NOTES.length);
      setPhase('promise');
    }
    invalidate();
  });

  // Two textures, created once the handwriting font has loaded (it isn't
  // preloaded), so the note never shows a fallback.
  useEffect(() => {
    let created: [CanvasTexture, CanvasTexture] | null = null;
    let cancelled = false;
    const family = getComputedStyle(document.documentElement).getPropertyValue('--font-caveat').trim();
    document.fonts
      .load(`600 32px ${family || 'cursive'}`)
      .catch(() => undefined)
      .then(() => {
        if (cancelled) return;
        created = [createNoteTexture(note.width, note.height), createNoteTexture(note.width, note.height)];
        setTextures(created);
      });
    return () => {
      cancelled = true;
      created?.forEach((t) => t.dispose());
    };
  }, [note.width, note.height]);

  // Still states are drawn once; the crossing out is drawn frame by frame below.
  useEffect(() => {
    if (!textures || phase === 'crossing') return;
    const [promise, reality] = TODO_NOTES[pair];
    const done = phase === 'crossed' ? 1 : 0;
    drawTodoNote(textures[slot], { promise, reality, strike: done, write: done });
    invalidate();
  }, [textures, slot, pair, phase, invalidate]);

  useFrame(() => {
    const now = performance.now();
    const g = pinned.current;
    if (!g) return;
    let busy = false;
    const base = hovered ? note.tilt * 0.4 : note.tilt;

    // Click: decaying swing, and the crossing out while it's playing.
    const t = clickedAt.current === null ? Infinity : (now - clickedAt.current) / 1000;
    g.rotation.z = t < WIGGLE.duration ? base + Math.sin(t * 40) * WIGGLE.angle * (1 - t / WIGGLE.duration) : base;
    if (phase === 'crossing' && textures) {
      const [promise, reality] = TODO_NOTES[pair];
      const strike = Math.min(1, t / CROSS.strike);
      const write = Math.min(1, Math.max(0, (t - CROSS.strike - CROSS.pause) / CROSS.write));
      drawTodoNote(textures[slot], { promise, reality, strike, write });
      if (t >= CROSS_TOTAL) setPhase('crossed');
    }
    busy ||= t < WIGGLE.duration || phase === 'crossing';

    // Swap: the old note falls, the new one is pressed on.
    const s = swappedAt.current === null ? Infinity : (now - swappedAt.current) / 1000;
    const k = Math.min(1, Math.max(0, (s - SWAP.delay) / SWAP.pin));
    const press = s === Infinity ? 1 : easeOut(k);
    g.visible = s === Infinity || s >= SWAP.delay;
    g.position.z = z + (hovered ? 0.012 : 0) + (1 - press) * SWAP.lift;
    g.scale.setScalar((hovered ? 1.05 : 1) * (1 + (1 - press) * SWAP.grow));
    const f = fallingRef.current;
    if (f && s < SWAP.fall) {
      f.position.set(note.x + s * SWAP.drift, note.y - 0.5 * SWAP.gravity * s * s, z + 0.02);
      f.rotation.z = note.tilt + s * s * SWAP.spin;
    }
    if (falling !== null && s >= SWAP.fall) setFalling(null);
    busy ||= s < Math.max(SWAP.fall, SWAP.delay + SWAP.pin);

    if (busy) invalidate();
  });

  return (
    <>
      <TodoPaper ref={pinned} note={note} m={m} texture={textures?.[slot] ?? null} position={[note.x, note.y, z]} {...handlers} />
      {falling !== null && textures && (
        <TodoPaper ref={fallingRef} note={note} m={m} texture={textures[falling]} position={[note.x, note.y, z + 0.02]} />
      )}
    </>
  );
}

/** The TODO note itself: paper, the handwriting texture on top, the pin. */
function TodoPaper({
  ref,
  note,
  m,
  texture,
  position,
  ...handlers
}: {
  ref: Ref<Group>;
  note: Note;
  m: Materials;
  texture: CanvasTexture | null;
  position: Vec3;
} & Partial<ReturnType<typeof useClickable>['handlers']>) {
  return (
    <group ref={ref} position={position} rotation={[0, 0, note.tilt]} {...handlers}>
      <mesh material={m[note.role]} receiveShadow>
        <planeGeometry args={[note.width, note.height]} />
      </mesh>
      {texture && (
        <mesh position={[0, 0, 0.0005]}>
          <planeGeometry args={[note.width, note.height]} />
          <meshStandardMaterial map={texture} transparent roughness={0.9} />
        </mesh>
      )}
      <mesh position={[0, note.height / 2 - 0.018, 0.008]} material={m[note.pin]} castShadow>
        <sphereGeometry args={[0.009, 12, 8]} />
      </mesh>
    </group>
  );
}
