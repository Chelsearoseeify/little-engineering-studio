import type { Selection } from '@/lib/content';
import type { Materials } from '@/lib/materials';

export interface ItemProps {
  m: Materials;
  index: number;
  selected: boolean;
  onSelectItem: (item: Selection) => void;
}
