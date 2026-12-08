'use client';

import { useEffect, useMemo } from 'react';
import { useGLTF } from '@react-three/drei';
import {
  Box3,
  BufferAttribute,
  type BufferGeometry,
  DoubleSide,
  type Material,
  Mesh,
  type MeshStandardMaterial,
  type Object3D,
  type Texture,
  Vector3,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { AssetSpec } from '@/lib/assets';
import type { MaterialRole, Materials } from '@/lib/materials';
import type { Vec3 } from '@/lib/math';

interface AssetProps {
  spec: AssetSpec;
  position: Vec3;
  rotationY?: number;
  materials: Materials;
  /** Color texture drawn in code, applied to every part through the model's own UVs (e.g. the receipt print). */
  map?: Texture;
}

interface Part {
  geometry: BufferGeometry;
  role: MaterialRole;
  position: Vec3;
  /** Model texture whose alpha cuts the part's shape (see AssetSpec.cutout). */
  cutoutMap?: Texture;
}

/**
 * Generic loader for imported models:
 * 1. Bake every mesh into model space (node transforms applied to geometry).
 * 2. Fit: scale to the target size in meters, pivot at bottom-center, sitting on y = 0.
 * 3. Re-material: mesh/material name → role from the shared material set.
 * 4. Optionally rebuild box-shaped parts as rounded boxes.
 *
 * The result is plain meshes using our materials — the model's own materials
 * and textures are discarded, except the alpha of `cutout` parts. A `map`
 * prop can add a texture made in code instead.
 */
export function Asset({ spec, position, rotationY = 0, materials, map }: AssetProps) {
  const { scene } = useGLTF(spec.url);
  const parts = useMemo(() => buildParts(scene, spec), [scene, spec]);

  // Cutout parts: role material + the model's texture (white-ish mask, alpha = shape).
  // With a `map` prop: role material tinted by that texture, both sides visible.
  const partMaterials = useMemo(
    () =>
      parts.map((part): Material => {
        const base = materials[part.role];
        if (map) {
          const material = (base as MeshStandardMaterial).clone();
          material.map = map;
          material.side = DoubleSide;
          return material;
        }
        if (!part.cutoutMap) return base;
        const material = (base as MeshStandardMaterial).clone();
        material.map = part.cutoutMap;
        material.alphaTest = 0.5;
        material.alphaToCoverage = true; // smooth cutout edges with MSAA
        material.side = DoubleSide;
        return material;
      }),
    [parts, materials, map],
  );

  useEffect(() => () => parts.forEach((p) => p.geometry.dispose()), [parts]);
  // Dispose only our clones; shared role materials and the cached texture stay.
  useEffect(
    () => () => partMaterials.forEach((m, i) => m !== materials[parts[i].role] && m.dispose()),
    [partMaterials, parts, materials],
  );

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {parts.map((part, i) => (
        <mesh key={i} geometry={part.geometry} position={part.position} material={partMaterials[i]} castShadow receiveShadow>
          {/* Shadows follow the cutout too (otherwise leaf cards cast solid rectangles) */}
          {part.cutoutMap && <meshDepthMaterial attach="customDepthMaterial" map={part.cutoutMap} alphaTest={0.5} />}
        </mesh>
      ))}
    </group>
  );
}

function buildParts(scene: Object3D, spec: AssetSpec): Part[] {
  const root = scene.clone(true);
  if (spec.rotation) root.rotation.set(...spec.rotation);
  root.rotation.y += spec.rotationY ?? 0;
  root.updateMatrixWorld(true);

  // 1. Bake meshes into model space.
  const baked: { geometry: BufferGeometry; role: MaterialRole; isBox: boolean; cutoutMap?: Texture }[] = [];
  root.traverse((obj) => {
    if (!(obj instanceof Mesh)) return;
    const geometry = bakeGeometry(obj, spec.planarUV?.includes(obj.name) ?? false);
    const material = (Array.isArray(obj.material) ? obj.material[0] : obj.material) as MeshStandardMaterial | undefined;
    const cutoutMap = spec.cutout?.includes(obj.name) ? (material?.map ?? undefined) : undefined;
    baked.push({
      geometry,
      role: resolveRole(spec.materials, obj.name, material?.name),
      isBox: isBoxGeometry(geometry),
      cutoutMap,
    });
  });

  // 2. Fit: overall bounds → per-axis scale, pivot at bottom-center.
  const bounds = new Box3();
  for (const b of baked) {
    b.geometry.computeBoundingBox();
    bounds.union(b.geometry.boundingBox!);
  }
  const size = bounds.getSize(new Vector3());
  const scale = fitScale(size, spec.fit);
  const pivot = new Vector3((bounds.min.x + bounds.max.x) / 2, bounds.min.y, (bounds.min.z + bounds.max.z) / 2);

  return baked.map(({ geometry, role, isBox, cutoutMap }) => {
    const box = geometry.boundingBox!;
    const center = box.getCenter(new Vector3()).sub(pivot).multiply(scale);

    // 4. Rounded rebuild: exact size of the part at its final scale.
    if (spec.roundBoxes && isBox) {
      const partSize = box.getSize(new Vector3()).multiply(scale);
      const radius = Math.min(spec.roundBoxes, Math.min(partSize.x, partSize.y, partSize.z) * 0.45);
      geometry.dispose();
      return { geometry: new RoundedBoxGeometry(partSize.x, partSize.y, partSize.z, 3, radius), role, position: center.toArray() };
    }

    geometry.translate(-pivot.x, -pivot.y, -pivot.z);
    geometry.scale(scale.x, scale.y, scale.z);
    geometry.computeVertexNormals();
    return { geometry, role, position: [0, 0, 0] as Vec3, cutoutMap };
  });
}

