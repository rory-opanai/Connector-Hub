import { Prisma } from '@prisma/client';
import { prisma } from '../prisma';

export type DatasetEntities = Record<string, Array<Record<string, unknown>>>;
type TenantPurpose = 'shared_demo' | 'per_customer' | 'per_se';

export async function getAppBySlug(slug: string) {
  return prisma.app.findUnique({ where: { slug } });
}

export async function resolveTenantId(selector?: string) {
  if (!selector) {
    const shared = await prisma.tenant.findFirst({ where: { purpose: 'shared_demo' } });
    return shared?.id ?? null;
  }

  const byId = await prisma.tenant.findUnique({ where: { id: selector } });
  if (byId) return byId.id;

  const byPurpose = await prisma.tenant.findFirst({ where: { purpose: selector as TenantPurpose } });
  return byPurpose?.id ?? null;
}

export async function loadDataset(appId: string, tenantId: string) {
  return prisma.dataset.findFirst({
    where: { appId, tenantId },
    orderBy: { createdAt: 'desc' }
  });
}

export function normalizeEntities(json: Record<string, unknown>): DatasetEntities {
  if (json.entities && typeof json.entities === 'object') {
    return json.entities as DatasetEntities;
  }
  if (Array.isArray(json.objects)) {
    return { objects: json.objects as Array<Record<string, unknown>> };
  }
  return {};
}

export async function updateEntities(datasetId: string, entities: DatasetEntities) {
  return prisma.dataset.update({
    where: { id: datasetId },
    data: { json: { entities } as Prisma.InputJsonValue }
  });
}
