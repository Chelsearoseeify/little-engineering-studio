'use client';

import { useEffect, useMemo } from 'react';
import { CanvasTexture, type MeshStandardMaterial, SRGBColorSpace } from 'three';
import { LAYOUT } from '@/lib/layout';
import type { Materials } from '@/lib/materials';

/**
 * Herringbone parquet, drawn once on a canvas and laid on the floor as a thin
 * plane just above the floor slab (the slab stays for its rounded edges and
 * shadows). The texture holds light/dark shades only: the floor material's
 * color tints it, so the palette stays in one place (sceneTones.floor).
 */
const PLANK = { width: 0.1, length: 0.4 }; // m; length must be 4 × width (see drawParquet)
/** Texture resolution along the floor's long side. */
const TEXTURE_SIZE = 2048;

/** Deterministic pseudo-random in [0, 1). */
const hash = (a: number, b: number) => {
  const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/**
 * Classic 45° herringbone. Built in an unrotated grid where planks form
 * staircase strips — horizontal H_k = [k, k+4] × [k, k+1] and vertical
 * V_k = [k+4, k+5] × [k-3, k+1] (in plank widths) — repeated every (4, -4).
 * That tiles the plane exactly (checked numerically); the canvas is then
 * rotated 45° so the planks zigzag.
 */
function drawParquet(floorWidth: number, floorDepth: number): CanvasTexture {
  const pxPerMeter = TEXTURE_SIZE / Math.max(floorWidth, floorDepth);
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(floorWidth * pxPerMeter);
  canvas.height = Math.round(floorDepth * pxPerMeter);
  const ctx = canvas.getContext('2d')!;

  const w = PLANK.width * pxPerMeter;
  const L = 4; // plank length in widths
  const seam = Math.max(1, w * 0.04);
  const reach = Math.ceil(Math.hypot(canvas.width, canvas.height) / w / 2) + L + 2;

  ctx.fillStyle = 'rgb(175,175,175)'; // seams show through the gaps
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate(Math.PI / 4);

  const plank = (x: number, y: number, pw: number, ph: number, id: number) => {
    // Per-plank shade (wood varies board to board), a light-to-dark grain streak or two.
    const shade = 0.8 + hash(id, 1) * 0.2;
    const v = Math.round(255 * shade);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    const px = x * w + seam / 2;
    const py = y * w + seam / 2;
    const sw = pw * w - seam;
    const sh = ph * w - seam;
    ctx.fillRect(px, py, sw, sh);
    const along = pw > ph; // grain runs along the plank
    for (let g = 0; g < 3; g++) {
      const t = 0.2 + hash(id, g + 2) * 0.6;
      const tone = hash(id, g + 7) > 0.5 ? 255 : 150;
      ctx.fillStyle = `rgba(${tone},${tone},${tone},0.10)`;
      if (along) ctx.fillRect(px, py + sh * t, sw, Math.max(1, sh * 0.06));
      else ctx.fillRect(px + sw * t, py, Math.max(1, sw * 0.06), sh);
    }
  };

  let id = 0;
  for (let m = -reach; m <= reach; m++) {
    for (let k = -reach * 2; k <= reach * 2; k++) {
      const ox = m * L;
      const oy = -m * L;
      const x = k + ox;
      const y = k + oy;
      if (Math.abs(x) > reach * 1.5 || Math.abs(y) > reach * 1.5) continue;
      plank(x, y, L, 1, id++); // horizontal
      plank(x + L, y + 1 - L, 1, L, id++); // vertical
    }
  }

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8; // the floor is seen at a grazing angle
  return texture;
}

export function Parquet({ m }: { m: Materials }) {
  const { left, back, right, front } = LAYOUT.room;
  const width = right - left;
  const depth = front - back;

  const material = useMemo(() => {
    const floor = (m.floor as MeshStandardMaterial).clone();
    floor.map = drawParquet(width, depth);
    return floor;
  }, [m.floor, width, depth]);
  useEffect(
    () => () => {
      material.map?.dispose();
      material.dispose();
    },
    [material],
  );

  return (
    // 1 mm above the slab top (y = 0); the carpet sits on top of it.
    <mesh position={[(left + right) / 2, 0.001, (back + front) / 2]} rotation={[-Math.PI / 2, 0, 0]} material={material} receiveShadow>
      <planeGeometry args={[width, depth]} />
    </mesh>
  );
}
