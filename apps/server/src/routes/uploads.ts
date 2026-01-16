import type { FastifyInstance } from 'fastify';
import path from 'path';
import fs from 'fs/promises';
import crypto from 'crypto';

export async function registerUploadRoutes(app: FastifyInstance) {
  app.post('/api/uploads', async (request, reply) => {
    const data = await request.file();
    if (!data) {
      reply.code(400);
      return { message: 'No file provided' };
    }

    const extension = path.extname(data.filename) || '.png';
    const fileName = `${crypto.randomUUID()}${extension}`;
    const target = path.join(process.cwd(), 'uploads', fileName);

    await fs.writeFile(target, await data.toBuffer());

    return { url: `/uploads/${fileName}` };
  });
}
