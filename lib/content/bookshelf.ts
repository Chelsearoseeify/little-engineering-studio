/**
 * Content behind the clickable shelf books. Order matches the 3D books:
 * `UPRIGHT_BOOKS` then `STACKED_BOOKS` (WallDecor.tsx).
 *
 * PLACEHOLDER copy — replace with real books.
 */

export interface ShelfBook {
  title: string;
  author: string;
  note: string;
}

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
