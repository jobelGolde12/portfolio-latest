/**
 * Capability diagrams — 1px white line art with lemon nodes.
 *
 * One diagram per capability group in the atomic grid. Everything is drawn
 * with strokes: no fills, no gradients, no imagery.
 */

const STROKE = 'rgba(255, 255, 255, 0.72)';
const NODE = '#f2ff66';

interface DiagramProps {
  /** Skill group id from `data/skills.ts`. */
  variant: string;
  className?: string;
}

export function CapabilityDiagram({ variant, className }: DiagramProps) {
  const common = {
    fill: 'none',
    stroke: STROKE,
    strokeWidth: 1,
    strokeLinecap: 'square' as const,
  };

  return (
    <svg
      viewBox="0 0 160 110"
      className={className}
      role="presentation"
      aria-hidden="true"
      focusable="false"
    >
      {variant === 'languages' && (
        <>
          <path d="M18 26 H58 L82 55" {...common} />
          <path d="M18 84 H58 L82 55" {...common} />
          <path d="M82 55 H142" {...common} />
          <circle cx="82" cy="55" r="3" fill={NODE} />
        </>
      )}

      {variant === 'frontend' && (
        <>
          <rect x="18" y="24" width="124" height="62" {...common} />
          <path d="M18 39 H142" {...common} />
          <circle cx="28" cy="31.5" r="2" fill={NODE} />
          <path d="M42 56 H104 M42 69 H124" {...common} />
        </>
      )}

      {variant === 'backend' && (
        <>
          <ellipse cx="40" cy="34" rx="18" ry="7" {...common} />
          <path d="M22 34 V76 a18 7 0 0 0 36 0 V34" {...common} />
          <path d="M58 39 H92 M58 54 H92 M58 69 H92" {...common} />
          <circle cx="97" cy="39" r="3" fill={NODE} />
          <circle cx="97" cy="69" r="3" fill={NODE} />
        </>
      )}

      {variant === 'tools' && (
        <>
          <path d="M28 82 L132 28" {...common} />
          <path d="M28 28 L132 82" {...common} />
          <path d="M80 55 m-11 0 a11 11 0 1 0 22 0 a11 11 0 1 0 -22 0" {...common} />
          <circle cx="80" cy="55" r="3.5" fill={NODE} />
        </>
      )}

      {variant === 'systems' && (
        <>
          <path d="M80 55 L32 26 M80 55 L128 26 M80 55 L32 88 M80 55 L128 88" {...common} />
          <circle cx="80" cy="55" r="4" fill={NODE} />
          <circle cx="32" cy="26" r="2.5" fill="none" stroke={STROKE} strokeWidth={1} />
          <circle cx="128" cy="26" r="2.5" fill="none" stroke={STROKE} strokeWidth={1} />
          <circle cx="32" cy="88" r="2.5" fill="none" stroke={STROKE} strokeWidth={1} />
          <circle cx="128" cy="88" r="2.5" fill="none" stroke={STROKE} strokeWidth={1} />
        </>
      )}

      {variant === 'learning' && (
        <>
          <path d="M24 90 C 62 90, 52 42, 80 42 S 112 18, 138 18" {...common} />
          <circle cx="24" cy="90" r="3" fill={NODE} />
          <circle cx="80" cy="42" r="3" fill={NODE} />
          <circle cx="138" cy="18" r="3" fill={NODE} />
        </>
      )}
    </svg>
  );
}
