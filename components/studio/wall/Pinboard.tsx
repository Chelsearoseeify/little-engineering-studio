'use client';

import { RoundedBox } from '@react-three/drei';
import { LAYOUT } from '@/lib/layout';
import type { Materials } from '@/lib/materials';
import { useClickable } from '../shared/useClickable';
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

export function Pinboard({ m, selectedNote, onSelectItem }: { m: Materials; selectedNote: number; onSelectItem: ItemProps['onSelectItem'] }) {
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
