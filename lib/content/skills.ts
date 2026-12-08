/**
 * Skills & toolkit, behind the bookshelf. Meaningful categories rather than one
 * book per technology; each explains how the tools are used, no proficiency bars.
 * The presentation is still to be designed.
 *
 * PLACEHOLDER copy — categories are the proposed direction, contents to be written.
 */

export interface SkillCategory {
  id: string;
  title: string;
  /** How I use these, in prose. */
  description: string;
  tools: string[];
}

export const SKILL_CATEGORIES: SkillCategory[] = [
  { id: 'languages', title: 'Languages & frontend frameworks', description: 'Placeholder: what you reach for and how you use it.', tools: [] },
  { id: 'architecture', title: 'Application architecture & state', description: 'Placeholder: how you structure apps and their data.', tools: [] },
  { id: 'design-systems', title: 'Design systems & UI engineering', description: 'Placeholder: how you build and maintain UI foundations.', tools: [] },
  { id: 'quality', title: 'Testing, accessibility & performance', description: 'Placeholder: how you keep quality up.', tools: [] },
  { id: 'workflow', title: 'Tools & workflows', description: 'Placeholder: the everyday toolkit.', tools: [] },
];
