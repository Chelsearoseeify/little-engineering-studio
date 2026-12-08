/**
 * My journey: education, career and freelance milestones, shown as a
 * chronological timeline when the pinboard (or Journey in the nav) is opened.
 * The 3D board doesn't need to follow this order; the timeline does.
 *
 * Authored newest first. PLACEHOLDER copy — replace with real entries.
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
    id: 'placeholder-freelance',
    category: 'freelance',
    period: 'Placeholder: years',
    title: 'Placeholder: freelance work',
    description: 'Placeholder: what kind of work, for whom, what it taught you.',
    projectId: 'frati',
  },
  {
    id: 'placeholder-career',
    category: 'career',
    period: 'Placeholder: years',
    title: 'Placeholder: previous role',
    place: 'Placeholder: company',
    description: 'Placeholder: what you did and a milestone worth remembering.',
  },
  {
    id: 'placeholder-course',
    category: 'education',
    period: 'Placeholder: year',
    title: 'Placeholder: course or certification',
    place: 'Placeholder: provider',
    description: 'Placeholder: why you took it and what changed after.',
  },
  {
    id: 'placeholder-degree',
    category: 'education',
    period: 'Placeholder: years',
    title: 'Placeholder: degree',
    place: 'Placeholder: school',
    description: 'Placeholder: focus, thesis or a highlight.',
  },
];
