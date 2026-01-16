'use client';

import { useState } from 'react';
import type { ToolContract } from '@connector-hub/shared';
import { Card, Input } from '@connector-hub/ui';

// If NEXT_PUBLIC_API_BASE_URL is unset, default to same-origin (works on Vercel with rewrites or co-located API routes).
const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? '';

interface AdminContractsProps {
  slug: string;
  contracts: ToolContract[];
}

const defaultCustomSpec = `{
  "entities": [
    {
      "name": "tickets",
      "description": "Issue tickets",
      "fields": [
        { "name": "title", "type": "string" },
        { "name": "status", "type": "enum", "options": ["todo", "in-progress", "done"] }
      ]
    }
  ]
}`;

export function AdminContracts({ slug, contracts }: AdminContractsProps) {
  const [kind, setKind] = useState<'openapi' | 'mcp_tools' | 'custom'>('custom');
  const [specFormat, setSpecFormat] = useState<'json' | 'yaml'>('json');
  const [specText, setSpecText] = useState(defaultCustomSpec);
  const [version, setVersion] = useState('0.1.0');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSaving(true);

    try {
      const response = await fetch(`${API_BASE}/api/apps/${slug}/contracts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kind, version, specText, specFormat })
      });

      if (!response.ok) {
        throw new Error(`Failed to create contract (${response.status})`);
      }

      window.location.reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create contract');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <Card className="p-6">
        <h3 className="text-sm font-semibold text-slate-700">Existing contracts</h3>
        <div className="mt-4 space-y-2">
          {contracts.length === 0 ? (
            <p className="text-sm text-slate-500">No contracts yet.</p>
          ) : (
            contracts.map((contract) => (
              <div
                key={contract.id}
                className="flex items-center justify-between rounded-xl border border-slate-200/70 bg-white/70 px-3 py-2 text-sm"
              >
                <div>
                  <p className="font-semibold text-slate-800">{contract.kind}</p>
                  <p className="text-xs text-slate-500">v{contract.version}</p>
                </div>
                <span className="text-xs text-slate-400">{new Date(contract.createdAt).toLocaleDateString()}</span>
              </div>
            ))
          )}
        </div>
      </Card>

      <Card className="p-6">
        <h3 className="text-sm font-semibold text-slate-700">Add a contract</h3>
        <p className="mt-2 text-xs text-slate-500">
          For dummy data generation, provide a Custom schema with entity definitions.
        </p>
        <form className="mt-4 space-y-4" onSubmit={handleSubmit}>
          <div className="grid gap-4 md:grid-cols-3">
            <label className="text-sm font-semibold text-slate-700">
              Contract type
              <select
                className="mt-2 h-10 w-full rounded-full border border-slate-200 bg-white px-3 text-sm"
                value={kind}
                onChange={(event) => setKind(event.target.value as typeof kind)}
              >
                <option value="custom">Custom schema (for data)</option>
                <option value="openapi">OpenAPI</option>
                <option value="mcp_tools">Tools list</option>
              </select>
            </label>
            <label className="text-sm font-semibold text-slate-700">
              Spec format
              <select
                className="mt-2 h-10 w-full rounded-full border border-slate-200 bg-white px-3 text-sm"
                value={specFormat}
                onChange={(event) => setSpecFormat(event.target.value as typeof specFormat)}
              >
                <option value="json">JSON</option>
                <option value="yaml">YAML</option>
              </select>
            </label>
            <label className="text-sm font-semibold text-slate-700">
              Version
              <Input value={version} onChange={(event) => setVersion(event.target.value)} />
            </label>
          </div>

          <label className="text-sm font-semibold text-slate-700">
            Spec
            <textarea
              className="mt-2 h-64 w-full rounded-2xl border border-slate-200 bg-white p-3 text-xs text-slate-700"
              value={specText}
              onChange={(event) => setSpecText(event.target.value)}
            />
          </label>

          {error ? <p className="text-sm text-rose-600">{error}</p> : null}

          <button
            type="submit"
            className="rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white"
            disabled={saving}
          >
            {saving ? 'Saving…' : 'Save contract'}
          </button>
        </form>
      </Card>
    </div>
  );
}
