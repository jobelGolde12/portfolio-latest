import { forwardRef } from 'react';
import { cn } from '@/lib/utils';

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  error?: string;
}

const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, label, error, id, required, ...props }, ref) => {
    const textareaId = id || `textarea-${label.toLowerCase().replace(/\s+/g, '-')}`;

    return (
      <div className="space-y-1.5">
        <label
          htmlFor={textareaId}
          className="block font-ui text-[14px] font-semibold uppercase leading-[1.45] text-text-secondary"
        >
          {label}
          {required && <span className="text-danger ml-0.5" aria-hidden>*</span>}
        </label>
        <textarea
          ref={ref}
          id={textareaId}
          required={required}
          className={cn(
            'w-full rounded-sm border border-border-subtle bg-bg-surface px-4 py-3 text-base text-text-primary',
            'placeholder:text-text-faint resize-none min-h-[140px]',
            'transition-colors duration-[180ms]',
            'focus:outline-none focus:border-ink focus:ring-1 focus:ring-ink',
            error && 'border-danger focus:border-danger focus:ring-danger',
            className,
          )}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${textareaId}-error` : undefined}
          {...props}
        />
        {error && (
          <p id={`${textareaId}-error`} className="text-xs text-danger" role="alert">
            {error}
          </p>
        )}
      </div>
    );
  },
);

Textarea.displayName = 'Textarea';

export { Textarea, type TextareaProps };
