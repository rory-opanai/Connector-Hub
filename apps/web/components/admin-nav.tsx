'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@connector-hub/ui';

const links = [
  { href: '/admin', label: 'Apps' },
  { href: '/admin/tenants', label: 'Tenants' }
];

export function AdminNav() {
  const pathname = usePathname();
  return (
    <nav className="flex flex-wrap gap-2">
      {links.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className={cn(
            'rounded-full px-4 py-2 text-sm font-semibold transition',
            pathname === link.href
              ? 'bg-slate-900 text-white'
              : 'bg-white/70 text-slate-700 ring-1 ring-slate-200 hover:bg-white'
          )}
        >
          {link.label}
        </Link>
      ))}
    </nav>
  );
}
