import 'dotenv/config';
import { env } from './env';
import { buildServer } from './app';

const port = Number(env.PORT ?? 3001);

const app = await buildServer();

app.listen({ port, host: '0.0.0.0' }).catch((error) => {
  app.log.error(error, 'Failed to start server');
  process.exit(1);
});
