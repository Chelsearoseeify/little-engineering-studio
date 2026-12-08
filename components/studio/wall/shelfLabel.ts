import { CanvasTexture, SRGBColorSpace } from 'three';
import { palette } from '@/lib/colors';

/** Texture resolution: pixels per meter of label. */
const PX_PER_M = 4000;

/**
 * A paper shelf tag with the category name, drawn on a canvas in the page's
 * sans font (DM Sans, through its CSS variable), uppercase and spaced like the
 * panels' eyebrows. `width` and `height` are the tag's size in meters.
 */
export function drawShelfLabel(text: string, width: number, height: number): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(width * PX_PER_M);
  canvas.height = Math.round(height * PX_PER_M);
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const { width: w, height: h } = canvas;
    ctx.fillStyle = palette.warmCream;
    ctx.fillRect(0, 0, w, h);

    const family = getComputedStyle(document.body).getPropertyValue('--font-dm-sans').trim() || 'system-ui, sans-serif';
    const label = text.toUpperCase();
    // Largest size that fits, padding on both sides.
    let size = h * 0.5;
    ctx.font = `600 ${size}px ${family}`;
    const fit = w * 0.86;
    const measured = ctx.measureText(label).width + label.length * size * 0.08;
    if (measured > fit) size *= fit / measured;
    ctx.font = `600 ${size}px ${family}`;
    ctx.letterSpacing = `${size * 0.08}px`;
    ctx.fillStyle = palette.deepPlum;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, w / 2, h / 2 + size * 0.04);
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}
