/**
 * Spoken content for the 3D character.
 *
 * Every fact here comes from the existing portfolio data files
 * (`data/about.ts`, `data/skills.ts`, `data/projects.ts`, `data/timeline.ts`)
 * and `lib/seo.ts`. Nothing is invented.
 */

export type TopicId = 'about' | 'skills' | 'projects' | 'experience' | 'contact';

export interface PersonaTopic {
  id: TopicId;
  label: string;
  /** Spoken line — kept short so the delivery stays natural. */
  speech: string;
  /** Short on-screen facts that support the spoken line. */
  facts: string[];
  links?: { label: string; href: string }[];
}

import { avatarScripts } from './avatarScripts';

export const GREETING = avatarScripts.greeting.en;
export const GREETING_SHORT = avatarScripts.greeting.short;
export const GREETING_FIL = avatarScripts.greeting.fil;

export const GREETING_FACTS = [
  'Full-stack developer · Bulan, Sorsogon',
  'BSIT, Sorsogon State University',
];

export const PERSONA_TOPICS: PersonaTopic[] = [
  {
    id: 'about',
    label: 'About me',
    speech:
      "I'm Jobel Golde, a full-stack developer based in Bulan, Sorsogon. I build and maintain web systems for schools, barangays and small teams. Most of my work starts with the database: what the records are, who may change them, and what has to stay correct years later.",
    facts: [
      'Full-stack developer · Laravel and Vue, React and Next.js',
      'BSIT at Sorsogon State University, Bulan Campus (2022 – 2026)',
      'Based in Bulan, Sorsogon, Philippines',
    ],
  },
  {
    id: 'skills',
    label: 'Skills',
    speech:
      'Most of my work is PHP and JavaScript. I build with Laravel, Vue and Inertia, and I am comfortable in React, Next.js, Tailwind and MySQL. I also write Java, C++ and Python, and I am learning TypeScript and Docker now.',
    facts: [
      'Languages: JavaScript, PHP, Java, C++, Python',
      'Frontend: React, Vue.js, Inertia.js, Next.js, Tailwind, Bootstrap',
      'Backend and data: Laravel, MySQL, phpMyAdmin',
      'Tools: Git, VS Code, Postman, Figma',
    ],
  },
  {
    id: 'projects',
    label: 'Projects',
    speech:
      'A few things I have shipped: TrailMates, a hiking companion finder built with Laravel and Vue. TaskMind, which turns messy messages into clear action items. And Convert, a privacy-first file converter. TrailMates and Convert are live, so you can open them below.',
    facts: [
      'TrailMates — find hiking companions, Laravel and Vue.js',
      'TaskMind — decision and action clarity from messy input',
      'Convert — 31 file conversions, privacy first',
      'Profanity Detection API — Filipino-language moderation',
      'Dugtong — open-source community platform',
    ],
    links: [
      { label: 'TrailMates', href: 'https://companion-hike.onrender.com/' },
      { label: 'TaskMind', href: 'https://whatshouldido-five.vercel.app/' },
      { label: 'Convert', href: 'https://convert-py.vercel.app/' },
      { label: 'Profanity API', href: 'https://filipino-profanity-api-latest.vercel.app/docs' },
    ],
  },
  {
    id: 'experience',
    label: 'Experience',
    speech:
      'In 2024 I built a Filipino profanity detection API that other services now use. Before that came a lost and found platform for my capstone, a mutual-aid fund system for Barangay Bonga, and a school portal with role-based access. I finish my BSIT in 2026.',
    facts: [
      '2024 — Profanity Detection API, deployed and integrated by external services',
      '2024 — Lost and Found System, capstone, Laravel and Vue',
      '2023 — Protec Damayan, Barangay Bonga, with SMS announcements',
      '2023 — School Portal, role-based access for students and staff',
      '2022 — Started BSIT at Sorsogon State University',
    ],
  },
  {
    id: 'contact',
    label: 'Contact',
    speech:
      'You can email me at jobelgolde45 at gmail dot com. I am also on GitHub as jobelGolde12, and on LinkedIn and Facebook. The links are next to this panel.',
    facts: [
      'Email — jobelgolde45@gmail.com',
      'GitHub — jobelGolde12',
      'LinkedIn — jobel-golde-6a8822411',
      'Bulan, Sorsogon, Philippines',
    ],
    links: [
      { label: 'Email', href: 'mailto:jobelgolde45@gmail.com' },
      { label: 'GitHub', href: 'https://github.com/jobelGolde12' },
      { label: 'LinkedIn', href: 'https://www.linkedin.com/in/jobel-golde-6a8822411/' },
      { label: 'Facebook', href: 'https://www.facebook.com/jobelGolde' },
    ],
  },
];

export const TOPIC_ORDER: TopicId[] = ['about', 'skills', 'projects', 'experience', 'contact'];

export function getTopic(id: TopicId): PersonaTopic {
  const topic = PERSONA_TOPICS.find((entry) => entry.id === id);
  if (!topic) throw new Error(`Unknown topic: ${id}`);
  return topic;
}
