import { notFound } from 'next/navigation';
import { fetchApp, fetchDatasets } from '@/lib/api';
import { Container } from '@/components/container';
import { PreviewHero } from '@/components/preview-hero';
import { LinkButton } from '@/components/link-button';
import { Badge, Card } from '@connector-hub/ui';
import { CopyField } from '@/components/copy-field';

interface AppDetailPageProps {
  params: { slug: string };
}

export default async function AppDetailPage({ params }: AppDetailPageProps) {
  let app;
  try {
    app = await fetchApp(params.slug);
  } catch {
    notFound();
  }

  const actionLabel = app.capabilities.includes('interactive') ? 'Start chat' : 'Connect';
  const datasets = await fetchDatasets(app.slug).catch(() => []);

  return (
    <main className="pb-16 pt-12">
      <Container className="space-y-10">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-3xl bg-white/80 ring-1 ring-slate-200">
              {app.iconUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={app.iconUrl} alt="" className="h-10 w-10 object-contain" />
              ) : (
                <span className="text-sm font-semibold text-slate-500">CH</span>
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-3xl font-semibold text-slate-900">{app.name}</h1>
                {app.isDemo ? <Badge tone="demo">Demo</Badge> : <Badge tone="internal">Internal</Badge>}
              </div>
              <p className="mt-1 text-sm text-slate-500">{app.tagline}</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <LinkButton href={`/apps/${app.slug}/connect`}>{actionLabel}</LinkButton>
            <LinkButton href={`/admin/apps/${app.slug}/datasets`} variant="secondary">
              Populate dummy data
            </LinkButton>
          </div>
        </div>

        <PreviewHero manifest={app.previewManifest ?? undefined} />

        <div className="grid gap-6 lg:grid-cols-[2fr,1fr]">
          <Card className="space-y-4 p-6">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">Overview</h2>
              <p className="mt-2 text-sm text-slate-600">{app.description}</p>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-700">Capabilities</h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {app.capabilities.map((capability) => (
                  <span
                    key={capability}
                    className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600"
                  >
                    {capability}
                  </span>
                ))}
              </div>
            </div>
            <div className="pt-2">
              <h3 className="text-sm font-semibold text-slate-700">Datasets</h3>
              <div className="mt-3 space-y-2">
                {datasets.length === 0 ? (
                  <p className="text-sm text-slate-500">No datasets yet.</p>
                ) : (
                  datasets.slice(0, 3).map((dataset) => (
                    <a
                      key={dataset.id}
                      href={`/apps/${app.slug}/datasets/${dataset.id}`}
                      className="flex items-center justify-between rounded-xl border border-slate-200/70 bg-white/70 px-3 py-2 text-sm text-slate-700 hover:border-slate-300"
                    >
                      <span>{dataset.name}</span>
                      <span className="text-xs text-slate-400">View</span>
                    </a>
                  ))
                )}
              </div>
            </div>
          </Card>

          <div className="space-y-6">
            <Card className="p-6">
              <h2 className="text-sm font-semibold text-slate-700">Information</h2>
              <dl className="mt-4 space-y-3 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500">Category</dt>
                  <dd className="font-medium text-slate-900">{app.category}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500">Capabilities</dt>
                  <dd className="text-right text-slate-700">{app.capabilities.join(', ')}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500">Website</dt>
                  <dd className="text-right text-slate-700">
                    {app.websiteUrl ? (
                      <a className="text-slate-900 underline" href={app.websiteUrl} target="_blank">
                        Visit site
                      </a>
                    ) : (
                      '—'
                    )}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500">Version</dt>
                  <dd className="font-medium text-slate-900">{app.version}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500">Privacy Policy</dt>
                  <dd className="text-right text-slate-700">
                    {app.privacyPolicyUrl ? (
                      <a className="text-slate-900 underline" href={app.privacyPolicyUrl} target="_blank">
                        View policy
                      </a>
                    ) : (
                      '—'
                    )}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500">Terms of Service</dt>
                  <dd className="text-right text-slate-700">
                    {app.termsUrl ? (
                      <a className="text-slate-900 underline" href={app.termsUrl} target="_blank">
                        View terms
                      </a>
                    ) : (
                      '—'
                    )}
                  </dd>
                </div>
              </dl>
            </Card>

            <Card className="p-6">
              <h2 className="text-sm font-semibold text-slate-700">ChatGPT Registration</h2>
              <dl className="mt-4 space-y-3 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500">Name</dt>
                  <dd className="text-right text-slate-700">{app.name}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500">Description</dt>
                  <dd className="text-right text-slate-700">{app.description}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500">MCP Server URL</dt>
                  <dd className="text-right text-slate-700">
                    <CopyField
                      value={`${process.env.NEXT_PUBLIC_MCP_BASE_URL ?? 'http://localhost:3001/mcp'}/${app.slug}`}
                    />
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500">Auth</dt>
                  <dd className="text-right text-slate-700">None</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500">Icon</dt>
                  <dd className="text-right text-slate-700 break-all">{app.iconUrl ?? '—'}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500">App Identifier</dt>
                  <dd className="text-right text-slate-700">{app.slug}</dd>
                </div>
              </dl>
            </Card>
          </div>
        </div>
      </Container>
    </main>
  );
}
