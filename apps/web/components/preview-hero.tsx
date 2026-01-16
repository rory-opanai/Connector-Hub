import type { PreviewManifest } from '@connector-hub/shared';
import { Card } from '@connector-hub/ui';

export function PreviewHero({ manifest }: { manifest?: PreviewManifest | null }) {
  if (!manifest) {
    return (
      <Card className="flex h-64 items-center justify-center bg-gradient-to-br from-slate-50 to-slate-200">
        <span className="text-sm text-slate-500">Preview coming soon</span>
      </Card>
    );
  }

  const cards = manifest.cards ?? [];

  return (
    <Card className="relative overflow-hidden border-slate-200/70 bg-gradient-to-br from-white via-white to-slate-100 p-8">
      <div className="absolute inset-0 bg-hero-glow opacity-80" />
      <div className="relative flex h-full flex-col gap-6">
        <div className="max-w-xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Preview</p>
          <h3 className="mt-2 text-2xl font-semibold text-slate-900">{manifest.headline}</h3>
          <p className="mt-2 text-sm text-slate-600">{manifest.subheadline}</p>
        </div>
        <div
          className={`grid gap-4 ${
            manifest.layout === 'triple' ? 'md:grid-cols-3' : 'md:grid-cols-1'
          }`}
        >
          {cards.map((card) => (
            <div
              key={card.title}
              className="rounded-2xl border border-slate-200/80 bg-white/80 p-4 shadow-sm"
            >
              <p className="text-xs uppercase tracking-wide text-slate-500">{card.subtitle}</p>
              <p className="mt-2 text-sm font-semibold text-slate-900">{card.title}</p>
              {card.metric ? (
                <p className="mt-3 text-2xl font-semibold text-slate-900">{card.metric}</p>
              ) : null}
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}
