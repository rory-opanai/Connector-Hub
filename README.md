# Connector Hub

Connector Hub is a demo-first dashboard for managing mock connector apps, their tool contracts, datasets, and runtime endpoints.

## Local setup
1) Install dependencies:
   - `pnpm install`
2) Start Postgres:
   - `docker compose up -d`
3) Configure env files:
   - `cp apps/server/.env.example apps/server/.env`
   - `cp apps/web/.env.example apps/web/.env`
4) Run database migrations + seed:
   - `pnpm --filter @connector-hub/server db:migrate`
   - `pnpm --filter @connector-hub/server db:seed`
5) Start the dev servers:
   - `pnpm dev`

Web: `http://localhost:3000`
Server: `http://localhost:3001`

Note: Postgres runs on port `5433` to avoid conflicts with local Postgres installs. Update `apps/server/.env` if you prefer a different port.

## Admin flows
- Admin UI: `http://localhost:3000/admin`
- MCP smoke test: `pnpm --filter @connector-hub/server mcp:smoke jira-demo`

## Common commands
- `pnpm -w lint`
- `pnpm -w typecheck`
- `pnpm -w test`
- `pnpm -w dev`
