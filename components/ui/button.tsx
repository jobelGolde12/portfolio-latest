import { forwardRef } from 'react';
import { cn } from '@/lib/utils';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'demo';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

/**
 * Buttons follow the HIFI component specs:
 *
 *   primary   → Lemon Block Button: 42px Lemon Signal fill, 1px Lemon border,
 *               24px side padding, Void Black label.
 *   secondary → White Outline Button: transparent fill, 1px Paper White
 *               border, 42px high, 24px side padding.
 *   demo      → Lemon Demo Button: 32px Lemon Signal fill, 1px Lemon border,
 *               16px side padding, Aubergine Ink mono label.
 *   ghost     → quiet text action, no border.
 */
const variantStyles: Record<ButtonVariant, string> = {
  primary:
    'border border-ink bg-ink font-ui font-semibold uppercase text-on-ink hover:border-white hover:bg-white',
  secondary:
    'border border-text-primary bg-transparent font-ui font-semibold uppercase text-text-primary hover:bg-bg-surface-2',
  ghost: 'border border-transparent bg-transparent font-ui font-medium text-text-secondary hover:border-border-subtle hover:text-text-primary',
  demo: 'border border-ink bg-ink font-mono font-bold uppercase text-ink-contrast hover:border-white hover:bg-white',
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: 'h-8 px-4 text-[12px]',
  md: 'h-[42px] px-6 text-[12px]',
  lg: 'min-h-12 px-6 text-[12px]',
};

const baseStyles = [
  'inline-flex items-center justify-center gap-2 rounded-sm',
  'transition-colors duration-[180ms] ease-[var(--ease-out)]',
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-bg-base',
  'disabled:opacity-[var(--opacity-disabled)] disabled:cursor-not-allowed',
].join(' ');

/**
 * Shared button classes, so links can wear the same button treatment as
 * real `<button>` elements (the header CTA is an anchor, not a button).
 */
export function buttonStyles(
  variant: ButtonVariant = 'primary',
  size: ButtonSize = 'md',
  className?: string,
) {
  return cn(baseStyles, variantStyles[variant], sizeStyles[size], className);
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', disabled, ...props }, ref) => {
    return (
      <button
        ref={ref}
        disabled={disabled}
        className={buttonStyles(variant, size, className)}
        {...props}
      />
    );
  },
);

Button.displayName = 'Button';

export {
  Button,
  type ButtonProps,
  type ButtonVariant,
  type ButtonSize,
};
