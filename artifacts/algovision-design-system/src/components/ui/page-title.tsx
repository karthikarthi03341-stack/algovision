import type { ReactNode } from 'react';

export interface PageTitleProps {
  kicker: string;
  title: string;
  description: string;
  action?: ReactNode;
  className?: string;
}

export function PageTitle({
  kicker,
  title,
  description,
  action,
  className = '',
}: PageTitleProps) {
  return (
    <header
      className={`mb-[30px] flex flex-wrap items-end justify-between gap-5 ${className}`.trim()}
    >
      <div className="min-w-0">
        <p className="mb-[10px] font-mono text-[11px] uppercase tracking-[0.13em] text-muted-foreground">
          {kicker}
        </p>
        <h1 className="mb-[10px] font-serif text-[clamp(32px,4vw,48px)] leading-[1.04] tracking-[-0.055em]">
          {title}
        </h1>
        <p className="m-0 max-w-[630px] text-sm leading-[1.65] text-muted-foreground">
          {description}
        </p>
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </header>
  );
}
