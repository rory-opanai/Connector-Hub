import { fetchTenants } from '@/lib/api';
import { Card } from '@connector-hub/ui';

export default async function AdminTenantsPage() {
  const tenants = await fetchTenants().catch(() => []);

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold text-slate-900">Tenants</h2>
      <div className="grid gap-4 md:grid-cols-2">
        {tenants.map((tenant) => (
          <Card key={tenant.id} className="p-4">
            <p className="text-sm font-semibold text-slate-900">{tenant.name}</p>
            <p className="text-xs text-slate-500">{tenant.purpose.replace('_', '-')}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}
