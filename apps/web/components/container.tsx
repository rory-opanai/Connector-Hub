import type { HTMLAttributes } from 'react';
import { cn } from '@connector-hub/ui';

export function Container({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('mx-auto w-full max-w-6xl px-6', className)}
      {...props}
    />
  );
}
