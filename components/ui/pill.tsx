import { forwardRef } from 'react';
import { cn } from '@/lib/utils';

interface PillProps extends React.HTMLAttributes<HTMLSpanElement> {
  active?: boolean;
}

/**
 * Static label chip. Rendered as a <span> — these are non-interactive labels
 * (e.g. languages, interests), so they must not be focusable buttons.
 */
const Pill = forwardRef<HTMLSpanElement, PillProps>(
  ({ className, active = false, ...props }, ref) => {
    return (
      <span
        ref={ref}
        className={cn(
          'inline-flex items-center rounded-sm border px-2.5 py-1 text-[13px] leading-[1.45] transition-colors duration-[180ms]',
          active
            ? 'border-ink bg-ink text-on-ink'
            : 'border-border-subtle bg-transparent text-text-secondary hover:border-border-strong hover:text-text-primary',
          className,
        )}
        {...props}
      />
    );
  },
);

Pill.displayName = 'Pill';

export { Pill, type PillProps };
