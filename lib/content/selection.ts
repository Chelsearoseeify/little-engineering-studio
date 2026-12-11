import type { JourneyCategory } from './journey';

/** A clicked note or book. */
export interface Selection {
  kind: 'note' | 'book';
  index: number;
  /** A category note on the pinboard: open the journey filtered to it. */
  category?: JourneyCategory;
}
