/**
 * Work: what I'm doing now (Current) and what I've built (Selected).
 * Opened from the monitor (Current), the laptop, the nav and /work/* URLs (Selected).
 *
 * Selected work comes from my public repositories. Current work must stay
 * publicly shareable: nothing confidential about Akamas.
 */

export interface CurrentWorkProject {
  name: string;
  period: string;
  description: string;
  highlights: string[];
  link?: { label: string; href: string };
}

export interface CurrentWork {
  company: string;
  companyUrl: string;
  role: string;
  period: string;
  /** What the company does. */
  about: string;
  products: { name: string; description: string }[];
  /** What I do there, in a sentence or two. */
  summary: string;
  projects: CurrentWorkProject[];
}

/**
 * Product copy follows Akamas's official product descriptions; project facts
 * come from the repositories. Keep it public: no customers, internal tools,
 * tickets or roadmap.
 */
export const CURRENT_WORK: CurrentWork = {
  company: 'Akamas',
  companyUrl: 'https://www.akamas.io',
  role: 'Frontend Engineer',
  period: '2021 – present',
  about:
    'Akamas makes AI-powered optimization software. Its products find the right configuration for an application and every layer under it: the runtime, the containers, the autoscalers, the database and the machines.',
  products: [
    {
      name: 'Akamas Vivo',
      description:
        'Software as a service that optimizes applications on Kubernetes for cost, performance and reliability at the same time. It reads the monitoring a team already has, models every layer from the Java, Node.js or .NET runtime to the node groups, and recommends changes the team applies as a command, a YAML snippet or a pull request.',
    },
    {
      name: 'Akamas Studio',
      description:
        'Installed on the customer’s own infrastructure, it finds the best configuration by experiment: it applies a configuration, runs the team’s own load test, measures the result and lets AI choose what to try next, before a change reaches production.',
    },
  ],
  summary:
    'I build the interfaces of both products and Autune, the design system they share: turning studies, findings, recommendations and scores into screens people can understand and act on.',
  projects: [
    {
      name: 'Akamas Vivo UI',
      period: '2025 – present',
      description:
        'The web app of Akamas Vivo. I worked on its first interface, built in Streamlit, then on its rebuild as a Next.js application, where I’m the main author.',
      highlights: [
        'Next.js, React and TypeScript, organized by domain so each area owns its data and logic',
        'Built on Autune, with design-system checks that stop new drift from being merged',
        'Accessibility (axe) and visual regression tests on every component story, in light and dark themes',
      ],
    },
    {
      name: 'Autune',
      period: '2025 – present',
      description:
        'Akamas’s design system. I started it from scratch with a colleague, then grew it into the shared foundation of the Akamas Vivo and Akamas Studio interfaces, and I maintain it today.',
      highlights: [
        'Design tokens, an icon set and more than 50 React components',
        'A documentation website with Storybook',
        'An MCP server that lets AI coding agents discover the components and use them correctly',
      ],
    },
    {
      name: 'Akamas Studio UI',
      period: '2021 – present',
      description:
        'The web app where teams set up optimization studies, follow their experiments and analyse the results. My first Akamas project, and one I’ve worked on ever since.',
      highlights: ['Next.js, React and TypeScript', 'Charts and views for studies, experiments and their results'],
    },
  ],
};

export type ProjectKind = 'professional' | 'freelance' | 'personal' | 'experiment';

export const PROJECT_KIND_LABELS: Record<ProjectKind, string> = {
  professional: 'Professional',
  freelance: 'Freelance',
  personal: 'Personal',
  experiment: 'Experiment',
};

/** The shape every case study follows, once written. */
export interface CaseStudy {
  problem: string;
  role: string;
  decisions: string;
  implementation: string;
  tradeoffs: string;
  outcomes: string;
}

export interface Project {
  /** Stable id: used for links from the journey timeline, and later for case study URLs. */
  id: string;
  title: string;
  kind: ProjectKind;
  period?: string;
  summary: string;
  highlights?: string[];
  stack: string[];
  links?: { repo?: string; live?: string };
  caseStudy?: CaseStudy;
}

