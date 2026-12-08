'use client';

import { Suspense, useEffect, useMemo, useState } from 'react';
import { useCursor } from '@react-three/drei';
import { useThree, type ThreeEvent } from '@react-three/fiber';
import { CanvasTexture, SRGBColorSpace } from 'three';
import { ASSETS } from '@/lib/assets';
import { CREDITS } from '@/lib/credits';
import { LAYOUT } from '@/lib/layout';
import type { Materials } from '@/lib/materials';
import { Asset } from './Asset';

const CLICK_DRAG_TOLERANCE_PX = 4;
/** How far the receipt lifts off the desk on hover (m). */
const PADDING = 32;
const HOVER_LIFT = 0.012;
const PRINT_SIZE = 1024;
const INK = '#3A2E3F';

/**
 * Where the paper sits in the print frame (after the flip + 90° turn below),
 * as fractions of the texture: the model's UVs use about half the texture
 * across the paper and nearly all of it along. Measured by drawing a test
 * circle on the model. Texel density is the same both ways (no stretch).
 */
const PAPER = { x0: 0.04, x1: 0.48, y0: 0.06, y1: 0.94 };

/**
 * Our own receipt print, drawn on a canvas and mapped through the model's UVs.
 * Lines run across the short side and stack along the long side, like a real
 * till receipt. Layout units: fractions of the paper's width.
 */
function drawPrint(): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = PRINT_SIZE;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, PRINT_SIZE, PRINT_SIZE);
  // Texture → print frame: undo the UVs' vertical flip, then turn 90° so lines
  // run across the short side.
  ctx.translate(0, PRINT_SIZE-PADDING);
  ctx.scale(1, -1);
  ctx.translate(PRINT_SIZE, 0);
  ctx.rotate(Math.PI / 2);

  const W = (PAPER.x1 - PAPER.x0) * PRINT_SIZE; // paper width in canvas px
  const x0 = PAPER.x0 * PRINT_SIZE;
  const px = (f: number) => f * W;
  const left = x0 + px(0.1);
  const right = x0 + px(0.9);
  const center = x0 + W / 2;
  let y = PAPER.y0 * PRINT_SIZE + px(0.16);

  ctx.fillStyle = INK;
  ctx.textBaseline = 'top';
  const font = (size: number, weight: number) => `${weight} ${px(size)}px ui-monospace, Menlo, Consolas, monospace`;
  const line = (text: string, size: number, weight = 600) => {
    ctx.font = font(size, weight);
    ctx.textAlign = 'center';
    ctx.fillText(text, center, y);
    y += px(size * 1.55);
  };
  const row = (label: string, value: string) => {
    ctx.font = font(0.06, 500);
    ctx.textAlign = 'left';
    ctx.fillText(label, left, y);
    ctx.textAlign = 'right';
    ctx.fillText(value, right, y);
    y += px(0.06 * 1.85);
  };
  const rule = () => {
    ctx.setLineDash([px(0.02), px(0.015)]);
    ctx.lineWidth = px(0.006);
    ctx.strokeStyle = INK;
    ctx.beginPath();
    ctx.moveTo(left, y + px(0.025));
    ctx.lineTo(right, y + px(0.025));
    ctx.stroke();
    y += px(0.09);
  };

  line('THE LITTLE', 0.1, 800);
  line('ENGINEERING', 0.1, 800);
  y += px(0.04); // the paper folds here: keep the title lines apart
  line('STUDIO', 0.1, 800);
  y += px(0.02);
  line('handmade in the browser', 0.05, 500);
  rule();
  row('3D MODELS', `x${CREDITS.length}`);
  row('MADE IN CODE', 'THE REST');
  row('LICENSES', 'CC BY');
  row('COFFEE', 'MANY');
  rule();
  line('CREDITS INSIDE', 0.075, 800);
  line('THANK YOU!', 0.06, 500);

  // Barcode at the bottom.
  y += px(0.06);
  let bx = left + px(0.06);
  for (let i = 0; i < 38; i++) {
    const w = px(0.004 + ((i * 7) % 5) * 0.0028);
    if (i % 3 !== 1) ctx.fillRect(bx, y, w, px(0.16));
    bx += w + px(0.004);
  }

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.flipY = false; // glTF UV convention
  texture.anisotropy = 4;
  return texture;
}

/** The receipt on the desk opens the 3D model credits. Hover lifts it slightly to show it's clickable. */
export function Receipt({ m, onSelect }: { m: Materials; onSelect: () => void }) {
  const [hovered, setHovered] = useState(false);
  const invalidate = useThree((s) => s.invalidate);
  useCursor(hovered);
  const print = useMemo(() => drawPrint(), []);
  useEffect(() => () => print.dispose(), [print]);

  const setHover = (value: boolean) => (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    setHovered(value);
    invalidate();
  };

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (e.delta > CLICK_DRAG_TOLERANCE_PX) return; // a drag, not a click
    onSelect();
  };

  return (
    <group position={[0, hovered ? HOVER_LIFT : 0, 0]} onClick={handleClick} onPointerOver={setHover(true)} onPointerOut={setHover(false)}>
      <Suspense fallback={null}>
        <Asset spec={ASSETS.receipt} {...LAYOUT.desk.receipt} materials={m} map={print} />
      </Suspense>
    </group>
  );
}
