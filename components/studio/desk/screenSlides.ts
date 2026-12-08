import { CanvasTexture, SRGBColorSpace } from 'three';
import { palette } from '@/lib/colors';

/**
 * What the monitor shows: a few abstract "work in progress" screens (component
 * library, dashboard, code editor) that hint at the projects behind the click.
 * No text — at desk distance it would only read as noise.
 *
 * Each slide is drawn once into its own canvas; the screen texture is a canvas
 * that cross-fades between them (see ScreenSlideshow).
 */

/** Screen canvas size: same aspect as the model's screen (2 : 1.1). */
export const SCREEN_PX = { width: 768, height: 422 };

/** Screen UI tones, shared with the laptop screen (laptopScreen.ts). */
export const BG = '#221A2C';
export const PANEL = '#2E2340';
export const LINE = '#3F3155';
export const MUTED = '#5E4E78';

type Draw = (ctx: CanvasRenderingContext2D, w: number, h: number) => void;

export function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, fill: string) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

/** Window chrome shared by every slide: background, title bar with three dots. */
export function frame(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, BG);
  bg.addColorStop(1, '#2A1F38');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);
  roundRect(ctx, 0, 0, w, 30, 0, PANEL);
  [palette.peach, palette.amberGlow, palette.sage].forEach((c, i) => roundRect(ctx, 16 + i * 18, 10, 10, 10, 5, c));
  roundRect(ctx, w / 2 - 110, 8, 220, 14, 7, LINE);
}

/** Component library: a grid of buttons, toggles, chips and swatches. */
const designSystem: Draw = (ctx, w, h) => {
  frame(ctx, w, h);
  // Sidebar with nav items, one active.
  roundRect(ctx, 0, 30, 150, h - 30, 0, PANEL);
  for (let i = 0; i < 7; i++) roundRect(ctx, 20, 56 + i * 34, i === 1 ? 110 : 70 + ((i * 23) % 40), 12, 6, i === 1 ? palette.lavender : MUTED);
  // Heading.
  roundRect(ctx, 180, 56, 220, 22, 8, palette.warmCream);
  roundRect(ctx, 180, 88, 320, 10, 5, MUTED);
  // Color swatches.
  [palette.lavender, palette.dustyMauve, palette.peach, palette.warmCream, palette.sage, palette.amberGlow].forEach((c, i) =>
    roundRect(ctx, 180 + i * 72, 120, 58, 58, 12, c),
  );
  // Buttons: primary, secondary, ghost.
  roundRect(ctx, 180, 204, 120, 38, 19, palette.lavender);
  roundRect(ctx, 314, 204, 120, 38, 19, palette.dustyMauve);
  ctx.strokeStyle = palette.lavender;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(449, 205, 118, 36, 18);
  ctx.stroke();
  // Toggles and chips.
  for (let i = 0; i < 3; i++) {
    const on = i !== 1;
    roundRect(ctx, 180 + i * 70, 268, 52, 28, 14, on ? palette.sage : LINE);
    roundRect(ctx, (on ? 206 : 184) + i * 70, 272, 20, 20, 10, palette.warmCream);
  }
  [palette.peach, palette.lavender, palette.sage].forEach((c, i) => roundRect(ctx, 400 + i * 92, 268, 80, 28, 14, c));
  // Cards.
  for (let i = 0; i < 3; i++) {
    roundRect(ctx, 180 + i * 182, 322, 166, 78, 12, PANEL);
    roundRect(ctx, 194 + i * 182, 336, 90, 12, 6, palette.warmCream);
    roundRect(ctx, 194 + i * 182, 358, 130, 8, 4, MUTED);
    roundRect(ctx, 194 + i * 182, 374, 100, 8, 4, MUTED);
  }
};

/** Analytics dashboard: KPI tiles, a line chart and a bar chart. */
const dashboard: Draw = (ctx, w, h) => {
  frame(ctx, w, h);
  roundRect(ctx, 0, 30, 64, h - 30, 0, PANEL);
  for (let i = 0; i < 5; i++) roundRect(ctx, 20, 56 + i * 44, 24, 24, 8, i === 0 ? palette.lavender : LINE);
  // KPI tiles.
  [palette.lavender, palette.peach, palette.sage].forEach((c, i) => {
    roundRect(ctx, 88 + i * 222, 50, 206, 86, 14, PANEL);
    roundRect(ctx, 104 + i * 222, 66, 70, 10, 5, MUTED);
    roundRect(ctx, 104 + i * 222, 88, 110, 26, 8, palette.warmCream);
    roundRect(ctx, 228 + i * 222, 92, 48, 18, 9, c);
  });
  // Line chart with a soft fill.
  roundRect(ctx, 88, 152, 428, 250, 14, PANEL);
  const pts = [0.62, 0.55, 0.68, 0.48, 0.52, 0.36, 0.42, 0.28, 0.33, 0.2];
  const cx = (i: number) => 112 + (i / (pts.length - 1)) * 380;
  const cy = (v: number) => 176 + v * 200;
  ctx.strokeStyle = LINE;
  ctx.lineWidth = 1;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(112, 190 + i * 56);
    ctx.lineTo(492, 190 + i * 56);
    ctx.stroke();
  }
  const fill = ctx.createLinearGradient(0, 176, 0, 376);
  fill.addColorStop(0, 'rgba(185,154,232,0.45)');
  fill.addColorStop(1, 'rgba(185,154,232,0)');
  ctx.beginPath();
  ctx.moveTo(cx(0), 376);
  pts.forEach((v, i) => ctx.lineTo(cx(i), cy(v)));
  ctx.lineTo(cx(pts.length - 1), 376);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.beginPath();
  pts.forEach((v, i) => (i ? ctx.lineTo(cx(i), cy(v)) : ctx.moveTo(cx(i), cy(v))));
  ctx.strokeStyle = palette.lavender;
  ctx.lineWidth = 4;
  ctx.lineJoin = 'round';
  ctx.stroke();
  // Bar chart.
  roundRect(ctx, 532, 152, 206, 250, 14, PANEL);
  [0.5, 0.75, 0.4, 0.9, 0.65].forEach((v, i) => roundRect(ctx, 554 + i * 36, 380 - v * 190, 22, v * 190, 6, i === 3 ? palette.peach : palette.dustyMauve));
};

