import type { FastifyInstance, FastifyRequest } from 'fastify';
import { z } from 'zod';
import { getAppBySlug, loadDataset, normalizeEntities, resolveTenantId, updateEntities } from '../services/dataset-service';

const paramsSchema = z.object({
  appSlug: z.string().min(1),
  resource: z.string().optional(),
  id: z.string().optional()
});

const tenantHeaderSchema = z.string().optional();

function parseTenantSelector(request: FastifyRequest) {
  const headerValue = tenantHeaderSchema.parse(request.headers['x-demo-tenant']);
  return typeof headerValue === 'string' ? headerValue : undefined;
}

export async function registerRuntimeRoutes(app: FastifyInstance) {
  app.get('/mock/:appSlug/health', async (request, reply) => {
    const { appSlug } = paramsSchema.parse(request.params);
    const appRecord = await getAppBySlug(appSlug);
    if (!appRecord) {
      reply.code(404);
      return { message: 'App not found' };
    }

    return { status: 'ok', appSlug };
  });

  app.route({
    method: ['GET', 'POST', 'PATCH', 'DELETE'],
    url: '/mock/:appSlug/:resource/:id?',
    handler: async (request, reply) => {
      const { appSlug, resource, id } = paramsSchema.parse(request.params);
      if (!resource) {
        reply.code(400);
        return { message: 'Resource is required' };
      }

      const appRecord = await getAppBySlug(appSlug);
      if (!appRecord) {
        reply.code(404);
        return { message: 'App not found' };
      }

      const tenantSelector = parseTenantSelector(request);
      const tenantId = await resolveTenantId(tenantSelector);
      if (!tenantId) {
        reply.code(400);
        return { message: 'Tenant not found' };
      }

      const dataset = await loadDataset(appRecord.id, tenantId);

      if (!dataset) {
        reply.code(404);
        return { message: 'Dataset not found' };
      }

      const entities = normalizeEntities(dataset.json as Record<string, unknown>);
      const collection = entities[resource] ?? [];

      if (request.method === 'GET' && !id) {
        return { items: collection };
      }

      if (request.method === 'GET' && id) {
        const item = collection.find((entry) => String(entry.id) === id);
        if (!item) {
          reply.code(404);
          return { message: 'Item not found' };
        }
        return item;
      }

      if (request.method === 'POST') {
        const payload = request.body as Record<string, unknown>;
        const next = { id: payload.id ?? crypto.randomUUID(), ...payload };
        const updatedCollection = [...collection, next];
        const updatedEntities = { ...entities, [resource]: updatedCollection };

        await updateEntities(dataset.id, updatedEntities);

        reply.code(201);
        return next;
      }

      if (request.method === 'PATCH' && id) {
        const payload = request.body as Record<string, unknown>;
        let found = false;
        const updatedCollection = collection.map((entry) => {
          if (String(entry.id) === id) {
            found = true;
            return { ...entry, ...payload };
          }
          return entry;
        });

        if (!found) {
          reply.code(404);
          return { message: 'Item not found' };
        }

        const updatedEntities = { ...entities, [resource]: updatedCollection };
        await updateEntities(dataset.id, updatedEntities);

        return updatedCollection.find((entry) => String(entry.id) === id);
      }

      if (request.method === 'DELETE' && id) {
        const updatedCollection = collection.filter((entry) => String(entry.id) !== id);
        const updatedEntities = { ...entities, [resource]: updatedCollection };

        await updateEntities(dataset.id, updatedEntities);

        reply.code(204);
        return null;
      }

      reply.code(405);
      return { message: 'Unsupported operation' };
    }
  });
}
