import Link from 'next/link';
import type { AnchorHTMLAttributes } from 'react';
import { cn } from '@connector-hub/ui';

export interface LinkButtonProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  variant?: 'primary' | 'secondary' | 'ghost';
}

export function LinkButton({ href, className, variant = 'primary', ...props }: LinkButtonProps) {
  return (
    <Link
      href={href}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition',
        variant === 'primary' && 'bg-slate-900 text-white shadow-sm hover:bg-slate-800',
        variant === 'secondary' && 'bg-white text-slate-900 ring-1 ring-slate-200 hover:bg-slate-50',
        variant === 'ghost' && 'text-slate-700 hover:bg-slate-100',
        className
      )}
      {...props}
    />
  );
}
