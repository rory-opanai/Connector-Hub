'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import type { Dataset, Tenant, ToolContract } from '@connector-hub/shared';
import { Card, Input } from '@connector-hub/ui';

// If NEXT_PUBLIC_API_BASE_URL is unset, default to same-origin (works on Vercel with rewrites or co-located API routes).
const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? '';

interface AdminDatasetsProps {
  slug: string;
  tenants: Tenant[];
  datasets: Dataset[];
  contracts: ToolContract[];
}

const scaleOptions = ['small', 'medium', 'large'] as const;

export function AdminDatasets({ slug, tenants, datasets, contracts }: AdminDatasetsProps) {
  const [selectedTenantId, setSelectedTenantId] = useState(tenants[0]?.id ?? '');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const hasCustomContract = contracts.some((contract) => contract.kind === 'custom');

  const filtered = useMemo(
    () => datasets.filter((dataset) => !selectedTenantId || dataset.tenantId === selectedTenantId),
    [datasets, selectedTenantId]
  );

  async function refresh() {
    window.location.reload();
  }

  async function handleGenerate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSaving(true);
    const formData = new FormData(event.currentTarget);

    try {
      if (!selectedTenantId) {
        throw new Error('Select a tenant before generating.');
      }
      const response = await fetch(`${API_BASE}/api/apps/${slug}/datasets/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tenantId: selectedTenantId,
          scenario: String(formData.get('scenario') ?? ''),
          persona: String(formData.get('persona') ?? ''),
          scale: formData.get('scale'),
          constraints: String(formData.get('constraints') ?? ''),
          seed: formData.get('seed') ? Number(formData.get('seed')) : undefined
        })
      });

      if (!response.ok) {
        let message = `Generate failed (${response.status})`;
        try {
          const data = (await response.json()) as { message?: string };
          if (data?.message) {
            message = data.message;
          }
        } catch {
          // ignore JSON parse errors
        }
        throw new Error(message);
      }

      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate dataset');
    } finally {
      setSaving(false);
    }
  }

  async function handleReset(datasetId: string) {
    setSaving(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE}/api/apps/${slug}/datasets/${datasetId}/reset`, { method: 'POST' });
      if (!response.ok) {
        throw new Error('Reset failed');
      }
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to reset dataset');
    } finally {
      setSaving(false);
    }
  }

  async function handleClone(datasetId: string, tenantId: string) {
    setSaving(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE}/api/apps/${slug}/datasets/${datasetId}/clone`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tenantId })
      });
      if (!response.ok) {
        throw new Error('Clone failed');
      }
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to clone dataset');
    } finally {
      setSaving(false);
    }
  }

  async function handleUpdate(datasetId: string, jsonText: string) {
    setSaving(true);
    setError(null);
    try {
      const json = JSON.parse(jsonText);
      const response = await fetch(`${API_BASE}/api/apps/${slug}/datasets/${datasetId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ json })
      });
      if (!response.ok) {
        throw new Error('Update failed');
      }
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update dataset');
    } finally {
      setSaving(false);
    }
  }

  async function handleCreateTenant(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    const formData = new FormData(event.currentTarget);

    try {
      const response = await fetch(`${API_BASE}/api/tenants`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: String(formData.get('tenantName') ?? ''),
          purpose: formData.get('tenantPurpose')
        })
      });
      if (!response.ok) {
        throw new Error('Failed to create tenant');
      }
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create tenant');
    }
  }

  return (
    <div className="space-y-6">
      <Card className="p-6">
        <h3 className="text-sm font-semibold text-slate-700">Tenants</h3>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <label className="text-sm font-semibold text-slate-700">
            Active tenant
            <select
              className="mt-2 h-10 w-full rounded-full border border-slate-200 bg-white px-3 text-sm"
              value={selectedTenantId}
              onChange={(event) => setSelectedTenantId(event.target.value)}
              disabled={tenants.length === 0}
            >
              {tenants.map((tenant) => (
                <option key={tenant.id} value={tenant.id}>
                  {tenant.name} ({tenant.purpose.replace('_', '-')})
                </option>
              ))}
            </select>
          </label>

          <form className="space-y-2" onSubmit={handleCreateTenant}>
            <label className="text-sm font-semibold text-slate-700">
              New tenant name
              <Input name="tenantName" required />
            </label>
            <label className="text-sm font-semibold text-slate-700">
              Purpose
              <select
                name="tenantPurpose"
                className="mt-2 h-10 w-full rounded-full border border-slate-200 bg-white px-3 text-sm"
                defaultValue="shared_demo"
              >
                <option value="shared_demo">Shared demo</option>
                <option value="per_customer">Per customer</option>
                <option value="per_se">Per SE</option>
              </select>
            </label>
            <button
              type="submit"
              className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold"
            >
              Create tenant
            </button>
          </form>
        </div>
      </Card>

      <Card className="p-6">
        <h3 className="text-sm font-semibold text-slate-700">Generate dummy data</h3>
        {tenants.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500">Create a tenant first to generate data.</p>
        ) : null}
        {!hasCustomContract ? (
          <p className="mt-3 text-sm text-amber-600">
            Add a custom tool contract before generating data.{' '}
            <Link href={`/admin/apps/${slug}/contracts`} className="font-semibold underline">
              Go to contracts
            </Link>
          </p>
        ) : null}
        <form className="mt-4 grid gap-4 md:grid-cols-2" onSubmit={handleGenerate}>
          <label className="text-sm font-semibold text-slate-700">
            Scenario name
            <Input name="scenario" placeholder="Quarterly pipeline review" required />
          </label>
          <label className="text-sm font-semibold text-slate-700">
            Target persona / company
            <Input name="persona" placeholder="Acme Corp" required />
          </label>
          <label className="text-sm font-semibold text-slate-700">
            Scale
            <select
              name="scale"
              className="mt-2 h-10 w-full rounded-full border border-slate-200 bg-white px-3 text-sm"
              defaultValue="small"
            >
              {scaleOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm font-semibold text-slate-700">
            Deterministic seed (optional)
            <Input name="seed" type="number" min={1} />
          </label>
          <label className="md:col-span-2 text-sm font-semibold text-slate-700">
            Constraints (optional)
            <textarea
              name="constraints"
              className="mt-2 h-24 w-full rounded-2xl border border-slate-200 bg-white p-3 text-sm"
              placeholder="Avoid PII. Include at least 5 urgent tickets."
            />
          </label>
          <div className="md:col-span-2">
            <button
              type="submit"
              className="rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white"
              disabled={saving || tenants.length === 0 || !hasCustomContract}
            >
              {saving ? 'Generating…' : 'Generate dataset'}
            </button>
          </div>
        </form>
      </Card>

      <Card className="p-6">
        <h3 className="text-sm font-semibold text-slate-700">Datasets</h3>
        <div className="mt-4 space-y-3">
          {filtered.length === 0 ? (
            <p className="text-sm text-slate-500">No datasets yet.</p>
          ) : (
            filtered.map((dataset) => (
              <DatasetRow
                key={dataset.id}
                dataset={dataset}
                onReset={handleReset}
                onClone={(tenantId) => handleClone(dataset.id, tenantId)}
                onUpdate={(jsonText) => handleUpdate(dataset.id, jsonText)}
                tenants={tenants}
              />
            ))
          )}
        </div>
      </Card>

      {error ? <p className="text-sm text-rose-600">{error}</p> : null}
    </div>
  );
}

