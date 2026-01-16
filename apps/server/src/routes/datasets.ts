import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { Prisma } from '@prisma/client';
import { prisma } from '../prisma';
import { getDatasetGenerator, type ToolContractSpec } from '../services/dataset-generator';

const appParamsSchema = z.object({ slug: z.string().min(1) });
const datasetParamsSchema = z.object({ slug: z.string().min(1), datasetId: z.string().min(1) });
const datasetQuerySchema = z.object({ tenantId: z.string().optional() });

const datasetInputSchema = z.object({
  tenantId: z.string().uuid(),
  name: z.string().min(1),
  json: z.unknown(),
  schemaVersion: z.string().min(1),
  summary: z.string().optional().nullable(),
  generationMetadata: z.unknown().optional().nullable(),
  baselineJson: z.unknown().optional().nullable(),
  baselineSummary: z.string().optional().nullable()
});

const generationInputSchema = z.object({
  tenantId: z.string().uuid(),
  scenario: z.string().min(1),
  persona: z.string().min(1),
  scale: z.enum(['small', 'medium', 'large']),
  constraints: z.string().optional(),
  seed: z.number().int().optional()
});

function toJsonInput(value: unknown): Prisma.InputJsonValue {
  return value as Prisma.InputJsonValue;
}

function toOptionalJsonInput(
  value: unknown | null | undefined
): Prisma.InputJsonValue | Prisma.NullableJsonNullValueInput | undefined {
  if (value === undefined) return undefined;
  if (value === null) return Prisma.DbNull;
  return value as Prisma.InputJsonValue;
}

