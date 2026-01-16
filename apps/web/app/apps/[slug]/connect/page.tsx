import { Container } from '@/components/container';
import { LinkButton } from '@/components/link-button';
import { Card } from '@connector-hub/ui';
import { humanizeSlug } from '@/lib/format';

interface ConnectPageProps {
  params: { slug: string };
}

export default function ConnectPage({ params }: ConnectPageProps) {
  return (
    <main className="pb-16 pt-12">
      <Container>
        <Card className="mx-auto flex max-w-2xl flex-col items-center gap-6 p-10 text-center">
          <div className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
            Connection setup
          </div>
          <h1 className="text-2xl font-semibold text-slate-900">
            Connect {humanizeSlug(params.slug)}
          </h1>
          <p className="text-sm text-slate-600">
            This is a placeholder for the connection flow. In v0.1, we only simulate the
            experience.
          </p>
          <LinkButton href={`/apps/${params.slug}`}>Back to app</LinkButton>
        </Card>
      </Container>
    </main>
  );
}
