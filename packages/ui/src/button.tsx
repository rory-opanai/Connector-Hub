import type { ButtonHTMLAttributes } from 'react';
import { cn } from './lib/cn';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
}

export function Button({ className, variant = 'primary', ...props }: ButtonProps) {
  return (
    <button
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition',
        variant === 'primary' &&
          'bg-slate-900 text-white shadow-sm hover:bg-slate-800',
        variant === 'secondary' &&
          'bg-white text-slate-900 ring-1 ring-slate-200 hover:bg-slate-50',
        variant === 'ghost' && 'text-slate-700 hover:bg-slate-100',
        className
      )}
      {...props}
    />
  );
}