export async function registerDatasetRoutes(app: FastifyInstance) {
  app.get('/api/apps/:slug/datasets', async (request, reply) => {
    const { slug } = appParamsSchema.parse(request.params);
    const { tenantId } = datasetQuerySchema.parse(request.query);

    const appRecord = await prisma.app.findUnique({ where: { slug } });
    if (!appRecord) {
      reply.code(404);
      return { message: 'App not found' };
    }

    return prisma.dataset.findMany({
      where: {
        appId: appRecord.id,
        ...(tenantId ? { tenantId } : {})
      },
      orderBy: { createdAt: 'desc' }
    });
  });

  app.get('/api/apps/:slug/datasets/:datasetId', async (request, reply) => {
    const { slug, datasetId } = datasetParamsSchema.parse(request.params);
    const appRecord = await prisma.app.findUnique({ where: { slug } });
    if (!appRecord) {
      reply.code(404);
      return { message: 'App not found' };
    }

    const dataset = await prisma.dataset.findFirst({
      where: { id: datasetId, appId: appRecord.id }
    });

    if (!dataset) {
      reply.code(404);
      return { message: 'Dataset not found' };
    }

    return dataset;
  });

  app.post('/api/apps/:slug/datasets', async (request, reply) => {
    const { slug } = appParamsSchema.parse(request.params);
    const payload = datasetInputSchema.parse(request.body);

    const appRecord = await prisma.app.findUnique({ where: { slug } });
    if (!appRecord) {
      reply.code(404);
      return { message: 'App not found' };
    }

    const created = await prisma.dataset.create({
      data: {
        appId: appRecord.id,
        tenantId: payload.tenantId,
        name: payload.name,
        json: toJsonInput(payload.json),
        schemaVersion: payload.schemaVersion,
        summary: payload.summary ?? null,
        generationMetadata: toOptionalJsonInput(payload.generationMetadata) ?? Prisma.DbNull,
        baselineJson: toOptionalJsonInput(payload.baselineJson) ?? toJsonInput(payload.json),
        baselineSummary: payload.baselineSummary ?? payload.summary ?? null
      }
    });

    reply.code(201);
    return created;
  });

  app.post('/api/apps/:slug/datasets/generate', async (request, reply) => {
    const { slug } = appParamsSchema.parse(request.params);
    const payload = generationInputSchema.parse(request.body);

    const appRecord = await prisma.app.findUnique({ where: { slug } });
    if (!appRecord) {
      reply.code(404);
      return { message: 'App not found' };
    }

    const contract = await prisma.toolContract.findFirst({
      where: { appId: appRecord.id, kind: 'custom' },
      orderBy: { createdAt: 'desc' }
    });

    if (!contract) {
      reply.code(400);
      return { message: 'No custom tool contract available for generation.' };
    }

    const specSchema = z.object({
      entities: z.array(
        z.object({
          name: z.string(),
          description: z.string().optional(),
          fields: z.array(
            z.object({
              name: z.string(),
              type: z.enum(['string', 'number', 'boolean', 'date', 'enum', 'currency']),
              required: z.boolean().optional(),
              options: z.array(z.string()).optional()
            })
          )
        })
      )
    });

    let spec: ToolContractSpec;
    try {
      spec = specSchema.parse(contract.specJson) as ToolContractSpec;
    } catch {
      reply.code(400);
      return { message: 'Contract schema is missing required entities for data generation.' };
    }
    if (spec.entities.length === 0) {
      reply.code(400);
      return { message: 'Contract schema must define at least one entity.' };
    }
    const generator = getDatasetGenerator();
    const generated = await generator.generate(spec, {
      scenario: payload.scenario,
      persona: payload.persona,
      scale: payload.scale,
      constraints: payload.constraints,
      seed: payload.seed
    });

    const created = await prisma.dataset.create({
      data: {
        appId: appRecord.id,
        tenantId: payload.tenantId,
        name: `${payload.scenario} Dataset`,
        json: toJsonInput(generated.json),
        schemaVersion: contract.version,
        summary: generated.summary,
        generationMetadata: toOptionalJsonInput(generated.metadata) ?? Prisma.DbNull,
        baselineJson: toJsonInput(generated.json),
        baselineSummary: generated.summary
      }
    });

    reply.code(201);
    return created;
  });

  app.patch('/api/apps/:slug/datasets/:datasetId', async (request, reply) => {
    const { slug, datasetId } = datasetParamsSchema.parse(request.params);
    const payload = datasetInputSchema.partial().parse(request.body);
    const { json, ...rest } = payload;

    const appRecord = await prisma.app.findUnique({ where: { slug } });
    if (!appRecord) {
      reply.code(404);
      return { message: 'App not found' };
    }

    const dataset = await prisma.dataset.findFirst({
      where: { id: datasetId, appId: appRecord.id }
    });

    if (!dataset) {
      reply.code(404);
      return { message: 'Dataset not found' };
    }

    const data: Prisma.DatasetUpdateInput = {
      ...rest,
      summary: payload.summary ?? dataset.summary,
      generationMetadata:
        toOptionalJsonInput(payload.generationMetadata) ??
        (dataset.generationMetadata ? toOptionalJsonInput(dataset.generationMetadata) : Prisma.DbNull),
      baselineJson:
        toOptionalJsonInput(payload.baselineJson) ??
        (dataset.baselineJson ? toOptionalJsonInput(dataset.baselineJson) : Prisma.DbNull),
      baselineSummary: payload.baselineSummary ?? dataset.baselineSummary
    };

    if (json !== undefined) {
      data.json = toJsonInput(json);
    }

    const updated = await prisma.dataset.update({
      where: { id: dataset.id },
      data
    });

    return updated;
  });

  app.delete('/api/apps/:slug/datasets/:datasetId', async (request, reply) => {
    const { slug, datasetId } = datasetParamsSchema.parse(request.params);

    const appRecord = await prisma.app.findUnique({ where: { slug } });
    if (!appRecord) {
      reply.code(404);
      return { message: 'App not found' };
    }

    const dataset = await prisma.dataset.findFirst({
      where: { id: datasetId, appId: appRecord.id }
    });

    if (!dataset) {
      reply.code(404);
      return { message: 'Dataset not found' };
    }

    await prisma.dataset.delete({ where: { id: dataset.id } });
    reply.code(204);
    return null;
  });

  app.post('/api/apps/:slug/datasets/:datasetId/clone', async (request, reply) => {
    const params = datasetParamsSchema.parse(request.params);
    const bodySchema = z.object({ tenantId: z.string().uuid(), name: z.string().optional() });
    const { tenantId, name } = bodySchema.parse(request.body);

    const appRecord = await prisma.app.findUnique({ where: { slug: params.slug } });
    if (!appRecord) {
      reply.code(404);
      return { message: 'App not found' };
    }

    const dataset = await prisma.dataset.findFirst({ where: { id: params.datasetId, appId: appRecord.id } });
    if (!dataset) {
      reply.code(404);
      return { message: 'Dataset not found' };
    }

    const cloned = await prisma.dataset.create({
      data: {
        appId: appRecord.id,
        tenantId,
        name: name ?? `${dataset.name} (Clone)`,
        json: toJsonInput(dataset.json),
        schemaVersion: dataset.schemaVersion,
        summary: dataset.summary,
        generationMetadata: dataset.generationMetadata
          ? toOptionalJsonInput(dataset.generationMetadata)
          : Prisma.DbNull,
        baselineJson: dataset.baselineJson
          ? toOptionalJsonInput(dataset.baselineJson)
          : toJsonInput(dataset.json),
        baselineSummary: dataset.baselineSummary ?? dataset.summary
      }
    });

    reply.code(201);
    return cloned;
  });

  app.post('/api/apps/:slug/datasets/:datasetId/reset', async (request, reply) => {
    const { slug, datasetId } = datasetParamsSchema.parse(request.params);

    const appRecord = await prisma.app.findUnique({ where: { slug } });
    if (!appRecord) {
      reply.code(404);
      return { message: 'App not found' };
    }

    const dataset = await prisma.dataset.findFirst({ where: { id: datasetId, appId: appRecord.id } });
    if (!dataset) {
      reply.code(404);
      return { message: 'Dataset not found' };
    }

    if (!dataset.baselineJson) {
      reply.code(400);
      return { message: 'No baseline available to reset.' };
    }

    const updated = await prisma.dataset.update({
      where: { id: dataset.id },
      data: {
        json: toJsonInput(dataset.baselineJson),
        summary: dataset.baselineSummary ?? dataset.summary
      }
    });

    return updated;
  });
}
