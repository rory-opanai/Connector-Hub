import type { HTMLAttributes } from 'react';
import { cn } from './lib/cn';

export type BadgeTone = 'demo' | 'internal' | 'info';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
}

const toneStyles: Record<BadgeTone, string> = {
  demo: 'bg-amber-100 text-amber-900 ring-1 ring-amber-200',
  internal: 'bg-indigo-100 text-indigo-900 ring-1 ring-indigo-200',
  info: 'bg-slate-100 text-slate-700 ring-1 ring-slate-200'
};

export function Badge({ className, tone = 'info', ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2 py-1 text-[11px] font-semibold uppercase tracking-wide',
        toneStyles[tone],
        className
      )}
      {...props}
    />
  );
}
