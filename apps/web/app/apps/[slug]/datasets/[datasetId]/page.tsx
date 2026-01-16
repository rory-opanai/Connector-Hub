import { notFound } from 'next/navigation';
import { Container } from '@/components/container';
import { Card } from '@connector-hub/ui';
import { fetchApp, fetchDatasets } from '@/lib/api';

interface DatasetDetailPageProps {
  params: { slug: string; datasetId: string };
}

export default async function DatasetDetailPage({ params }: DatasetDetailPageProps) {
  const app = await fetchApp(params.slug).catch(() => null);
  if (!app) {
    notFound();
  }

  const datasets = await fetchDatasets(params.slug).catch(() => []);
  const dataset = datasets.find((item) => item.id === params.datasetId);
  if (!dataset) {
    notFound();
  }

  return (
    <main className="pb-16 pt-12">
      <Container className="space-y-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
            Dataset
          </p>
          <h1 className="mt-2 text-2xl font-semibold text-slate-900">
            {dataset.name} · {app.name}
          </h1>
          {dataset.summary ? (
            <p className="mt-2 text-sm text-slate-600">{dataset.summary}</p>
          ) : null}
        </div>

        <Card className="p-6">
          <h2 className="text-sm font-semibold text-slate-700">JSON Preview</h2>
          <pre className="mt-4 max-h-[480px] overflow-auto rounded-xl bg-slate-950 p-4 text-xs text-slate-100">
            {JSON.stringify(dataset.json, null, 2)}
          </pre>
        </Card>
      </Container>
    </main>
  );
}
