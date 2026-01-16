import Link from 'next/link';
import { notFound } from 'next/navigation';
import { AdminContracts } from '@/components/admin-contracts';
import { fetchApp, fetchContracts } from '@/lib/api';

interface AdminContractsPageProps {
  params: { slug: string };
}

export default async function AdminContractsPage({ params }: AdminContractsPageProps) {
  const app = await fetchApp(params.slug).catch(() => null);
  if (!app) {
    notFound();
  }

  const contracts = await fetchContracts(params.slug).catch(() => []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-slate-900">Contracts · {app.name}</h2>
        <Link href={`/admin/apps/${app.slug}`} className="text-sm font-semibold text-slate-700">
          ← Back to app
        </Link>
      </div>

      <AdminContracts slug={app.slug} contracts={contracts} />
    </div>
  );
}
