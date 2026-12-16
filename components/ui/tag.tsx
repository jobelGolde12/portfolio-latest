import { cn } from '@/lib/utils';

interface TagProps {
  children: React.ReactNode;
  className?: string;
}

/** Console tag — Space Mono, square, hairline-framed. */
export function Tag({ children, className }: TagProps) {
  return (
    <span
      className={cn(
        'inline-block rounded-sm border border-border-subtle bg-transparent px-2 py-0.5 font-mono text-[11px] leading-[1.45] text-text-tertiary',
        className,
      )}
    >
      {children}
    </span>
  );
}
