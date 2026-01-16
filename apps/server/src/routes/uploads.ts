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
    const uploadsDir = process.env.UPLOADS_DIR ?? path.join(process.cwd(), 'uploads');
    await fs.mkdir(uploadsDir, { recursive: true });
    const target = path.join(uploadsDir, fileName);

    await fs.writeFile(target, await data.toBuffer());

    return { url: `/uploads/${fileName}` };
  });
}
