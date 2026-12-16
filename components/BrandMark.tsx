import { cn } from '@/lib/utils';

interface BrandMarkProps {
  className?: string;
}

/**
 * The JG monogram, painted through a CSS mask so it inherits the surrounding
 * text colour — Paper White in the header, Lemon Signal as the footer accent.
 */
export function BrandMark({ className }: BrandMarkProps) {
  return (
    <span
      className={cn('inline-block bg-current', className)}
      style={{
        maskImage: 'url(/jobel-mark-mask.png)',
        maskSize: 'contain',
        maskRepeat: 'no-repeat',
        WebkitMaskImage: 'url(/jobel-mark-mask.png)',
        WebkitMaskSize: 'contain',
        WebkitMaskRepeat: 'no-repeat',
      }}
      aria-hidden
    />
  );
}
