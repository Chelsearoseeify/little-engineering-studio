/**
 * Content behind the clickable pinboard notes. Order matches `NOTES` in WallDecor.tsx.
 *
 * PLACEHOLDER copy — replace with real notes.
 */

export interface PinboardNote {
  title: string;
  body: string;
}

export const PINBOARD_NOTES: PinboardNote[] = [
  { title: 'Hello, I’m Selene', body: 'Placeholder: a short intro — who you are, where you work, what you care about.' },
  { title: 'What I’m working on', body: 'Placeholder: the project or problem currently on your desk.' },
  { title: 'Principles', body: 'Placeholder: a few principles you build by (accessibility, performance, clarity…).' },
  { title: 'Learning', body: 'Placeholder: a technology or skill you are learning right now.' },
  { title: 'Off the clock', body: 'Placeholder: hobbies, a city you love, something personal.' },
  { title: 'Say hi', body: 'Placeholder: how to reach you — email, LinkedIn, GitHub.' },
];
