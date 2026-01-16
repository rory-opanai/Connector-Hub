import Link from 'next/link';
import { cn } from '@connector-hub/ui';

const categories = ['For You', 'Productivity', 'Business', 'Dev Tools'];

export function CategoryTabs({ active }: { active?: string | null }) {
  return (
    <div className="flex flex-wrap gap-2">
      {categories.map((category) => {
        const isActive = (active ?? 'For You') === category;
        const href = category === 'For You' ? '/apps' : `/apps?category=${encodeURIComponent(category)}`;
        return (
          <Link
            key={category}
            href={href}
            className={cn(
              'rounded-full px-4 py-2 text-sm font-semibold transition',
              isActive
                ? 'bg-slate-900 text-white shadow-sm'
                : 'bg-white/70 text-slate-700 ring-1 ring-slate-200 hover:bg-white'
            )}
          >
            {category}
          </Link>
        );
      })}
    </div>
  );
}
