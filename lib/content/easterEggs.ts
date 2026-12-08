/**
 * Easter eggs: little things objects in the room say when clicked. Just for
 * fun, not sections: they don't change the URL. Shown in a speech bubble,
 * in random order, each line once before any repeats.
 */

/** The coffee mug on the desk. Facts are real; the opinions are the mug's own. */
export const MUG_QUIPS: string[] = [
  'Compiling motivation…',
  'Works on my machine.',
  'Powered by curiosity. And questionable amounts of caffeine.',
  'I’m not empty, I’m lazy loaded.',
  'Refill pending. Please don’t await me.',
  'Hot reload, but make it coffee.',
  'git commit -m "more coffee"',
  'Have you tried turning the kettle off and on again?',
  'Is it a bug or a feature? Ask me after the second cup.',
  'Dark mode, but drinkable.',
  'Every great feature started with “just one more cup”.',
  'No, I won’t review your MR. I’m a mug.',
  'Shh. The plant is listening.',
  'I’ve seen things. Mostly Storybook.',
  'Fun fact: coffee beans are seeds. I’m basically a cup of plant ambition.',
  'Espresso comes from “pressed out”. Like me before a release.',
  'Decaf still has a little caffeine. Trust nobody.',
  'Java was named after coffee. That explains a lot.',
];

/**
 * The sticky note on the pinboard that isn't part of the timeline. Each click
 * crosses out the current line and writes the next: every pair is a promise,
 * then what actually happened. After the last one it starts over.
 */
export const TODO_NOTES: [string, string][] = [
  ['Stop adding features to this portfolio.', 'Add one more feature.'],
  ['Finish the case studies.', 'Add another easter egg instead.'],
  ['Write the Journey section.', 'Rearrange the books again.'],
  ['Ship it.', 'Just one more tweak to the lighting.'],
  ['Fix the bug.', 'Rename the bug to “feature”.'],
  ['Write tests.', 'Write a TODO to write tests.'],
  ['Clean up the CSS.', 'Add !important. Just this once.'],
  ['Update dependencies.', 'Pretend I didn’t see that warning.'],
  ['Delete unused code.', 'Comment it out. Just in case.'],
  ['Go to bed early.', 'Fix one tiny thing first.'],
  ['Read the docs.', 'Ask Claude to read the docs.'],
  ['Use the design tokens.', 'Invent a new shade of lavender.'],
  ['One button style.', 'Seven button styles, all “primary”.'],
  ['Name the colors properly.', 'lavender-2-final-FINAL.'],
  ['Water the plants.', 'Ask the mug how the plants are doing.'],
  ['Buy fewer books.', 'Buy a bigger shelf.'],
];
