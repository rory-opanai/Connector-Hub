import Link from 'next/link';
import { notFound } from 'next/navigation';
import { AdminDatasets } from '@/components/admin-datasets';
import { fetchApp, fetchContracts, fetchDatasets, fetchTenants } from '@/lib/api';

interface AdminDatasetsPageProps {
  params: { slug: string };
}

export default async function AdminDatasetsPage({ params }: AdminDatasetsPageProps) {
  const app = await fetchApp(params.slug).catch(() => null);
  if (!app) {
    notFound();
  }

  const tenants = await fetchTenants().catch(() => []);
  const datasets = await fetchDatasets(params.slug).catch(() => []);
  const contracts = await fetchContracts(params.slug).catch(() => []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-slate-900">Datasets · {app.name}</h2>
        <Link href={`/admin/apps/${app.slug}`} className="text-sm font-semibold text-slate-700">
          ← Back to app
        </Link>
      </div>

      <AdminDatasets slug={app.slug} tenants={tenants} datasets={datasets} contracts={contracts} />
    </div>
  );
}