function DatasetRow({
  dataset,
  tenants,
  onReset,
  onClone,
  onUpdate
}: {
  dataset: Dataset;
  tenants: Tenant[];
  onReset: (id: string) => void;
  onClone: (tenantId: string) => void;
  onUpdate: (jsonText: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [jsonText, setJsonText] = useState(JSON.stringify(dataset.json, null, 2));
  const [cloneTenant, setCloneTenant] = useState(tenants[0]?.id ?? '');

  return (
    <div className="rounded-2xl border border-slate-200/70 bg-white/80 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-slate-900">{dataset.name}</p>
          <p className="text-xs text-slate-500">{dataset.summary ?? 'No summary'}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            className="rounded-full border border-slate-200 px-3 py-1 text-xs font-semibold"
            onClick={() => setEditing((value) => !value)}
          >
            {editing ? 'Close' : 'Edit JSON'}
          </button>
          <button
            type="button"
            className="rounded-full border border-slate-200 px-3 py-1 text-xs font-semibold"
            onClick={() => onReset(dataset.id)}
          >
            Reset
          </button>
          <select
            className="h-8 rounded-full border border-slate-200 bg-white px-2 text-xs"
            value={cloneTenant}
            onChange={(event) => setCloneTenant(event.target.value)}
          >
            {tenants.map((tenant) => (
              <option key={tenant.id} value={tenant.id}>
                {tenant.name}
              </option>
            ))}
          </select>
          <button
            type="button"
            className="rounded-full border border-slate-200 px-3 py-1 text-xs font-semibold"
            onClick={() => onClone(cloneTenant)}
          >
            Clone
          </button>
        </div>
      </div>

      {editing ? (
        <div className="mt-4 space-y-2">
          <textarea
            className="h-48 w-full rounded-2xl border border-slate-200 bg-slate-950 p-3 text-xs text-slate-100"
            value={jsonText}
            onChange={(event) => setJsonText(event.target.value)}
          />
          <button
            type="button"
            className="rounded-full bg-slate-900 px-4 py-2 text-xs font-semibold text-white"
            onClick={() => onUpdate(jsonText)}
          >
            Save JSON
          </button>
        </div>
      ) : null}
    </div>
  );
}
