import { AdminAppForm } from '@/components/admin-app-form';

export default function NewAppPage() {
  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold text-slate-900">Create app</h2>
      <AdminAppForm mode="create" />
    </div>
  );
}
