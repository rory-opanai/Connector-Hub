import Link from 'next/link';
import type { AppSummary } from '@connector-hub/shared';
import { Badge, Card } from '@connector-hub/ui';

export function AppRow({ app }: { app: AppSummary }) {
  return (
    <Link href={`/apps/${app.slug}`} className="group">
      <Card className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white/80 px-4 py-3 transition hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-soft">
        <div className="flex items-center gap-4">
          <div className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-2xl bg-slate-100">
            {app.iconUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={app.iconUrl} alt="" className="h-9 w-9 object-contain" />
            ) : (
              <span className="text-xs font-semibold text-slate-500">CH</span>
            )}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-slate-900">{app.name}</span>
              {app.isDemo ? <Badge tone="demo">Demo</Badge> : <Badge tone="internal">Internal</Badge>}
            </div>
            <p className="text-sm text-slate-500">{app.description}</p>
          </div>
        </div>
        <div className="text-slate-400 transition group-hover:text-slate-600">→</div>
      </Card>
    </Link>
  );
}
