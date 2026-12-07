/**
 * Content behind the clickable pinboard notes and shelf books.
 * Order matches the 3D items: notes in `NOTES` (WallDecor.tsx), books in
 * `UPRIGHT_BOOKS` then `STACKED_BOOKS`.
 *
 * PLACEHOLDER copy — replace with real notes and books.
 */

export interface PinboardNote {
  title: string;
  body: string;
}

export interface ShelfBook {
  title: string;
  author: string;
  note: string;
}

export const PINBOARD_NOTES: PinboardNote[] = [
  { title: 'Hello, I’m Selene', body: 'Placeholder: a short intro — who you are, where you work, what you care about.' },
  { title: 'What I’m working on', body: 'Placeholder: the project or problem currently on your desk.' },
  { title: 'Principles', body: 'Placeholder: a few principles you build by (accessibility, performance, clarity…).' },
  { title: 'Learning', body: 'Placeholder: a technology or skill you are learning right now.' },
  { title: 'Off the clock', body: 'Placeholder: hobbies, a city you love, something personal.' },
  { title: 'Say hi', body: 'Placeholder: how to reach you — email, LinkedIn, GitHub.' },
];

export const SHELF_BOOKS: ShelfBook[] = [
  { title: 'Book one', author: 'Author', note: 'Placeholder: why this book matters to you.' },
  { title: 'Book two', author: 'Author', note: 'Placeholder: why this book matters to you.' },
  { title: 'Book three', author: 'Author', note: 'Placeholder: why this book matters to you.' },
  { title: 'Book four', author: 'Author', note: 'Placeholder: why this book matters to you.' },
  { title: 'Book five', author: 'Author', note: 'Placeholder: why this book matters to you.' },
  { title: 'Book six', author: 'Author', note: 'Placeholder: why this book matters to you.' },
  { title: 'Book seven', author: 'Author', note: 'Placeholder: why this book matters to you.' },
  { title: 'Book eight', author: 'Author', note: 'Placeholder: why this book matters to you.' },
  { title: 'Book nine', author: 'Author', note: 'Placeholder: why this book matters to you.' },
  { title: 'Book ten', author: 'Author', note: 'Placeholder: why this book matters to you.' },
];

/** A clicked note or book. */
export interface Selection {
  kind: 'note' | 'book';
  index: number;
}
