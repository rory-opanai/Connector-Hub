import type { App as PrismaApp } from '@prisma/client';
import type { App, AppSummary } from '@connector-hub/shared';

export function toAppSummary(app: PrismaApp): AppSummary {
  const previewManifest = app.previewManifest as AppSummary['previewManifest'];
  return {
    id: app.id,
    name: app.name,
    slug: app.slug,
    description: app.description,
    tagline: app.tagline,
    category: app.category,
    capabilities: app.capabilities,
    iconUrl: app.iconUrl,
    version: app.version,
    previewManifest: previewManifest ?? null,
    isDemo: app.isDemo
  };
}

export function toApp(app: PrismaApp): App {
  const previewManifest = app.previewManifest as App['previewManifest'];
  return {
    id: app.id,
    name: app.name,
    slug: app.slug,
    description: app.description,
    tagline: app.tagline,
    category: app.category,
    capabilities: app.capabilities,
    iconUrl: app.iconUrl,
    version: app.version,
    privacyPolicyUrl: app.privacyPolicyUrl,
    termsUrl: app.termsUrl,
    websiteUrl: app.websiteUrl,
    previewManifest: previewManifest ?? null,
    isDemo: app.isDemo,
    internalNotes: app.internalNotes,
    createdAt: app.createdAt.toISOString(),
    updatedAt: app.updatedAt.toISOString()
  };
}
