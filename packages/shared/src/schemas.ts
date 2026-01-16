import { z } from 'zod';

export const previewCardSchema = z.object({
  title: z.string(),
  subtitle: z.string().optional(),
  metric: z.string().optional(),
  accent: z.string().optional()
});

export const previewManifestSchema = z.object({
  layout: z.enum(['single', 'triple']),
  headline: z.string(),
  subheadline: z.string(),
  ctaLabel: z.string().optional(),
  cards: z.array(previewCardSchema).optional(),
  bannerImageUrl: z.string().url().optional()
});

const iconRefSchema = z
  .string()
  .min(1)
  .refine((value) => value.startsWith('/') || value.startsWith('http://') || value.startsWith('https://'), {
    message: 'Invalid icon reference'
  });

export const appSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  slug: z.string(),
  description: z.string(),
  tagline: z.string().optional().nullable(),
  category: z.string(),
  capabilities: z.array(z.string()),
  iconUrl: iconRefSchema.optional().nullable(),
  version: z.string(),
  privacyPolicyUrl: z.string().url().optional().nullable(),
  termsUrl: z.string().url().optional().nullable(),
  websiteUrl: z.string().url().optional().nullable(),
  previewManifest: previewManifestSchema.optional().nullable(),
  isDemo: z.boolean(),
  internalNotes: z.string().optional().nullable(),
  createdAt: z.string().datetime().optional(),
  updatedAt: z.string().datetime().optional()
});

export const appSummarySchema = appSchema.pick({
  id: true,
  name: true,
  slug: true,
  description: true,
  tagline: true,
  category: true,
  capabilities: true,
  iconUrl: true,
  version: true,
  previewManifest: true,
  isDemo: true
});

export const toolContractKindSchema = z.enum(['openapi', 'mcp_tools', 'custom']);

export const toolContractSchema = z.object({
  id: z.string().uuid(),
  appId: z.string().uuid(),
  kind: toolContractKindSchema,
  specJson: z.unknown(),
  version: z.string(),
  createdAt: z.string().datetime()
});

export const tenantPurposeSchema = z.enum(['shared_demo', 'per_customer', 'per_se']);

export const tenantSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  purpose: tenantPurposeSchema,
  createdAt: z.string().datetime()
});

export const datasetSchema = z.object({
  id: z.string().uuid(),
  appId: z.string().uuid(),
  tenantId: z.string().uuid(),
  name: z.string(),
  json: z.unknown(),
  schemaVersion: z.string(),
  summary: z.string().optional().nullable(),
  generationMetadata: z.unknown().optional().nullable(),
  baselineJson: z.unknown().optional().nullable(),
  baselineSummary: z.string().optional().nullable(),
  createdAt: z.string().datetime()
});

export const appListResponseSchema = z.array(appSummarySchema);

export type PreviewCard = z.infer<typeof previewCardSchema>;
export type PreviewManifest = z.infer<typeof previewManifestSchema>;
export type App = z.infer<typeof appSchema>;
export type AppSummary = z.infer<typeof appSummarySchema>;
export type ToolContract = z.infer<typeof toolContractSchema>;
export type Tenant = z.infer<typeof tenantSchema>;
export type Dataset = z.infer<typeof datasetSchema>;
