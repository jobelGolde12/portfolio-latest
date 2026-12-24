import type { Metadata } from 'next';
import Experience from '@/components/three/Experience';
import { SITE_CONFIG } from '@/lib/seo';

const { siteName, tagline, baseUrl, ogImage, ogImageDimensions } = SITE_CONFIG;

/**
 * Unique metadata for the homepage.
 * Title is kept short (< 60 chars) and description concise (< 160 chars).
 * The title template from layout appends "| Jobel V. Golde" automatically.
 */
export const metadata: Metadata = {
  title: siteName,
  description:
    'An interactive 3D portfolio. Talk to a real-time 3D version of Jobel Golde — full-stack developer working in Laravel, Vue, React and Next.js.',
  alternates: {
    canonical: baseUrl,
  },
  openGraph: {
    title: `${siteName} — ${tagline}`,
    description:
      'An interactive 3D portfolio. Talk to a real-time 3D version of Jobel Golde, seated at his desk.',
    url: baseUrl,
    // Page-level openGraph replaces the layout's, so images must be repeated here.
    images: [
      {
        url: ogImage,
        width: ogImageDimensions.width,
        height: ogImageDimensions.height,
        alt: siteName,
      },
    ],
  },
};

export default function Home() {
  return <Experience />;
}
