import { Input } from '@connector-hub/ui';

export function PageHeader({ searchTerm }: { searchTerm?: string }) {
  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Directory</p>
        <h2 className="mt-2 text-3xl font-semibold text-slate-900">Connector Hub</h2>
        <p className="mt-2 text-sm text-slate-500">
          Discover demo-ready connectors modeled after real product experiences.
        </p>
      </div>
      <form className="w-full max-w-sm" action="/apps" method="get">
        <Input name="search" placeholder="Search apps" defaultValue={searchTerm} />
      </form>
    </div>
  );
}
