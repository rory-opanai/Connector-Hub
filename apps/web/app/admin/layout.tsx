import type { ReactNode } from 'react';
import { Container } from '@/components/container';
import { AdminNav } from '@/components/admin-nav';

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <main className="pb-16 pt-12">
      <Container className="space-y-10">
        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Admin</p>
          <h1 className="text-3xl font-semibold text-slate-900">Connector Hub Admin</h1>
          <AdminNav />
        </div>
        {children}
      </Container>
    </main>
  );
}
