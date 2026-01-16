import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { prisma } from '../prisma';
import { getAppBySlug, loadDataset, normalizeEntities, resolveTenantId, updateEntities } from '../services/dataset-service';

const paramsSchema = z.object({ appSlug: z.string().min(1) });

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Accept, Authorization, MCP-Session-Id, mcp-session-id'
};

export async function registerMcpRoutes(app: FastifyInstance) {
  app.route({
    method: ['GET', 'POST', 'DELETE', 'OPTIONS'],
    url: '/mcp/:appSlug',
    handler: async (request, reply) => {
      if (request.method === 'OPTIONS') {
        Object.entries(corsHeaders).forEach(([key, value]) => reply.header(key, value));
        reply.code(200).send();
        return;
      }

      if (request.method !== 'POST') {
        Object.entries(corsHeaders).forEach(([key, value]) => reply.header(key, value));
        reply.code(405).send({ message: 'Method not allowed' });
        return;
      }

      const { appSlug } = paramsSchema.parse(request.params);
      const appRecord = await getAppBySlug(appSlug);
      if (!appRecord) {
        reply.code(404).send({ message: 'App not found' });
        return;
      }

      const tenantSelector = request.headers['x-demo-tenant'] as string | undefined;
      const tenantId = await resolveTenantId(tenantSelector);
      if (!tenantId) {
        reply.code(400).send({ message: 'Tenant not found' });
        return;
      }

      const contract = await prisma.toolContract.findFirst({
        where: { appId: appRecord.id },
        orderBy: { createdAt: 'desc' }
      });

      const specSchema = z.object({
        entities: z.array(
          z.object({
            name: z.string(),
            description: z.string().optional(),
            fields: z.array(
              z.object({
                name: z.string(),
                type: z.enum(['string', 'number', 'boolean', 'date', 'enum', 'currency']).optional(),
                options: z.array(z.string()).optional()
              })
            )
          })
        )
      });

      const spec = contract ? specSchema.safeParse(contract.specJson) : null;
      const entities = spec?.success ? spec.data.entities : [];

      const server = new McpServer({
        name: `${appRecord.name} MCP`,
        version: appRecord.version
      });

      const listSchema = z.object({ limit: z.number().int().optional() });
      const getSchema = z.object({ id: z.string() });
      const createSchema = z.object({ payload: z.record(z.any()) });
      const updateSchema = z.object({ id: z.string(), payload: z.record(z.any()) });

      for (const entity of entities) {
        const entityName = entity.name;

        server.registerTool(
          `list_${entityName}`,
          {
            title: `List ${entityName}`,
            description: entity.description ?? `List ${entityName}`,
            inputSchema: listSchema
          },
          async ({ limit }) => {
            const dataset = await loadDataset(appRecord.id, tenantId);
            if (!dataset) {
              return { content: [{ type: 'text', text: 'Dataset not found' }] };
            }
            const entityMap = normalizeEntities(dataset.json as Record<string, unknown>);
            const items = entityMap[entityName] ?? [];
            const sliced = typeof limit === 'number' ? items.slice(0, limit) : items;
            return {
              content: [{ type: 'text', text: `Returned ${sliced.length} ${entityName}` }],
              structuredContent: { items: sliced }
            };
          }
        );

        server.registerTool(
          `get_${entityName}`,
          {
            title: `Get ${entityName}`,
            description: `Get a single ${entityName} by id`,
            inputSchema: getSchema
          },
          async ({ id }) => {
            const dataset = await loadDataset(appRecord.id, tenantId);
            if (!dataset) {
              return { content: [{ type: 'text', text: 'Dataset not found' }] };
            }
            const entityMap = normalizeEntities(dataset.json as Record<string, unknown>);
            const items = entityMap[entityName] ?? [];
            const item = items.find((entry) => String(entry.id) === id);
            if (!item) {
              return { content: [{ type: 'text', text: 'Item not found' }] };
            }
            return { content: [{ type: 'text', text: `Found ${entityName}` }], structuredContent: item };
          }
        );

        server.registerTool(
          `create_${entityName}`,
          {
            title: `Create ${entityName}`,
            description: `Create a ${entityName} record`,
            inputSchema: createSchema
          },
          async ({ payload }) => {
            const dataset = await loadDataset(appRecord.id, tenantId);
            if (!dataset) {
              return { content: [{ type: 'text', text: 'Dataset not found' }] };
            }
            const entityMap = normalizeEntities(dataset.json as Record<string, unknown>);
            const items = entityMap[entityName] ?? [];
            const record = { id: crypto.randomUUID(), ...payload };
            const updated = [...items, record];
            await updateEntities(dataset.id, { ...entityMap, [entityName]: updated });
            return { content: [{ type: 'text', text: `Created ${entityName}` }], structuredContent: record };
          }
        );

        server.registerTool(
          `update_${entityName}`,
          {
            title: `Update ${entityName}`,
            description: `Update a ${entityName} record`,
            inputSchema: updateSchema
          },
          async ({ id, payload }) => {
            const dataset = await loadDataset(appRecord.id, tenantId);
            if (!dataset) {
              return { content: [{ type: 'text', text: 'Dataset not found' }] };
            }
            const entityMap = normalizeEntities(dataset.json as Record<string, unknown>);
            const items = entityMap[entityName] ?? [];
            const updatedItems = items.map((entry) =>
              String(entry.id) === id ? { ...entry, ...payload } : entry
            );
            await updateEntities(dataset.id, { ...entityMap, [entityName]: updatedItems });
            const updated = updatedItems.find((entry) => String(entry.id) === id);
            return { content: [{ type: 'text', text: `Updated ${entityName}` }], structuredContent: updated };
          }
        );
      }

      const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined });

      try {
        await server.connect(transport);
        Object.entries(corsHeaders).forEach(([key, value]) => reply.header(key, value));
        await transport.handleRequest(request.raw, reply.raw, request.body as unknown);
      } catch (error) {
        request.log.error({ error }, 'MCP request failed');
        if (!reply.sent) {
          reply.code(500).send({ message: 'MCP error' });
        }
      } finally {
        await transport.close();
        await server.close();
      }
    }
  });
}
