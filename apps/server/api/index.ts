import type { IncomingMessage, ServerResponse } from 'http';
import { buildServer } from '../src/app';

let appPromise: ReturnType<typeof buildServer> | undefined;

async function getApp() {
  if (!appPromise) {
    appPromise = buildServer();
  }
  const app = await appPromise;
  await app.ready();
  return app;
}

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  const app = await getApp();
  app.server.emit('request', req, res);
}

