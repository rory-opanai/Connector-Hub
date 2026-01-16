import { fetchApps } from '@/lib/api';
import { CategoryTabs } from '@/components/category-tabs';
import { Container } from '@/components/container';
import { HeroCard } from '@/components/hero-card';
import { PageHeader } from '@/components/page-header';
import { AppRow } from '@/components/app-row';
import type { AppSummary } from '@connector-hub/shared';

interface AppsPageProps {
  searchParams?: { search?: string; category?: string };
}

export default async function AppsPage({ searchParams }: AppsPageProps) {
  const search = searchParams?.search;
  const category = searchParams?.category;

  let apps: AppSummary[] = [];
  let errorMessage: string | null = null;

  try {
    apps = await fetchApps({
      search,
      category: category && category !== 'For You' ? category : undefined
    });
  } catch (error) {
    errorMessage =
      error instanceof Error ? error.message : 'Unable to load apps. Please check the API.';
  }

  return (
    <main className="pb-16 pt-12">
      <Container className="space-y-10">
        <HeroCard />

        <div className="space-y-6">
          <PageHeader searchTerm={search} />
          <CategoryTabs active={category ?? 'For You'} />

          <div className="grid gap-4 md:grid-cols-2">
            {errorMessage ? (
              <div className="col-span-full rounded-2xl border border-dashed border-rose-200 bg-rose-50/60 p-10 text-center text-sm text-rose-700">
                {errorMessage}
              </div>
            ) : apps.length === 0 ? (
              <div className="col-span-full rounded-2xl border border-dashed border-slate-300 bg-white/70 p-10 text-center text-sm text-slate-500">
                No apps found. Try another search or category.
              </div>
            ) : (
              apps.map((app) => <AppRow key={app.id} app={app} />)
            )}
          </div>
        </div>
      </Container>
    </main>
  );
}
