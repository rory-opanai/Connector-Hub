import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { prisma } from '../prisma';

const tenantInputSchema = z.object({
  name: z.string().min(1),
  purpose: z.enum(['shared_demo', 'per_customer', 'per_se'])
});

export async function registerTenantRoutes(app: FastifyInstance) {
  app.get('/api/tenants', async () => {
    return prisma.tenant.findMany({ orderBy: { createdAt: 'asc' } });
  });

  app.post('/api/tenants', async (request, reply) => {
    const payload = tenantInputSchema.parse(request.body);
    const created = await prisma.tenant.create({ data: payload });
    reply.code(201);
    return created;
  });
}
