import { z } from 'zod';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';

const cwd = process.cwd();
const envPath = path.join(cwd, '.env');
const examplePath = path.join(cwd, '.env.example');

const isProd = process.env.NODE_ENV === 'production';

if (fs.existsSync(envPath)) {
  dotenv.config({ path: envPath });
} else if (!isProd && fs.existsSync(examplePath)) {
  dotenv.config({ path: examplePath });
  console.warn('[connector-hub] Using .env.example defaults for local dev.');
}
const databaseUrlSchema = isProd
  ? z.string().min(1)
  : z.string().default('postgresql://connectorhub:connectorhub@localhost:5433/connectorhub');

const envSchema = z.object({
  DATABASE_URL: databaseUrlSchema,
  PORT: z.string().optional(),
  ADMIN_PASSWORD: z.string().optional(),
  JWT_SECRET: z.string().optional(),
  OPENAI_API_KEY: z.string().optional(),
  MCP_BASE_URL: z.string().optional()
});

export const env = envSchema.parse(process.env);
