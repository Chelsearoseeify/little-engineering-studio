/** A clicked note or book. */
export interface Selection {
  kind: 'note' | 'book';
  index: number;
}
