import type { InputHTMLAttributes } from 'react';
import { cn } from './lib/cn';

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        'h-10 w-full rounded-full border border-slate-200 bg-white/90 px-4 text-sm text-slate-900 shadow-sm placeholder:text-slate-400 focus:border-slate-400 focus:outline-none',
        className
      )}
      {...props}
    />
  );
}
