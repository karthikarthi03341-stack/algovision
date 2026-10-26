import { Slot } from '@radix-ui/react-slot';
import type { ButtonHTMLAttributes, ComponentType } from 'react';

export type ButtonVariant = 'default' | 'primary' | 'ghost';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  asChild?: boolean;
}

const BASE_CLASSES =
  'inline-flex min-h-[38px] items-center justify-center gap-2 rounded-[9px] border border-border bg-card px-[14px] text-[13px] font-semibold text-foreground no-underline transition-[transform,background-color,border-color] duration-[180ms] hover:-translate-y-px hover:bg-muted focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-primary/35 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-[0.42] disabled:transform-none';

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  default: '',
  primary: 'border-primary bg-primary text-primary-foreground hover:bg-primary/90',
  ghost: 'border-transparent bg-transparent hover:border-transparent hover:bg-muted',
};

export function Button({
  variant = 'default',
  asChild = false,
  className = '',
  type,
  children,
  ...props
}: ButtonProps) {
  const Component = (asChild ? Slot : 'button') as ComponentType<any>;

  return (
    <Component
      {...props}
      {...(!asChild ? { type: type ?? 'button' } : {})}
      className={`${BASE_CLASSES} ${VARIANT_CLASSES[variant]} ${className}`.trim()}
    >
      {children}
    </Component>
  );
}
