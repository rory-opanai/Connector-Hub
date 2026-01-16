import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { previewManifestSchema } from '@connector-hub/shared';
import { Prisma } from '@prisma/client';
import { prisma } from '../prisma';
import { env } from '../env';
import { toApp, toAppSummary } from '../serializers';

const listQuerySchema = z.object({
  search: z.string().optional(),
  category: z.string().optional()
});

const iconRefSchema = z
  .string()
  .min(1)
  .refine((value) => value.startsWith('/') || value.startsWith('http://') || value.startsWith('https://'), {
    message: 'Invalid icon reference'
  });

const appInputSchema = z.object({
  name: z.string().min(1),
  slug: z.string().min(1),
  description: z.string().min(1),
  tagline: z.string().optional().nullable(),
  category: z.string().min(1),
  capabilities: z.array(z.string()),
  iconUrl: iconRefSchema.optional().nullable(),
  version: z.string().min(1),
  privacyPolicyUrl: z.string().url().optional().nullable(),
  termsUrl: z.string().url().optional().nullable(),
  websiteUrl: z.string().url().optional().nullable(),
  previewManifest: previewManifestSchema.optional().nullable(),
  isDemo: z.boolean().optional(),
  internalNotes: z.string().optional().nullable()
});

export async function registerAppRoutes(app: FastifyInstance) {
  app.get('/api/apps', async (request) => {
    const { search, category } = listQuerySchema.parse(request.query);

    const where: Record<string, unknown> = {};
    if (category) {
      where.category = { equals: category };
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { slug: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } }
      ];
    }

    const apps = await prisma.app.findMany({
      where,
      orderBy: { name: 'asc' }
    });

    return apps.map(toAppSummary);
  });

  app.get('/api/apps/:slug', async (request, reply) => {
    const paramsSchema = z.object({ slug: z.string().min(1) });
    const { slug } = paramsSchema.parse(request.params);

    const appRecord = await prisma.app.findUnique({ where: { slug } });
    if (!appRecord) {
      reply.code(404);
      return { message: 'App not found' };
    }

    return toApp(appRecord);
  });

  app.get('/api/apps/:slug/registration', async (request, reply) => {
    const paramsSchema = z.object({ slug: z.string().min(1) });
    const { slug } = paramsSchema.parse(request.params);

    const appRecord = await prisma.app.findUnique({ where: { slug } });
    if (!appRecord) {
      reply.code(404);
      return { message: 'App not found' };
    }

    const base = (env.MCP_BASE_URL ?? 'http://localhost:3001/mcp').replace(/\/$/, '');
    return {
      name: appRecord.name,
      description: appRecord.description,
      iconUrl: appRecord.iconUrl,
      version: appRecord.version,
      appIdentifier: appRecord.slug,
      mcpServerUrl: `${base}/${appRecord.slug}`,
      authType: 'none',
      privacyPolicyUrl: appRecord.privacyPolicyUrl,
      termsUrl: appRecord.termsUrl,
      websiteUrl: appRecord.websiteUrl
    };
  });

  app.post('/api/apps', async (request, reply) => {
    const payload = appInputSchema.parse(request.body);
    const { previewManifest: previewInput, ...rest } = payload;

    try {
      const previewManifest =
        previewInput === null
          ? Prisma.DbNull
          : previewInput === undefined
          ? undefined
          : (previewInput as Prisma.InputJsonValue);

      const created = await prisma.app.create({
        data: {
          ...rest,
          isDemo: payload.isDemo ?? true,
          ...(previewManifest !== undefined ? { previewManifest } : {})
        }
      });
      reply.code(201);
      return toApp(created);
    } catch (error) {
      request.log.error(error, 'Failed to create app');
      reply.code(409);
      return { message: 'App slug already exists' };
    }
  });

  app.put('/api/apps/:slug', async (request, reply) => {
    const paramsSchema = z.object({ slug: z.string().min(1) });
    const { slug } = paramsSchema.parse(request.params);
    const payload = appInputSchema.partial().parse(request.body);
    const { previewManifest: previewInput, ...rest } = payload;

    const existing = await prisma.app.findUnique({ where: { slug } });
    if (!existing) {
      reply.code(404);
      return { message: 'App not found' };
    }

    const previewManifest =
      previewInput === null
        ? Prisma.DbNull
        : previewInput === undefined
        ? undefined
        : (previewInput as Prisma.InputJsonValue);

    const updated = await prisma.app.update({
      where: { id: existing.id },
      data: {
        ...rest,
        ...(previewManifest !== undefined ? { previewManifest } : {})
      }
    });

    return toApp(updated);
  });

  app.delete('/api/apps/:slug', async (request, reply) => {
    const paramsSchema = z.object({ slug: z.string().min(1) });
    const { slug } = paramsSchema.parse(request.params);

    const existing = await prisma.app.findUnique({ where: { slug } });
    if (!existing) {
      reply.code(404);
      return { message: 'App not found' };
    }

    await prisma.app.delete({ where: { id: existing.id } });
    reply.code(204);
    return null;
  });
}
