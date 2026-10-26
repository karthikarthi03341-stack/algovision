import type { HTMLAttributes } from 'react';

export type BadgeProps = HTMLAttributes<HTMLSpanElement>;

export function Badge({ className = '', ...props }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full bg-muted px-[9px] py-[5px] text-[11px] font-bold text-muted-foreground ${className}`.trim()}
      {...props}
    />
  );
}
