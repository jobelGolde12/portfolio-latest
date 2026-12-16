import { Space_Grotesk, Space_Mono } from 'next/font/google';

/**
 * HIFI type stack.
 *
 * The style reference (`design_skills/type_skills.md`) names three roles:
 *
 *   Display  → Rhithmic Sans 400        (substitute: Space Grotesk)
 *   Reading  → Space Grotesk 400 / 600
 *   Console  → Space Mono 400 / 700
 *
 * Rhithmic Sans is not open-licence, so the reference's own documented
 * substitute — Space Grotesk — carries the display role as well as the
 * reading role. Space Grotesk ships as a variable font (300–700), so the
 * display weight stays pinned at 400 by the `hifi-display` token.
 *
 * Space Mono ships regular + bold; both are loaded so the console layer
 * renders true 700 rather than a synthesised weight.
 */

export const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-space-grotesk',
});

export const spaceMono = Space_Mono({
  subsets: ['latin'],
  weight: ['400', '700'],
  display: 'swap',
  variable: '--font-space-mono',
});
