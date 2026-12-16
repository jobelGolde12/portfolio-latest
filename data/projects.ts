/**
 * Portfolio projects — single source of truth for the Projects section.
 *
 * Cards are intentionally minimal: name, one-line positioning, a short
 * description of what it does and who it's for, media, and actions.
 * `embeddable` is true only when the deployed site's response headers allow
 * iframe embedding (probed: X-Frame-Options / CSP frame-ancestors) — blocked
 * sites are never iframed.
 */

export interface Project {
  slug: string;
  title: string;
  tagline: string;
  description: string;
  image: string | null;
  /** Technologies confirmed for this project. Omit when not documented. */
  stack?: string[];
  links: { demo?: string; repo?: string };
  embeddable?: boolean;
}

export const projects: Project[] = [
  {
    slug: 'smart-preach',
    title: 'Smart Preach',
    tagline: 'Instant Bible verses for live preaching',
    description:
      'Instant Bible verse search and display for live church preaching. Pastors type a keyword or reference — the verse appears immediately, presentation-ready for the congregation.',
    image: null,
    links: { demo: 'https://smartpreach.vercel.app/' },
    embeddable: true,
  },
  // Suitora — temporarily removed from Projects section; uncomment to restore.
  // {
  //   slug: 'suitora',
  //   title: 'Suitora',
  //   tagline: 'Know if it suits you before you buy.',
  //   description:
  //     'An AI-powered fashion assistant that helps you make smarter purchasing decisions — virtual try-on, compatibility scoring, and personalized style recommendations before you commit to the checkout.',
  //   image: '/images/project_suitora.webp',
  //   links: { demo: 'https://suitora-kappa.vercel.app/' },
  // },
  {
    slug: 'trailmates',
    title: 'TrailMates',
    tagline: 'Find hiking companions for safer trails',
    description:
      'Hiking alone is riskier and less fun. TrailMates matches hikers headed the same way — post an upcoming trail, see who else is going, and join forces instead of juggling scattered group chats.',
    image: '/images/project_trailmates.webp',
    stack: ['Laravel', 'Vue.js'],
    links: { demo: 'https://companion-hike.onrender.com/' },
    embeddable: true,
  },
  {
    slug: 'taskmind',
    title: 'TaskMind',
    tagline: 'Decision & action clarity from messy input',
    description:
      'A decision & action clarity tool that turns confusing messages, emails, announcements, and instructions into structured action items — clear deadlines, urgency levels, and required decisions.',
    image: '/images/project_taskmind.webp',
    stack: ['React', 'TypeScript'],
    links: { demo: 'https://whatshouldido-five.vercel.app/' },
    embeddable: true,
  },
  {
    slug: 'convert',
    title: 'Convert',
    tagline: 'Browser-first document conversion, privately',
    description:
      'Convert Word, PDF, PowerPoint, Excel, images, HTML and Markdown. Privacy-first: server files auto-delete, client tools never upload a byte. 31 server-side conversions across documents, slides, sheets, web and text — all processed instantly.',
    image: '/images/project_convert.svg',
    links: { demo: 'https://convert-py.vercel.app/' },
    embeddable: true,
  },
  {
    slug: 'dugtong',
    title: 'Dugtong',
    tagline: 'Community connection, open-sourced',
    description:
      "Filipino for “connection” — an open-source community platform that gives local groups a simple digital space around shared interests and needs. Full-stack architecture practiced in public.",
    image: '/images/project_dugtong.webp',
    links: { repo: 'https://github.com/jobelGolde12/DUGTONG' },
  },
  {
    slug: 'profanity-detection-api',
    title: 'Profanity Detection API',
    tagline: 'Filipino-language moderation as a REST API',
    description:
      'Content moderation built for Filipino speech — catches Tagalog and regional profanity that generic filters miss, served over clean JSON endpoints. Deployed publicly and in use by external services.',
    image: '/images/project_profanity_api.webp',
    stack: ['Laravel', 'REST API'],
    links: {
      demo: 'https://filipino-profanity-api-latest.vercel.app/docs',
      repo: 'https://github.com/jobelGolde12/filipino_profanity_api_latest',
    },
    embeddable: false,
  },
  {
    slug: 'records-management',
    title: 'Records Management System',
    tagline: 'School governance & learner records',
    description:
      'Purpose-built for school governance — the single source of truth for learner records in Sta. Magdalena, supporting evidence-based teaching, guidance, and reporting for Grades 7–10.',
    image: null,
    links: { demo: 'https://cms-lilac-rho-30.vercel.app/' },
    embeddable: true,
  },
  {
    slug: 'northloop',
    title: 'Northloop',
    tagline: 'SaaS revenue analytics, clearly told',
    description:
      'A dark, modern product site for a SaaS revenue analytics platform. Northloop shows MRR, churn, cohorts and forecasts on one calm board — with an interactive dashboard preview, billing and settings views, and a full sign-in, register and password-recovery flow.',
    image: '/images/project_northloop.webp',
    stack: ['Next.js', 'Tailwind CSS', 'React Three Fiber'],
    links: { demo: 'https://northloop-ten.vercel.app/' },
    embeddable: true,
  },
];
