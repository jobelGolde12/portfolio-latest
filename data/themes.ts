/**
 * Website themes — deployed themes shown on the /themes page.
 */

export interface Theme {
  slug: string;
  name: string;
  kind: string;
  description: string;
  image: string;
  tags: string[];
  liveUrl: string;
  repoUrl?: string;
}

export const themes: Theme[] = [
  {
    slug: 'roam-with-kai',
    name: 'ROAM with Kai Mercer',
    kind: 'Creator & blog theme',
    description:
      'An editorial theme for creators who share stories, films, guides, and gear. It has a white header, story search, saved reading list, and a dashboard to manage content.',
    image: '/images/theme_rcam.webp',
    tags: ['Next.js', 'Tailwind CSS', 'Responsive', 'CMS dashboard'],
    liveUrl: 'https://websiteblog-lyart.vercel.app',
    repoUrl: 'https://github.com/jobelGolde12/RCAM_webblog_theme',
  },
  {
    slug: 'northloop',
    name: 'Northloop',
    kind: 'SaaS revenue analytics theme',
    description:
      'A dark, modern product site for a SaaS revenue analytics platform. Northloop shows MRR, churn, cohorts and forecasts on one calm board — with an interactive dashboard preview, billing and settings views, and a full sign-in, register and password-recovery flow.',
    image: '/images/theme_northloop.webp',
    tags: ['Next.js', 'Tailwind CSS', 'React Three Fiber'],
    liveUrl: 'https://northloop-ten.vercel.app/',
  },
];