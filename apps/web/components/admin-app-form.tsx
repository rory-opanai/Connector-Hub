'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { App } from '@connector-hub/shared';
import { Card, Input } from '@connector-hub/ui';

// If NEXT_PUBLIC_API_BASE_URL is unset, default to same-origin (works on Vercel with rewrites or co-located API routes).
const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? '';
const CATEGORY_OPTIONS = ['Productivity', 'Business', 'Dev Tools', 'Other'] as const;

interface AdminAppFormProps {
  initial?: Partial<App>;
  mode: 'create' | 'edit';
}

export function AdminAppForm({ initial = {}, mode }: AdminAppFormProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const initialCategory = initial.category ?? '';
  const categoryIsStandard = CATEGORY_OPTIONS.includes(initialCategory as (typeof CATEGORY_OPTIONS)[number]);
  const [categorySelection, setCategorySelection] = useState<string>(
    categoryIsStandard ? initialCategory : initialCategory ? 'Custom' : CATEGORY_OPTIONS[0]
  );
  const [customCategory, setCustomCategory] = useState<string>(categoryIsStandard ? '' : initialCategory);
  const [iconUrl, setIconUrl] = useState(initial.iconUrl ?? '');
  const [uploading, setUploading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSaving(true);

    const form = event.currentTarget;
    const formData = new FormData(form);
    const selectedCategory = String(formData.get('category') ?? '');
    const resolvedCategory =
      selectedCategory === 'Custom'
        ? String(formData.get('categoryCustom') ?? '').trim()
        : selectedCategory.trim();

    if (!resolvedCategory) {
      setError('Please select a category or enter a custom category.');
      setSaving(false);
      return;
    }

    const payload = {
      name: String(formData.get('name') ?? ''),
      slug: String(formData.get('slug') ?? ''),
      description: String(formData.get('description') ?? ''),
      tagline: String(formData.get('tagline') ?? ''),
      category: resolvedCategory,
      capabilities: String(formData.get('capabilities') ?? '')
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean),
      iconUrl: iconUrl.trim() || null,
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

  async function handleIconUpload(file: File) {
    setUploading(true);
    setError(null);
    try {
      const body = new FormData();
      body.append('file', file);
      const response = await fetch(`${API_BASE}/api/uploads`, {
        method: 'POST',
        body
      });
      if (!response.ok) {
        throw new Error(`Upload failed (${response.status})`);
      }
      const data = (await response.json()) as { url?: string };
      if (!data.url) {
        throw new Error('Upload failed: missing URL');
      }
      const resolvedUrl = data.url.startsWith('http') ? data.url : `${API_BASE}${data.url}`;
      setIconUrl(resolvedUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload icon');
    } finally {
      setUploading(false);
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
            <select
              name="category"
              className="mt-2 h-10 w-full rounded-full border border-slate-200 bg-white px-3 text-sm"
              value={categorySelection}
              onChange={(event) => setCategorySelection(event.target.value)}
              required
            >
              {CATEGORY_OPTIONS.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
              <option value="Custom">Custom</option>
            </select>
          </label>
        </div>

        {categorySelection === 'Custom' ? (
          <label className="text-sm font-semibold text-slate-700">
            Custom category
            <Input
              name="categoryCustom"
              value={customCategory}
              onChange={(event) => setCustomCategory(event.target.value)}
              placeholder="Enter a category"
              required
            />
          </label>
        ) : null}

        <label className="text-sm font-semibold text-slate-700">
          Capabilities (comma separated)
          <Input
            name="capabilities"
            defaultValue={(initial.capabilities ?? []).join(', ')}
            required
          />
        </label>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">
              Icon URL
              <Input
                name="iconUrl"
                value={iconUrl}
                onChange={(event) => setIconUrl(event.target.value)}
                placeholder="https://... or upload below"
              />
            </label>
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
              <input
                type="file"
                accept="image/*"
                className="text-xs"
                disabled={uploading}
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) {
                    void handleIconUpload(file);
                    event.target.value = '';
                  }
                }}
              />
              {uploading ? <span>Uploading…</span> : null}
              {iconUrl ? (
                <span className="flex items-center gap-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={iconUrl} alt="" className="h-6 w-6 rounded-full object-contain" />
                  <button
                    type="button"
                    className="rounded-full border border-slate-200 px-2 py-1 text-[11px] font-semibold text-slate-600"
                    onClick={() => setIconUrl('')}
                  >
                    Clear
                  </button>
                </span>
              ) : null}
            </div>
          </div>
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
