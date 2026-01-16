import Link from 'next/link';
import { notFound } from 'next/navigation';
import { AdminAppForm } from '@/components/admin-app-form';
import { fetchApp } from '@/lib/api';
import { Card } from '@connector-hub/ui';

interface AdminAppPageProps {
  params: { slug: string };
}

export default async function AdminAppPage({ params }: AdminAppPageProps) {
  const app = await fetchApp(params.slug).catch(() => null);
  if (!app) {
    notFound();
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-slate-900">Manage {app.name}</h2>
        <Link href="/admin" className="text-sm font-semibold text-slate-700">
          ← Back to apps
        </Link>
      </div>

      <AdminAppForm mode="edit" initial={app} />

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="space-y-3 p-5">
          <h3 className="text-sm font-semibold text-slate-700">Tool contracts</h3>
          <p className="text-sm text-slate-500">
            Upload OpenAPI specs or define tool lists used for MCP + data generation.
          </p>
          <Link
            href={`/admin/apps/${app.slug}/contracts`}
            className="text-sm font-semibold text-slate-900"
          >
            Manage contracts →
          </Link>
        </Card>

        <Card className="space-y-3 p-5">
          <h3 className="text-sm font-semibold text-slate-700">Datasets</h3>
          <p className="text-sm text-slate-500">
            Generate or edit datasets per tenant and reset to known baselines.
          </p>
          <Link
            href={`/admin/apps/${app.slug}/datasets`}
            className="text-sm font-semibold text-slate-900"
          >
            Manage datasets →
          </Link>
        </Card>

        <Card className="space-y-3 p-5">
          <h3 className="text-sm font-semibold text-slate-700">ChatGPT registration</h3>
          <p className="text-sm text-slate-500">
            Copy MCP URL + app metadata or download a JSON bundle.
          </p>
          <Link
            href={`/admin/apps/${app.slug}/registration`}
            className="text-sm font-semibold text-slate-900"
          >
            View bundle →
          </Link>
        </Card>
      </div>
    </div>
  );
}
