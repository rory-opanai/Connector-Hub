import Link from 'next/link';
import { notFound } from 'next/navigation';
import { fetchApp, fetchRegistration } from '@/lib/api';
import { CopyField } from '@/components/copy-field';
import { Card } from '@connector-hub/ui';

interface RegistrationPageProps {
  params: { slug: string };
}

export default async function RegistrationPage({ params }: RegistrationPageProps) {
  const app = await fetchApp(params.slug).catch(() => null);
  if (!app) {
    notFound();
  }

  const bundle = await fetchRegistration(params.slug).catch(() => null);
  if (!bundle) {
    notFound();
  }

  const jsonBundle = JSON.stringify(bundle, null, 2);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-slate-900">Registration bundle · {app.name}</h2>
        <Link href={`/admin/apps/${app.slug}`} className="text-sm font-semibold text-slate-700">
          ← Back to app
        </Link>
      </div>

      <Card className="p-6 space-y-4">
        <h3 className="text-sm font-semibold text-slate-700">Copy/paste fields</h3>
        <dl className="space-y-2 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-slate-500">Name</dt>
            <dd className="text-right text-slate-700">{bundle.name}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-slate-500">Description</dt>
            <dd className="text-right text-slate-700">{bundle.description}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-slate-500">MCP Server URL</dt>
            <dd className="text-right text-slate-700">
              <CopyField value={bundle.mcpServerUrl} />
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-slate-500">Auth</dt>
            <dd className="text-right text-slate-700">{bundle.authType}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-slate-500">Icon URL</dt>
            <dd className="text-right text-slate-700 break-all">{bundle.iconUrl ?? '—'}</dd>
          </div>
        </dl>
      </Card>

      <Card className="p-6 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-700">Downloadable JSON bundle</h3>
          <a
            href={`data:application/json;charset=utf-8,${encodeURIComponent(jsonBundle)}`}
            download={`${app.slug}-registration.json`}
            className="text-sm font-semibold text-slate-900"
          >
            Download JSON
          </a>
        </div>
        <pre className="max-h-[420px] overflow-auto rounded-xl bg-slate-950 p-4 text-xs text-slate-100">
          {jsonBundle}
        </pre>
      </Card>
    </div>
  );
}
