import { forwardRef, type InputHTMLAttributes, type SelectHTMLAttributes } from 'react';

const FIELD_CLASSES =
  'min-h-10 w-full rounded-[9px] border border-input bg-card px-3 text-foreground outline-none placeholder:text-muted-foreground focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-primary/35 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50';

export type FieldProps = InputHTMLAttributes<HTMLInputElement>;

export const Field = forwardRef<HTMLInputElement, FieldProps>(
  ({ className = '', ...props }, ref) => (
    <input
      ref={ref}
      className={`${FIELD_CLASSES} ${className}`.trim()}
      {...props}
    />
  ),
);

Field.displayName = 'Field';

export type FieldSelectProps = SelectHTMLAttributes<HTMLSelectElement>;

export const FieldSelect = forwardRef<HTMLSelectElement, FieldSelectProps>(
  ({ className = '', ...props }, ref) => (
    <select
      ref={ref}
      className={`${FIELD_CLASSES} ${className}`.trim()}
      {...props}
    />
  ),
);

FieldSelect.displayName = 'FieldSelect';
