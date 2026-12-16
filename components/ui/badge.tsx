import { cn } from '@/lib/utils';

type BadgeStatus = 'success' | 'warning' | 'warm' | 'muted';

interface BadgeProps {
  status: BadgeStatus;
  label: string;
  className?: string;
}

const statusConfig: Record<BadgeStatus, { dot: string; text: string }> = {
  success: { dot: 'bg-success', text: 'text-accent-signal' },
  warning: { dot: 'bg-warning', text: 'text-warning' },
  warm: { dot: 'bg-accent-warm', text: 'text-accent-warm' },
  muted: { dot: 'bg-text-tertiary', text: 'text-text-tertiary' },
};

/**
 * Status badge — a 9999px status dot beside a mono label.
 * The Lemon Signal dot is the only chromatic mark in the system.
 */
export function Badge({ status, label, className }: BadgeProps) {
  const config = statusConfig[status];

  return (
    <span
      className={cn(
        'inline-flex items-center gap-2 font-mono text-[11px] uppercase leading-[1.45] tracking-[var(--tracking-label)]',
        config.text,
        className,
      )}
    >
      <span className={cn('h-1.5 w-1.5 rounded-full animate-signal-pulse', config.dot)} aria-hidden />
      {label}
    </span>
  );
}
