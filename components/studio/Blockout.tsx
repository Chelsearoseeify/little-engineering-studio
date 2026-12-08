'use client';

import { Suspense } from 'react';
import { RoundedBox } from '@react-three/drei';
import { ASSETS } from '@/lib/assets';
import type { Selection } from '@/lib/content';
import { DESK_TOP, LAYOUT } from '@/lib/layout';
import type { Materials } from '@/lib/materials';
import { Asset } from './Asset';
import { Cable } from './desk/Cable';
import { Coffee } from './desk/Coffee';
import { BlockoutDesk } from './desk/Desk';
import { DeskProps } from './desk/DeskProps';
import { Lamp } from './desk/Lamp';
import { Laptop } from './desk/Laptop';
import { Monitor } from './desk/Monitor';
import { BlockoutMug } from './desk/Mug';
import { TalkingMug } from './desk/TalkingMug';
import { Receipt } from './desk/Receipt';
import { Chair } from './floor/Chair';
import { FloorLamp } from './floor/FloorLamp';
import { HangingChair } from './floor/HangingChair';
import { Plant } from './floor/Plant';
import { Room } from './room/Room';
import { WallDecor } from './wall/WallDecor';

/**
 * Everything in the room, composed in one place. Parts live in area folders
 * (desk/, floor/, wall/, window/, room/). Imported models load behind
 * <Suspense>, with a primitive blockout of the same footprint as fallback.
 */

interface BlockoutProps {
  materials: Materials;
  onSelectMonitor: () => void;
  onSelectLaptop: () => void;
  onSelectReceipt: () => void;
  reducedMotion: boolean;
  selection: Selection | null;
  onSelectItem: (item: Selection) => void;
}

export function Blockout({ materials, onSelectMonitor, onSelectLaptop, onSelectReceipt, reducedMotion, selection, onSelectItem }: BlockoutProps) {
  return (
    <group>
      <Room m={materials} reducedMotion={reducedMotion} />
      <WallDecor m={materials} selection={selection} onSelectItem={onSelectItem} />
      {/* Real model; the blockout desk shows while it loads */}
      <Suspense fallback={<BlockoutDesk m={materials} />}>
        <Asset spec={ASSETS.deskSetDesk} position={LAYOUT.desk.frame.position} materials={materials} />
      </Suspense>
      <Monitor m={materials} onSelect={onSelectMonitor} reducedMotion={reducedMotion} />
      <Suspense
        fallback={
          <RoundedBox args={[0.38, 0.02, 0.13]} radius={0.008} position={[LAYOUT.desk.keyboard.position[0], DESK_TOP + 0.01, LAYOUT.desk.keyboard.position[2]]} material={materials.plastic} castShadow />
        }
      >
        <Asset spec={ASSETS.computerKeyboard} {...LAYOUT.desk.keyboard} materials={materials} />
      </Suspense>
      <Suspense fallback={null}>
        <Laptop m={materials} onSelect={onSelectLaptop} />
      </Suspense>
      <Cable m={materials} />
      <Suspense fallback={<BlockoutMug m={materials} />}>
        <TalkingMug>
          {(braces) => (
            <>
              <Asset spec={ASSETS.coffeeMug} position={LAYOUT.desk.mug.position} materials={materials} />
              <Coffee m={materials} reducedMotion={reducedMotion} braces={braces} />
            </>
          )}
        </TalkingMug>
      </Suspense>
      <Lamp m={materials} />
      <FloorLamp m={materials} />
      <DeskProps m={materials} />
      <Suspense fallback={null}>
        <Asset spec={ASSETS.notepad} {...LAYOUT.desk.notepad} materials={materials} />
      </Suspense>
      <Receipt m={materials} onSelect={onSelectReceipt} />
      <Suspense fallback={null}>
        <Asset spec={ASSETS.floorCushionCream} {...LAYOUT.floor.cushions[0]} materials={materials} />
        <Asset spec={ASSETS.floorCushionMauve} {...LAYOUT.floor.cushions[1]} materials={materials} />
      </Suspense>
      <Suspense fallback={<Chair m={materials} />}>
        <Asset
          spec={ASSETS.officeChair}
          position={LAYOUT.floor.chair.position}
          rotationY={LAYOUT.floor.chair.rotationY}
          materials={materials}
        />
      </Suspense>
      <Suspense fallback={<Plant m={materials} />}>
        <Asset spec={ASSETS.monstera} position={LAYOUT.floor.plant.position} materials={materials} />
      </Suspense>
      <Suspense fallback={null}>
        <HangingChair m={materials} />
      </Suspense>
      <Suspense fallback={null}>
        <Asset spec={ASSETS.zzPlant} {...LAYOUT.desk.plant} materials={materials} />
      </Suspense>
      <Suspense fallback={null}>
        <Asset spec={ASSETS.indoorPlant} {...LAYOUT.window.sillPlant} materials={materials} />
      </Suspense>
      {/* More plants: one per Suspense so each shows as soon as it loads */}
      <Suspense fallback={null}>
        <Asset spec={ASSETS.smallPlant} {...LAYOUT.wall.shelfPlant} materials={materials} />
      </Suspense>
      <Suspense fallback={null}>
        <Asset spec={ASSETS.pothosStand} {...LAYOUT.wall.shelfPothos} materials={materials} />
      </Suspense>
      <Suspense fallback={null}>
        <Asset spec={ASSETS.tallPlant} {...LAYOUT.floor.tallPlant} materials={materials} />
      </Suspense>
    </group>
  );
}