/**
 * Geometry with the mesh's world transform applied. Optimized files store
 * positions as quantized integers (meshopt / KHR_mesh_quantization); applying a
 * transform to those would clamp values, so positions are converted to floats first.
 */
function bakeGeometry(mesh: Mesh, planarUV: boolean): BufferGeometry {
  const geometry = (mesh.geometry as BufferGeometry).clone();
  const pos = geometry.getAttribute('position');
  if (planarUV) addPlanarUV(geometry);
  const floats = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    floats[i * 3] = pos.getX(i);
    floats[i * 3 + 1] = pos.getY(i);
    floats[i * 3 + 2] = pos.getZ(i);
  }
  geometry.setAttribute('position', new BufferAttribute(floats, 3));
  geometry.deleteAttribute('normal'); // recomputed after transforms
  geometry.applyMatrix4(mesh.matrixWorld);
  geometry.computeVertexNormals();
  return geometry;
}

/**
 * UVs by planar projection in the mesh's own space (before baking, so a tilted
 * part still maps square-on): u along the largest bounds axis, v along the
 * second, each 0..1 over the bounds.
 */
function addPlanarUV(geometry: BufferGeometry) {
  const pos = geometry.getAttribute('position');
  geometry.computeBoundingBox();
  const { min, max } = geometry.boundingBox!;
  const size = [max.x - min.x, max.y - min.y, max.z - min.z];
  const [a, b] = [0, 1, 2].sort((i, j) => size[j] - size[i]);
  const lo = min.toArray();
  const uv = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    const p = [pos.getX(i), pos.getY(i), pos.getZ(i)];
    uv[i * 2] = (p[a] - lo[a]) / size[a];
    uv[i * 2 + 1] = (p[b] - lo[b]) / size[b];
  }
  geometry.setAttribute('uv', new BufferAttribute(uv, 2));
}

function fitScale(size: Vector3, fit: AssetSpec['fit']) {
  const given = [
    fit.width !== undefined ? fit.width / size.x : undefined,
    fit.height !== undefined ? fit.height / size.y : undefined,
    fit.depth !== undefined ? fit.depth / size.z : undefined,
  ];
  const defined = given.filter((v): v is number => v !== undefined);
  const fallback = defined.length ? defined.reduce((a, b) => a + b, 0) / defined.length : 1;
  return new Vector3(given[0] ?? fallback, given[1] ?? fallback, given[2] ?? fallback);
}

function resolveRole(map: AssetSpec['materials'], meshName: string, materialName?: string): MaterialRole {
  return map[meshName] ?? (materialName ? map[materialName] : undefined) ?? map['*'] ?? 'plastic';
}

/** An axis-aligned box: every vertex sits on one of the 8 corners of its bounds. */
function isBoxGeometry(geometry: BufferGeometry) {
  const pos = geometry.getAttribute('position');
  if (!pos || pos.count > 36) return false;
  geometry.computeBoundingBox();
  const { min, max } = geometry.boundingBox!;
  const eps = 1e-4 * Math.max(max.x - min.x, max.y - min.y, max.z - min.z);
  const onEdge = (v: number, a: number, b: number) => Math.abs(v - a) < eps || Math.abs(v - b) < eps;
  for (let i = 0; i < pos.count; i++) {
    if (!onEdge(pos.getX(i), min.x, max.x) || !onEdge(pos.getY(i), min.y, max.y) || !onEdge(pos.getZ(i), min.z, max.z)) return false;
  }
  return true;
}
