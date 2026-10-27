import type { ReactNode } from 'react';

export interface EmptyStateProps {
  title: string;
  description: string;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({
  title,
  description,
  action,
  className = '',
}: EmptyStateProps) {
  return (
    <div className={`py-[14px] pb-[2px] ${className}`.trim()}>
      <p className="mb-[5px] text-[13px] font-bold">{title}</p>
      <p className="mb-[11px] text-[11px] leading-[1.55] text-muted-foreground">
        {description}
      </p>
      {action}
    </div>
  );
}
