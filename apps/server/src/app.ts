import Fastify from 'fastify';
import cors from '@fastify/cors';
import multipart from '@fastify/multipart';
import fastifyStatic from '@fastify/static';
import path from 'path';
import fs from 'fs';
import { registerHealthRoutes } from './routes/health';
import { registerAppRoutes } from './routes/apps';
import { registerContractRoutes } from './routes/contracts';
import { registerDatasetRoutes } from './routes/datasets';
import { registerTenantRoutes } from './routes/tenants';
import { registerRuntimeRoutes } from './routes/runtime';
import { registerMcpRoutes } from './routes/mcp';
import { registerUploadRoutes } from './routes/uploads';

export async function buildServer() {
  const app = Fastify({
    logger: true
  });

  await app.register(cors, { origin: true });
  await app.register(multipart);

  const uploadsRoot = process.env.UPLOADS_DIR ?? path.join(process.cwd(), 'uploads');
  fs.mkdirSync(uploadsRoot, { recursive: true });
  await app.register(fastifyStatic, {
    root: uploadsRoot,
    prefix: '/uploads/'
  });
  await registerHealthRoutes(app);
  await registerAppRoutes(app);
  await registerContractRoutes(app);
  await registerDatasetRoutes(app);
  await registerTenantRoutes(app);
  await registerRuntimeRoutes(app);
  await registerMcpRoutes(app);
  await registerUploadRoutes(app);

  return app;
}
