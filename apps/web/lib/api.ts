import { z } from 'zod';
import {
  appListResponseSchema,
  appSchema,
  datasetSchema,
  toolContractSchema,
  tenantSchema,
  type App,
  type AppSummary,
  type Dataset,
  type ToolContract,
  type Tenant
} from '@connector-hub/shared';

// Server-side fetches need an absolute URL. Prefer an explicit API base, otherwise fall back to the current Vercel
// deployment origin (useful when proxying /api to another origin via Vercel/Next rewrites).
const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL ??
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'http://localhost:3001');

export interface AppQuery {
  search?: string;
  category?: string;
}

export async function fetchApps(query: AppQuery = {}): Promise<AppSummary[]> {
  const params = new URLSearchParams();
  if (query.search) params.set('search', query.search);
  if (query.category) params.set('category', query.category);

  const response = await fetch(`${API_BASE}/api/apps?${params.toString()}`, {
    cache: 'no-store'
  });

  if (!response.ok) {
    throw new Error(`Failed to load apps: ${response.status}`);
  }

  const data = await response.json();
  return appListResponseSchema.parse(data);
}

export async function fetchApp(slug: string): Promise<App> {
  const response = await fetch(`${API_BASE}/api/apps/${slug}`, { cache: 'no-store' });

  if (!response.ok) {
    throw new Error(`Failed to load app ${slug}: ${response.status}`);
  }

  const data = await response.json();
  return appSchema.parse(data);
}

export async function fetchDatasets(slug: string): Promise<Dataset[]> {
  const response = await fetch(`${API_BASE}/api/apps/${slug}/datasets`, { cache: 'no-store' });

  if (!response.ok) {
    throw new Error(`Failed to load datasets for ${slug}: ${response.status}`);
  }

  const data = await response.json();
  return z.array(datasetSchema).parse(data);
}

export async function fetchContracts(slug: string): Promise<ToolContract[]> {
  const response = await fetch(`${API_BASE}/api/apps/${slug}/contracts`, { cache: 'no-store' });
  if (!response.ok) {
    throw new Error(`Failed to load contracts for ${slug}: ${response.status}`);
  }
  const data = await response.json();
  return z.array(toolContractSchema).parse(data);
}

export async function fetchTenants(): Promise<Tenant[]> {
  const response = await fetch(`${API_BASE}/api/tenants`, { cache: 'no-store' });
  if (!response.ok) {
    throw new Error(`Failed to load tenants: ${response.status}`);
  }
  const data = await response.json();
  return z.array(tenantSchema).parse(data);
}

export interface RegistrationBundle {
  name: string;
  description: string;
  iconUrl: string | null;
  version: string;
  appIdentifier: string;
  mcpServerUrl: string;
  authType: string;
  privacyPolicyUrl: string | null;
  termsUrl: string | null;
  websiteUrl: string | null;
}

export async function fetchRegistration(slug: string): Promise<RegistrationBundle> {
  const response = await fetch(`${API_BASE}/api/apps/${slug}/registration`, { cache: 'no-store' });
  if (!response.ok) {
    throw new Error(`Failed to load registration for ${slug}: ${response.status}`);
  }
  return (await response.json()) as RegistrationBundle;
}