export const SELECTED_WORK: Project[] = [
  {
    id: 'eatsy',
    title: 'Eatsy',
    kind: 'personal',
    period: '2024 – present',
    summary:
      'A nutrition planning app, and the main thing I’m building right now, together with nutrition professionals. A nutritionist sets up each patient’s plan; Eatsy turns it into a real week of meals, then into the shopping list and the pantry, so following a diet takes fewer decisions.',
    highlights: [
      'Body metrics (BMI, BMR, TDEE) and a Mediterranean macronutrient split, with portions from the Italian LARN reference values',
      'Weeks proposed from templates and preferences, and a recipe library filtered by effort and traits',
      'A pantry that puts what spoils first on top, barcode scanning, and a shopping list that syncs across devices and family members',
      'A staff area for ingredients, portions, templates and patients, over its own API',
      'Built on Autune, the design system I started from scratch and still grow',
    ],
    stack: ['Next.js', 'React', 'TypeScript', 'React Query', 'Zustand', 'Autune', 'Hono', 'Drizzle', 'Neon Postgres', 'Auth0'],
  },
  {
    id: 'frati',
    title: 'Frati',
    kind: 'freelance',
    period: '2024 – present',
    summary:
      'Custom work on the Shopify store of Frati, a shop from Parma: a theme built on Shopify’s Dawn, extended one feature at a time.',
    highlights: [
      'EU right-of-withdrawal button for online purchases',
      'Meta Pixel tracking for product views and add-to-cart',
      'Product disclosures and perishability details on product pages',
      'Minimum order for shipping shown in the cart',
    ],
    stack: ['Shopify', 'Liquid', 'JavaScript'],
    links: { repo: 'https://github.com/Chelsearoseeify/frati', live: 'https://www.fratiparma1947.it' },
  },
  {
    id: 'habit-hamster',
    title: 'Habit Hamster',
    kind: 'personal',
    period: '2026',
    summary:
      'A habit app inspired by James Clear’s Atomic Habits, and built around its ideas. It isn’t about doing more: it reduces decisions by always showing one obvious next action, and counts every completion as a vote for the person you want to become.',
    highlights: [
      'Offline first: data lives on the device, in IndexedDB',
      'Android app that syncs hydration and nutrition from Health Connect and Samsung Health',
      'Monorepo with the web app, an API and shared types',
    ],
    stack: ['React', 'TypeScript', 'Vite', 'Tailwind CSS', 'Dexie', 'Capacitor'],
    links: { repo: 'https://github.com/Chelsearoseeify/habit-hamster' },
  },
  {
    id: 'taccuino-allenatori',
    title: 'Taccuino degli Allenatori',
    kind: 'personal',
    period: '2026',
    summary:
      'Companion app for the Pokémon tabletop RPG campaign our group plays: one sheet per character and per Pokémon, with real Pokédex data from PokeAPI.',
    highlights: [
      'Game state shared across everyone’s phones through a Vercel function over Turso, with versioned documents so concurrent edits don’t overwrite each other',
      'Phones keep a local copy of everything and sync their changes back',
    ],
    stack: ['React', 'TypeScript', 'Vite', 'Tailwind CSS', 'Turso'],
  },
  {
    id: 'pac-tracker',
    title: 'PAC Tracker',
    kind: 'personal',
    period: '2026',
    summary:
      'Replaces the spreadsheet I copied every six months to follow an ETF savings plan: enter the real market values and it works out the rebalancing and the new monthly contributions, then archives the semester as read-only history.',
    highlights: [
      'Formulas checked one to one against the original spreadsheet',
      'Charts of wealth against contributions, value per ETF and how the plan evolves',
      'Monorepo with a React app, a Hono API and a shared core package, on Vercel and Turso',
    ],
    stack: ['React', 'TypeScript', 'Recharts', 'Radix UI', 'Hono', 'Turso'],
    links: { repo: 'https://github.com/Chelsearoseeify/pac-tracker' },
  },
  {
    id: 'little-engineering-studio',
    title: 'The Little Engineering Studio',
    kind: 'experiment',
    period: '2026',
    summary: 'This portfolio: a cozy 3D studio where the objects in the room open the different parts of my story.',
    highlights: [
      'A React Three Fiber scene, with every imported model credited',
      'Everything also reachable without the 3D: navigation, direct URLs, keyboard and reduced motion',
    ],
    stack: ['Next.js', 'React Three Fiber', 'TypeScript'],
    links: {
      repo: 'https://github.com/Chelsearoseeify/little-engineering-studio',
      live: 'https://little-engineering-studio.vercel.app',
    },
  },
];

export function findProject(id: string): Project | undefined {
  return SELECTED_WORK.find((p) => p.id === id);
}
