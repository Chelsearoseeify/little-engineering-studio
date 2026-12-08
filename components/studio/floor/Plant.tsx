'use client';

import { LAYOUT } from '@/lib/layout';
import type { PartProps } from '../shared/partProps';

interface Leaf {
  yaw: number;
  tilt: number;
  length: number;
}

/** Deterministic leaf layout: two rings, golden-angle spacing, no Math.random. */
function makeLeaves(): Leaf[] {
  const leaves: Leaf[] = [];
  const golden = 2.39996;
  for (let i = 0; i < 12; i++) {
    const outer = i < 7;
    leaves.push({
      yaw: i * golden,
      tilt: outer ? 0.85 + (i % 3) * 0.1 : 0.25 + (i % 2) * 0.15,
      length: outer ? 0.26 + (i % 2) * 0.04 : 0.34,
    });
  }
  return leaves;
}

const LEAVES = makeLeaves();

export function Plant({ m }: PartProps) {
  return (
    <group position={LAYOUT.floor.plant.position}>
      <mesh position={[0, 0.18, 0]} material={m.ceramic} castShadow receiveShadow>
        <cylinderGeometry args={[0.2, 0.15, 0.36, 32]} />
      </mesh>
      <mesh position={[0, 0.36, 0]} rotation={[Math.PI / 2, 0, 0]} material={m.ceramic} castShadow>
        <torusGeometry args={[0.195, 0.02, 12, 32]} />
      </mesh>
      <mesh position={[0, 0.35, 0]} material={m.soil}>
        <cylinderGeometry args={[0.185, 0.185, 0.02, 32]} />
      </mesh>
      {LEAVES.map((leaf, i) => (
        <LeafMesh key={i} leaf={leaf} m={m} />
      ))}
    </group>
  );
}

function LeafMesh({ leaf, m }: PartProps & { leaf: Leaf }) {
  return (
    <group position={[0, 0.34, 0]} rotation={[0, leaf.yaw, 0]}>
      <group rotation={[leaf.tilt, 0, 0]}>
        <mesh position={[0, leaf.length, 0]} scale={[0.085, leaf.length, 0.028]} material={m.leaf} castShadow>
          <sphereGeometry args={[1, 20, 14]} />
        </mesh>
      </group>
    </group>
  );
}
