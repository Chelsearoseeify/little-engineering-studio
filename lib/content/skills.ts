/**
 * Skills & toolkit, behind the bookshelf. Meaningful categories rather than one
 * book per technology; each explains how the tools are used, no proficiency bars.
 *
 * Every tool listed is used in my repositories: Akamas Studio UI, Akamas Vivo UI,
 * Autune, Eatsy and the projects in Selected work.
 */

export interface SkillCategory {
  id: string;
  title: string;
  /** Short name on the shelf tag under the category's books. */
  shelfLabel: string;
  /** How I use these, in prose. */
  description: string;
  tools: string[];
}

export const SKILL_CATEGORIES: SkillCategory[] = [
  {
    id: 'languages',
    shelfLabel: 'Languages',
    title: 'Languages & frameworks',
    description:
      'TypeScript and React every day. Next.js for the products (Akamas Studio, Akamas Vivo, Eatsy), Vite for smaller apps and PWAs. Python and Streamlit for the first Akamas Vivo interface, Capacitor to ship a web app to Android, React Three Fiber for this studio.',
    tools: [
      'TypeScript',
      'JavaScript',
      'React',
      'Next.js',
      'Vite',
      'HTML',
      'CSS',
      'Sass',
      'Python',
      'Streamlit',
      'Capacitor',
      'Three.js',
      'React Three Fiber',
      'Shopify Liquid',
    ],
  },
  {
    id: 'architecture',
    shelfLabel: 'Architecture',
    title: 'Application architecture & data',
    description:
      'Apps organized by domain, so each area owns its data and logic. Server state in React Query, small client stores in Zustand, and state in the URL when it should be shareable. Typed from the API to the screen: GraphQL codegen at work, Hono and Drizzle on my own projects, and local-first storage when an app has to work offline.',
    tools: [
      'TanStack Query',
      'Zustand',
      'nuqs',
      'GraphQL',
      'GraphQL Code Generator',
      'Hono',
      'Drizzle',
      'PostgreSQL (Neon)',
      'Turso',
      'Dexie (IndexedDB)',
      'Auth0',
      'Keycloak',
    ],
  },
  {
    id: 'design-systems',
    shelfLabel: 'Design systems',
    title: 'Design systems & UI engineering',
    description:
      'Autune, from the tokens up: tokens generated with Style Dictionary and synced to Figma through Tokens Studio, components on React Aria for accessible behaviour, styles in vanilla-extract, documented in Storybook. Plus an MCP server so AI coding agents use the components correctly. And data-heavy screens: tables and charts for studies, experiments and recommendations.',
    tools: [
      'Design tokens',
      'Style Dictionary',
      'Tokens Studio',
      'Figma',
      'React Aria',
      'vanilla-extract',
      'CSS Modules',
      'Storybook',
      'Chromatic',
      'Model Context Protocol',
      'TanStack Table',
      'Highcharts',
      'Recharts',
      'amCharts',
      'Ant Design',
      'Radix UI',
      'Tailwind CSS',
    ],
  },
  {
    id: 'quality',
    shelfLabel: 'Quality',
    title: 'Testing, accessibility & code quality',
    description:
      'Automated accessibility checks and visual regression on every component story, end-to-end tests with Playwright (Cypress on the older app), unit tests with Jest or Vitest. Lint rules that stop design-system drift, dead code and duplication before they are merged.',
    tools: [
      'Playwright',
      'Cypress',
      'Jest',
      'Vitest',
      'Testing Library',
      'Knip',
      'Prettier',
      'Husky',
    ],
  },
  {
    id: 'workflow',
    shelfLabel: 'Workflow',
    title: 'Tools & workflows',
    description:
      'Monorepos with Turborepo, releases with Changesets and Conventional Commits. Deploys on Vercel, Docker images for the Akamas apps, PostHog for product analytics, and Claude Code as an everyday pair.',
    tools: ['Git', 'GitHub', 'Turborepo', 'Changesets', 'Vercel', 'Docker', 'PostHog', 'Claude Code'],
  },
];
