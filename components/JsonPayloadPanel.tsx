import { cn } from '@/lib/utils';

export interface PayloadEntry {
  key: string;
  value: string;
}

interface JsonPayloadPanelProps {
  method: string;
  path: string;
  status?: string;
  entries: PayloadEntry[];
  className?: string;
}

/**
 * JSON Payload Panel — a hairline-framed console readout.
 *
 * Square, no fill beyond the console field, no radius, no shadow. Keys are
 * Paper White, values are Ash Label, and a pixelated block glyph sits in the
 * corner as decoration.
 */
export function JsonPayloadPanel({
  method,
  path,
  status,
  entries,
  className,
}: JsonPayloadPanelProps) {
  return (
    <div className={cn('relative border border-border-subtle bg-code-bg', className)}>
      <div className="flex items-center justify-between gap-4 border-b border-border-subtle px-4 py-2.5">
        <span className="font-mono text-[11px] leading-[1.45] text-text-primary">
          {method} {path}
        </span>
        {status && (
          <span className="font-mono text-[11px] leading-[1.45] text-text-tertiary">{status}</span>
        )}
      </div>

      <pre className="overflow-x-auto px-4 py-3 font-mono text-[11px] leading-[1.45]">
        <span className="text-text-tertiary">{'{'}</span>
        {'\n'}
        {entries.map((entry) => (
          <span key={entry.key}>
            <span className="text-text-primary">&quot;{entry.key}&quot;</span>
            <span className="text-text-tertiary">: </span>
            <span className="text-text-tertiary">&quot;{entry.value}&quot;</span>
            <span className="text-text-tertiary">,</span>
            {'\n'}
          </span>
        ))}
        <span className="text-text-tertiary">{'}'}</span>
      </pre>

      {/* Pixelated block glyph — decoration only */}
      <span
        className="pointer-events-none absolute -right-px -top-px h-3 w-3 border-b border-l border-border-subtle"
        aria-hidden
      >
        <span className="absolute right-1 top-1 h-1 w-1 bg-ink" />
      </span>
    </div>
  );
}
