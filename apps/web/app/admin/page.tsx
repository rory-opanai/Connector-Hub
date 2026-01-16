import Link from 'next/link';
import { fetchApps } from '@/lib/api';
import { Card } from '@connector-hub/ui';

export default async function AdminAppsPage() {
  const apps = await fetchApps().catch(() => []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-slate-900">Apps</h2>
        <Link
          href="/admin/apps/new"
          className="rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white"
        >
          New app
        </Link>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {apps.map((app) => (
          <Card key={app.id} className="flex items-center justify-between p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-slate-100">
                {app.iconUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={app.iconUrl} alt="" className="h-8 w-8 object-contain" />
                ) : (
                  <span className="text-xs font-semibold text-slate-500">CH</span>
                )}
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900">{app.name}</p>
                <p className="text-xs text-slate-500">{app.slug}</p>
              </div>
            </div>
            <Link
              href={`/admin/apps/${app.slug}`}
              className="text-sm font-semibold text-slate-700"
            >
              Manage →
            </Link>
          </Card>
        ))}
      </div>
    </div>
  );
}
