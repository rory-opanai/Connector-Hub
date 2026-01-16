import Link from 'next/link';
import { Container } from '@/components/container';
import { Card } from '@connector-hub/ui';

export default function NotFound() {
  return (
    <main className="pb-16 pt-12">
      <Container>
        <Card className="mx-auto flex max-w-2xl flex-col items-center gap-4 p-10 text-center">
          <h1 className="text-2xl font-semibold text-slate-900">App not found</h1>
          <p className="text-sm text-slate-600">
            The connector you are looking for does not exist yet.
          </p>
          <Link className="text-sm font-semibold text-slate-900 underline" href="/apps">
            Back to directory
          </Link>
        </Card>
      </Container>
    </main>
  );
}