/** Code editor: line numbers and syntax-colored lines of varying length. */
const editor: Draw = (ctx, w, h) => {
  frame(ctx, w, h);
  // File tree.
  roundRect(ctx, 0, 30, 170, h - 30, 0, PANEL);
  for (let i = 0; i < 9; i++) roundRect(ctx, 20 + (i % 3 === 0 ? 0 : 16), 52 + i * 28, 60 + ((i * 37) % 70), 10, 5, i === 4 ? palette.lavender : MUTED);
  // Tabs.
  roundRect(ctx, 170, 30, 140, 30, 0, BG);
  roundRect(ctx, 188, 41, 100, 8, 4, palette.warmCream);
  roundRect(ctx, 326, 41, 90, 8, 4, MUTED);
  // Code lines: [indent, [length, color]...].
  const K = palette.lavender, S = palette.sage, F = palette.peach, T = palette.warmCream, C = MUTED, A = palette.amberGlow;
  const lines: [number, [number, string][]][] = [
    [0, [[60, K], [120, T], [40, K], [140, S]]],
    [0, [[60, K], [90, T], [40, K], [170, S]]],
    [0, []],
    [0, [[70, K], [110, F], [24, T]]],
    [1, [[50, K], [80, T], [24, T], [120, A]]],
    [1, [[180, C]]],
    [1, [[60, K], [40, T]]],
    [2, [[90, F], [30, T], [60, T]]],
    [3, [[110, A], [70, S]]],
    [2, [[24, T]]],
    [1, [[24, T]]],
    [0, [[24, T]]],
  ];
  lines.forEach(([indent, tokens], i) => {
    const y = 76 + i * 28;
    roundRect(ctx, 186, y, 16, 9, 4, LINE);
    let x = 224 + indent * 28;
    for (const [len, color] of tokens) {
      roundRect(ctx, x, y, len * 0.7, 9, 4, color);
      x += len * 0.7 + 10;
    }
  });
  // Cursor on the active line.
  roundRect(ctx, 224 + 3 * 28 + 140, 76 + 8 * 28 - 4, 3, 17, 1, palette.warmCream);
  // Minimap.
  ctx.globalAlpha = 0.5;
  for (let i = 0; i < 24; i++) roundRect(ctx, w - 60, 48 + i * 14, 18 + ((i * 29) % 26), 4, 2, i % 4 === 0 ? K : C);
  ctx.globalAlpha = 1;
};

const SLIDES: Draw[] = [designSystem, dashboard, editor];

/**
 * A canvas texture that shows one slide at a time and cross-fades to the next.
 * `setProgress(i, t)` draws slide i blended into slide i + 1 by t (0..1).
 */
export class ScreenSlideshow {
  readonly texture: CanvasTexture;
  readonly count = SLIDES.length;
  private readonly slides: HTMLCanvasElement[];
  private readonly ctx: CanvasRenderingContext2D;

  constructor() {
    const { width, height } = SCREEN_PX;
    this.slides = SLIDES.map((draw) => {
      const c = document.createElement('canvas');
      c.width = width;
      c.height = height;
      draw(c.getContext('2d')!, width, height);
      return c;
    });
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    this.ctx = canvas.getContext('2d')!;
    this.texture = new CanvasTexture(canvas);
    this.texture.colorSpace = SRGBColorSpace;
    // Unlike most glTF parts, this screen's UVs have v = 0 at the bottom edge.
    this.texture.flipY = true;
    this.texture.anisotropy = 4;
    this.show(0, 0);
  }

  show(index: number, t: number) {
    const { width, height } = SCREEN_PX;
    const ctx = this.ctx;
    ctx.globalAlpha = 1;
    ctx.drawImage(this.slides[index % this.count], 0, 0);
    if (t > 0) {
      ctx.globalAlpha = t;
      ctx.drawImage(this.slides[(index + 1) % this.count], 0, 0, width, height);
      ctx.globalAlpha = 1;
    }
    this.texture.needsUpdate = true;
  }

  dispose() {
    this.texture.dispose();
  }
}
