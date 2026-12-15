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
];
