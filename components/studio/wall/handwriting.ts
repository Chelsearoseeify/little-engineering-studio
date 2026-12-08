import { CanvasTexture, SRGBColorSpace } from 'three';
import { palette } from '@/lib/colors';

/** Texture resolution: pixels per meter of note. */
const PX_PER_M = 4000;

/**
 * Handwriting on the pinboard's notes, in Caveat (through its CSS variable),
 * drawn on canvases used as textures: the TODO note and the category labels.
 */

/** An empty, transparent texture the size of the note, for drawTodoNote / drawNoteLabel to write on. */
export function createNoteTexture(width: number, height: number): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(width * PX_PER_M);
  canvas.height = Math.round(height * PX_PER_M);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

export interface TodoDrawing {
  /** The promise: "TODO: …". */
  promise: string;
  /** What actually happened, written under it once it's struck through. */
  reality: string;
  /** 0..1: how far the line through the promise has been drawn. */
  strike: number;
  /** 0..1: how much of the reality has been written. */
  write: number;
}

/**
 * The TODO sticky note, handwritten in Caveat (through its CSS variable) on a
 * transparent background (the note's paper shows through): "TODO:", the
 * promise, a line drawn through it, then the reality written underneath, left
 * to right as if by hand. Both texts share one size, the largest that fits.
 * Redraws into the same texture, so animating it is just calling this again.
 */
export function drawTodoNote(texture: CanvasTexture, { promise, reality, strike, write }: TodoDrawing) {
  const canvas = texture.image as HTMLCanvasElement;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const { width: w, height: h } = canvas;
  ctx.clearRect(0, 0, w, h);
  const family = getComputedStyle(document.documentElement).getPropertyValue('--font-caveat').trim() || 'cursive';

  const left = w * 0.09;
  const maxWidth = w * 0.82;
  // Text runs from below the pin to the bottom edge.
  const top = h * 0.3;
  const bottom = h * 0.93;
  let size = h * 0.135;
  let promiseLines: string[] = [];
  let realityLines: string[] = [];
  for (; size > h * 0.06; size *= 0.94) {
    ctx.font = `600 ${size}px ${family}`;
    promiseLines = wrap(ctx, promise, maxWidth);
    realityLines = wrap(ctx, reality, maxWidth);
    // TODO line + promise + a little gap + reality.
    if (top + size * 1.08 * (promiseLines.length + realityLines.length + 0.3) <= bottom) break;
  }
  ctx.font = `600 ${size}px ${family}`;
  ctx.fillStyle = palette.deepPlum;
  ctx.textBaseline = 'alphabetic';
  const lineHeight = size * 1.08;

  let y = top;
  ctx.fillText('TODO:', left, y);
  const promiseRows = promiseLines.map((line) => {
    y += lineHeight;
    ctx.fillText(line, left, y);
    return { x: left, y, width: ctx.measureText(line).width };
  });

  // The line through the promise, drawn row by row.
  if (strike > 0) {
    ctx.save();
    ctx.strokeStyle = palette.deepPlum;
    ctx.lineWidth = size * 0.075;
    ctx.lineCap = 'round';
    sequence(promiseRows, strike, (row, k) => strikeThrough(ctx, row.x, row.y - size * 0.28, row.width * k, size));
    ctx.restore();
  }

  // The reality, written left to right: each row clipped to the part "written" so far.
  if (write > 0) {
    y += lineHeight * 0.3;
    const rows = realityLines.map((line) => {
      y += lineHeight;
      return { line, x: left, y, width: ctx.measureText(line).width };
    });
    sequence(rows, write, (row, k) => {
      ctx.save();
      ctx.beginPath();
      ctx.rect(row.x - size * 0.2, row.y - size, row.width * k + size * 0.2, size * 1.4);
      ctx.clip();
      ctx.fillText(row.line, row.x, row.y);
      ctx.restore();
    });
  }
  texture.needsUpdate = true;
}

/** Spread `progress` over rows by their width, calling `draw` with each started row's own 0..1. */
function sequence<T extends { width: number }>(rows: T[], progress: number, draw: (row: T, k: number) => void) {
  const total = rows.reduce((sum, r) => sum + r.width, 0) || 1;
  let done = progress * total;
  for (const row of rows) {
    if (done <= 0) break;
    draw(row, Math.min(1, done / row.width));
    done -= row.width;
  }
}

/** A hand-drawn line: slightly wavy and a touch longer than the text. */
function strikeThrough(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, size: number) {
  ctx.beginPath();
  ctx.moveTo(x - size * 0.08, y + size * 0.03);
  const steps = Math.max(2, Math.ceil(width / (size * 0.5)));
  for (let i = 1; i <= steps; i++) {
    const px = x - size * 0.08 + ((width + size * 0.16) * i) / steps;
    ctx.lineTo(px, y + Math.sin(i * 1.7) * size * 0.025 - (i / steps) * size * 0.04);
  }
  ctx.stroke();
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(' ')) {
    const next = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(next).width > maxWidth) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

/**
 * One handwritten line on a note: a category name on a sticky note, or a
 * caption on a polaroid's strip. `y` is the line's center and `size` its
 * height, both as fractions of the note's height; it shrinks to fit the width.
 */
export function drawNoteLabel(texture: CanvasTexture, text: string, { y = 0.58, size: sizeFraction = 0.26 } = {}) {
  const canvas = texture.image as HTMLCanvasElement;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const { width: w, height: h } = canvas;
  ctx.clearRect(0, 0, w, h);
  const family = getComputedStyle(document.documentElement).getPropertyValue('--font-caveat').trim() || 'cursive';
  let size = h * sizeFraction;
  ctx.font = `600 ${size}px ${family}`;
  const fit = w * 0.84;
  const measured = ctx.measureText(text).width;
  if (measured > fit) size *= fit / measured;
  ctx.font = `600 ${size}px ${family}`;
  ctx.fillStyle = palette.deepPlum;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, w / 2, h * y);
  texture.needsUpdate = true;
}
