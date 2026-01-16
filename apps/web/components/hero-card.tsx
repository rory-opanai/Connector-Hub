import { Button, Card } from '@connector-hub/ui';

export function HeroCard() {
  return (
    <Card className="relative overflow-hidden border-slate-200/60 bg-gradient-to-br from-white via-white to-slate-100 p-8 shadow-soft">
      <div className="absolute right-0 top-0 h-full w-1/2 bg-[radial-gradient(circle_at_20%_20%,rgba(14,165,233,0.2),transparent_60%)]" />
      <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div className="max-w-xl space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-white">
            Connector Hub v0.1
          </div>
          <h1 className="text-3xl font-semibold text-slate-900 md:text-4xl">
            Curate demo-ready connectors that feel like production.
          </h1>
          <p className="text-base text-slate-600">
            Launch realistic app listings, preview data flows, and share mock endpoints with your team.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button>Browse connectors</Button>
          <Button variant="secondary">View docs</Button>
        </div>
      </div>
    </Card>
  );
}
