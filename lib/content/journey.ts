/**
 * My journey: education, career and freelance milestones, shown as a
 * chronological timeline when the pinboard (or Journey in the nav) is opened.
 * The 3D board doesn't need to follow this order; the timeline does.
 *
 * Authored newest first, main job on top. Source: Italian CV (2021) plus later roles.
 */

export type JourneyCategory = 'education' | 'career' | 'freelance';

export const JOURNEY_CATEGORY_LABELS: Record<JourneyCategory, string> = {
  education: 'Education',
  career: 'Career',
  freelance: 'Freelance',
};

export interface JourneyEntry {
  id: string;
  category: JourneyCategory;
  /** Display string, e.g. "2021 – present". */
  period: string;
  title: string;
  /** Company, school or client. */
  place?: string;
  description: string;
  links?: { label: string; href: string }[];
  /** A project in Selected work (lib/content/work.ts) this experience produced: linked, not duplicated. */
  projectId?: string;
}

export const JOURNEY: JourneyEntry[] = [
  {
    id: 'akamas',
    category: 'career',
    period: '2021 – present',
    title: 'Frontend Engineer',
    place: 'Akamas',
    description: 'Frontend for Akamas Studio, then Akamas Vivo, and Autune, the design system they share. Details live in Current work.',
  },
  {
    id: 'frati',
    category: 'freelance',
    period: '2024 – present',
    title: 'Shopify developer',
    place: 'Frati, Parma',
    description: 'Custom features on the Frati online store, added one at a time on top of Shopify’s Dawn theme.',
    projectId: 'frati',
  },
  {
    id: 'peekee',
    category: 'freelance',
    period: 'Jan – Jun 2021',
    title: 'Designer and web developer',
    place: 'Peekee',
    description:
      'A startup that brought farm businesses into the digital world with consulting and custom online shops for winemakers and other producers. I designed and built those shops.',
  },
  {
    id: 'polimi-msc',
    category: 'education',
    period: '2018 – 2021',
    title: 'MSc in Computer Science and Engineering',
    place: 'Politecnico di Milano',
    description: 'Master’s degree in Computer Engineering, graduated on 28 April 2021.',
  },
  {
    id: 'polimi-bsc',
    category: 'education',
    period: '2014 – 2018',
    title: 'BSc in Computer Engineering',
    place: 'Politecnico di Milano',
    description: 'Bachelor’s degree in Computer Engineering.',
  },
  {
    id: 'liceo',
    category: 'education',
    period: '2009 – 2014',
    title: 'Classical high school diploma',
    place: 'Liceo Classico Carlo Alberto, Novara',
    description: 'Diploma di maturità classica: Latin, Greek and philosophy before engineering.',
  },
];
