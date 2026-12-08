'use client';

import { LAYOUT } from '@/lib/layout';
import type { Vec3 } from '@/lib/math';
import { Segment } from '../shared/Rod';
import type { PartProps } from '../shared/partProps';

/** Tripod floor lamp: three wooden legs meeting under a drum shade, bulb inside. */
const FLOOR_LAMP = { legSpread: 0.22, apex: 1.22, shadeY: 1.4, shadeHeight: 0.3, shadeTop: 0.16, shadeBottom: 0.21 };
const TRIPOD_APEX: Vec3 = [0, FLOOR_LAMP.apex, 0];
const TRIPOD_FEET: Vec3[] = [0, 1, 2].map((i) => {
  const a = (i / 3) * Math.PI * 2 + 0.4;
  return [Math.cos(a) * FLOOR_LAMP.legSpread, 0.012, Math.sin(a) * FLOOR_LAMP.legSpread] as Vec3;
});

export function FloorLamp({ m }: PartProps) {
  const { shadeY, shadeHeight, shadeTop, shadeBottom } = FLOOR_LAMP;
  return (
    <group position={LAYOUT.floor.lamp.position}>
      {TRIPOD_FEET.map((foot, i) => (
        <Segment key={i} from={foot} to={TRIPOD_APEX} radius={0.012} material={m.wood} />
      ))}
      {/* Center stem from the apex up into the shade */}
      <Segment from={TRIPOD_APEX} to={[0, shadeY - 0.02, 0]} radius={0.008} material={m.device} />
      <mesh position={[0, shadeY, 0]} material={m.lampShade} castShadow>
        <cylinderGeometry args={[shadeTop, shadeBottom, shadeHeight, 40, 1, true]} />
      </mesh>
      <mesh position={LAYOUT.floor.lamp.bulb} material={m.bulb}>
        <sphereGeometry args={[0.04, 20, 14]} />
      </mesh>
    </group>
  );
}
