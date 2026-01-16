import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import yaml from 'js-yaml';
import { prisma } from '../prisma';

const paramsSchema = z.object({ slug: z.string().min(1) });
const contractInputSchema = z.object({
  kind: z.enum(['openapi', 'mcp_tools', 'custom']),
  specJson: z.unknown().optional(),
  specText: z.string().optional(),
  specFormat: z.enum(['json', 'yaml']).optional(),
  version: z.string().min(1)
});

export async function registerContractRoutes(app: FastifyInstance) {
  app.get('/api/apps/:slug/contracts', async (request, reply) => {
    const { slug } = paramsSchema.parse(request.params);
    const appRecord = await prisma.app.findUnique({ where: { slug } });
    if (!appRecord) {
      reply.code(404);
      return { message: 'App not found' };
    }

    return prisma.toolContract.findMany({
      where: { appId: appRecord.id },
      orderBy: { createdAt: 'desc' }
    });
  });

  app.post('/api/apps/:slug/contracts', async (request, reply) => {
    const { slug } = paramsSchema.parse(request.params);
    const payload = contractInputSchema.parse(request.body);

    const appRecord = await prisma.app.findUnique({ where: { slug } });
    if (!appRecord) {
      reply.code(404);
      return { message: 'App not found' };
    }

    const specJson = payload.specJson ?? parseSpecText(payload.specText, payload.specFormat);

    if (!specJson) {
      reply.code(400);
      return { message: 'specJson or specText is required.' };
    }

    const created = await prisma.toolContract.create({
      data: {
        appId: appRecord.id,
        kind: payload.kind,
        specJson,
        version: payload.version
      }
    });

    reply.code(201);
    return created;
  });
}

function parseSpecText(specText?: string, format?: 'json' | 'yaml') {
  if (!specText) return undefined;
  if (format === 'yaml') {
    return yaml.load(specText);
  }
  try {
    return JSON.parse(specText);
  } catch {
    return undefined;
  }
}
