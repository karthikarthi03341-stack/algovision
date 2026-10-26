import { Slot } from '@radix-ui/react-slot';
import type { AnchorHTMLAttributes, ComponentType } from 'react';

export interface NavigationLinkProps
  extends AnchorHTMLAttributes<HTMLAnchorElement> {
  active?: boolean;
  asChild?: boolean;
}

export function NavigationLink({
  active = false,
  asChild = false,
  className = '',
  children,
  ...props
}: NavigationLinkProps) {
  const Component = (asChild ? Slot : 'a') as ComponentType<any>;
  const activeClasses = active
    ? 'bg-sidebar-primary/15 text-sidebar-primary'
    : 'text-sidebar-foreground/70';

  return (
    <Component
      {...props}
      aria-current={active ? 'page' : undefined}
      className={`flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-[13px] font-semibold no-underline transition-[background-color,color,transform] duration-[180ms] hover:translate-x-0.5 hover:bg-sidebar-accent hover:text-sidebar-foreground focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-sidebar-ring/35 focus-visible:outline-offset-2 ${activeClasses} ${className}`.trim()}
    >
      {children}
    </Component>
  );
}
