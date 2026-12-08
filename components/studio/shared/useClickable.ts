'use client';

import { useState } from 'react';
import { useCursor } from '@react-three/drei';
import { useThree, type ThreeEvent } from '@react-three/fiber';
import { CLICK_DRAG_TOLERANCE_PX } from './interaction';

/** Hover state + pointer handlers for a clickable item (frameloop is "demand", so each change requests a frame). */
export function useClickable(onActivate: () => void) {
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
