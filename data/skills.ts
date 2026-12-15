/**
 * Skills, grouped by what the work actually is.
 *
 * Levels are honest self-assessment, not marketing:
 *   4 = advanced · 3 = proficient · 2 = intermediate · 1 = familiar
 * The level is exposed as a tooltip/title only — no percentage bars.
 */

export type SkillLevel = 1 | 2 | 3 | 4;

export interface SkillGroup {
  id: string;
  title: string;
  description: string;
  skills: { name: string; level: SkillLevel }[];
}

export const LEVEL_LABELS: Record<SkillLevel, string> = {
  1: 'familiar',
  2: 'intermediate',
  3: 'proficient',
  4: 'advanced',
};

export const skillGroups: SkillGroup[] = [
  {
    id: 'languages',
    title: 'Languages',
    description: 'The languages I write day to day',
    skills: [
      { name: 'JavaScript', level: 4 },
      { name: 'PHP', level: 4 },
      { name: 'Java', level: 3 },
      { name: 'C++', level: 3 },
      { name: 'Python', level: 3 },
    ],
  },
  {
    id: 'frontend',
    title: 'Frontend',
    description: 'Interfaces, components, and the markup underneath',
    skills: [
      { name: 'React', level: 4 },
      { name: 'Vue.js', level: 4 },
      { name: 'Inertia.js', level: 4 },
      { name: 'Next.js', level: 3 },
      { name: 'Tailwind', level: 4 },
      { name: 'Bootstrap', level: 4 },
      { name: 'HTML/CSS', level: 4 },
    ],
  },
  {
    id: 'backend',
    title: 'Backend & data',
    description: 'Applications, APIs, and the records they keep',
    skills: [
      { name: 'Laravel', level: 4 },
      { name: 'MySQL', level: 4 },
      { name: 'phpMyAdmin', level: 4 },
    ],
  },
  {
    id: 'tools',
    title: 'Tools',
    description: 'What I reach for while building',
    skills: [
      { name: 'Git', level: 4 },
      { name: 'VS Code', level: 4 },
      { name: 'Postman', level: 4 },
      { name: 'XAMPP', level: 4 },
      { name: 'Laragon', level: 4 },
      { name: 'Figma', level: 3 },
    ],
  },
  {
    id: 'systems',
    title: 'Systems & networking',
    description: 'From the BSIT foundation — still useful',
    skills: [
      { name: 'LAN/WAN', level: 3 },
      { name: 'IP Addressing', level: 3 },
      { name: 'Wireshark', level: 2 },
    ],
  },
  {
    id: 'learning',
    title: 'Currently learning',
    description: 'Not on the résumé as expertise yet',
    skills: [
      { name: 'TypeScript', level: 2 },
      { name: 'Docker', level: 1 },
      { name: 'Cloud Platforms', level: 1 },
    ],
  },
];
