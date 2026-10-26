import { Slot } from '@radix-ui/react-slot';
import type { ComponentType, HTMLAttributes } from 'react';

export interface PanelProps extends HTMLAttributes<HTMLDivElement> {
  asChild?: boolean;
}

const PANEL_CLASSES =
  'rounded-[16px] border border-border bg-card text-card-foreground shadow-[0_8px_24px_rgba(42,49,57,0.035)]';

export function Panel({
  asChild = false,
  className = '',
  children,
  ...props
}: PanelProps) {
  const Component = (asChild ? Slot : 'div') as ComponentType<any>;

  return (
    <Component
      {...props}
      className={`${PANEL_CLASSES} ${className}`.trim()}
    >
      {children}
    </Component>
  );
}
