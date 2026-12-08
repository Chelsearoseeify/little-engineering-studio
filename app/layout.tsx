import type { Metadata } from 'next';
import { Caveat, DM_Sans, Fraunces } from 'next/font/google';
import './globals.css';

const fraunces = Fraunces({
  variable: '--font-fraunces',
  subsets: ['latin'],
  style: ['normal', 'italic'],
});

const dmSans = DM_Sans({
  variable: '--font-dm-sans',
  subsets: ['latin'],
});

/** Handwriting on the pinboard's TODO note (drawn on a canvas in 3D). Not preloaded: it's never above the fold. */
const caveat = Caveat({
  variable: '--font-caveat',
  subsets: ['latin'],
  weight: '600',
  preload: false,
});

export const metadata: Metadata = {
  title: 'Selene — The Little Engineering Studio',
  description:
    'Software engineer specializing in frontend development, with a soft spot for thoughtful design and intuitive experiences.',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" className={`${fraunces.variable} ${dmSans.variable} ${caveat.variable}`}>
      <body>{children}</body>
    </html>
  );
}
