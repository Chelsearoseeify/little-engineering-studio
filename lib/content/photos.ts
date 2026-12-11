/**
 * Photos pinned as polaroids on the pinboard, with the caption handwritten on
 * the back (click a polaroid to flip it). Images live in /public/photos (square
 * crops, except the skates: portrait, to keep the skates in). Keep captions
 * short: they're written on one line and shrink to fit the width.
 */
export interface Photo {
  src: string;
  caption: string;
}

export const PHOTOS = {
  glencoe: { src: '/photos/glencoe.jpg', caption: 'scotland' },
  mouseEars: { src: '/photos/mouse-ears.jpg', caption: 'squeak.' },
  strawHat: { src: '/photos/straw-hat.jpg', caption: 'out of office' },
  foggyHike: { src: '/photos/foggy-hike.jpg', caption: 'low visibility' },
  inlineSkates: { src: '/photos/inline-skates.jpg', caption: 'in beta' },
} satisfies Record<string, Photo>;
