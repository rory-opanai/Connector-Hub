'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { App } from '@connector-hub/shared';
import { Card, Input } from '@connector-hub/ui';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:3001';

interface AdminAppFormProps {
  initial?: Partial<App>;
  mode: 'create' | 'edit';
}

export function AdminAppForm({ initial = {}, mode }: AdminAppFormProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSaving(true);

    const form = event.currentTarget;
    const formData = new FormData(form);

    const payload = {
      name: String(formData.get('name') ?? ''),
      slug: String(formData.get('slug') ?? ''),
      description: String(formData.get('description') ?? ''),
      tagline: String(formData.get('tagline') ?? ''),
      category: String(formData.get('category') ?? ''),
      capabilities: String(formData.get('capabilities') ?? '')
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean),
      iconUrl: String(formData.get('iconUrl') ?? '') || null,
      version: String(formData.get('version') ?? ''),
      privacyPolicyUrl: String(formData.get('privacyPolicyUrl') ?? '') || null,
      termsUrl: String(formData.get('termsUrl') ?? '') || null,
      websiteUrl: String(formData.get('websiteUrl') ?? '') || null,
      isDemo: formData.get('isDemo') === 'on'
    };

    try {
      const response = await fetch(`${API_BASE}/api/apps${mode === 'edit' ? `/${initial.slug}` : ''}`, {
        method: mode === 'edit' ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error(`Request failed (${response.status})`);
      }

      const app = await response.json();
      router.push(`/admin/apps/${app.slug}`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save app');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (mode !== 'edit' || !initial.slug) return;
    if (!confirm('Delete this app? This cannot be undone.')) return;

    setSaving(true);
    try {
      const response = await fetch(`${API_BASE}/api/apps/${initial.slug}`, { method: 'DELETE' });
      if (!response.ok) {
        throw new Error('Failed to delete app');
      }
      router.push('/admin');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete app');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card className="p-6">
      <form className="space-y-4" onSubmit={handleSubmit}>
        <div className="grid gap-4 md:grid-cols-2">
          <label className="text-sm font-semibold text-slate-700">
            Name
            <Input name="name" defaultValue={initial.name ?? ''} required />
          </label>
          <label className="text-sm font-semibold text-slate-700">
            Slug
            <Input name="slug" defaultValue={initial.slug ?? ''} required />
          </label>
        </div>

        <label className="text-sm font-semibold text-slate-700">
          Description
          <Input name="description" defaultValue={initial.description ?? ''} required />
        </label>

        <div className="grid gap-4 md:grid-cols-2">
          <label className="text-sm font-semibold text-slate-700">
            Tagline
            <Input name="tagline" defaultValue={initial.tagline ?? ''} />
          </label>
          <label className="text-sm font-semibold text-slate-700">
            Category
            <Input name="category" defaultValue={initial.category ?? ''} required />
          </label>
        </div>

        <label className="text-sm font-semibold text-slate-700">
          Capabilities (comma separated)
          <Input
            name="capabilities"
            defaultValue={(initial.capabilities ?? []).join(', ')}
            required
          />
        </label>

        <div className="grid gap-4 md:grid-cols-2">
          <label className="text-sm font-semibold text-slate-700">
            Icon URL
            <Input name="iconUrl" defaultValue={initial.iconUrl ?? ''} />
          </label>
          <label className="text-sm font-semibold text-slate-700">
            Version
            <Input name="version" defaultValue={initial.version ?? '0.1.0'} required />
          </label>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <label className="text-sm font-semibold text-slate-700">
            Website URL
            <Input name="websiteUrl" defaultValue={initial.websiteUrl ?? ''} />
          </label>
          <label className="text-sm font-semibold text-slate-700">
            Privacy Policy URL
            <Input name="privacyPolicyUrl" defaultValue={initial.privacyPolicyUrl ?? ''} />
          </label>
        </div>

        <label className="text-sm font-semibold text-slate-700">
          Terms URL
          <Input name="termsUrl" defaultValue={initial.termsUrl ?? ''} />
        </label>

        <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
          <input type="checkbox" name="isDemo" defaultChecked={initial.isDemo ?? true} />
          Demo app
        </label>

        {error ? <p className="text-sm text-rose-600">{error}</p> : null}

        <div className="flex items-center gap-3">
          <button
            type="submit"
            className="rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white"
            disabled={saving}
          >
            {saving ? 'Saving…' : 'Save app'}
          </button>
          {mode === 'edit' ? (
            <button
              type="button"
              className="rounded-full border border-rose-200 px-4 py-2 text-sm font-semibold text-rose-700"
              onClick={handleDelete}
              disabled={saving}
            >
              Delete
            </button>
          ) : null}
        </div>
      </form>
    </Card>
  );
}
