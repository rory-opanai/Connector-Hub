# Architecture

## Problem statement
Connector Hub provides a demo-first directory of mock connector apps with a backend that stores apps, tool contracts, datasets, and a runtime surface for mock endpoints.

## Non-goals
- Production-grade auth, billing, or third-party connector execution.
- Full marketplace features or automated publishing flows.

## Assumptions
- TypeScript throughout the monorepo.
- Next.js (App Router) for the web dashboard.
- Fastify for the API runtime.
- Postgres via Docker Compose and Prisma for migrations and ORM.
- Shared schemas with Zod in `packages/shared`.
- v0.1 uses no auth; MCP registration lists Auth = None.

## Architecture overview
- Monorepo with `apps/web`, `apps/server`, `packages/shared`, and `packages/ui`.
- Next.js consumes typed API responses from the Fastify server.
- Fastify was chosen over Express for its plugin architecture, performance, and first-class schema validation support, which aligns with contract-driven mock APIs.
- Postgres backs the core entities; Prisma manages migrations and client generation.

## Milestones + checklists
- See `.agent/PLANS.md` for the active ExecPlan and milestone tracking.

## Data model
Tables (via Prisma):
- `App`
  - Fields: name, slug, description, tagline, category, capabilities, iconUrl, version, privacyPolicyUrl, termsUrl, websiteUrl, previewManifest, isDemo, internalNotes
  - Has many `ToolContract` and `Dataset`
- `ToolContract`
  - Fields: kind, specJson, version, createdAt
  - Belongs to `App`
- `Tenant`
  - Fields: name, purpose, createdAt
  - Has many `Dataset`
- `Dataset`
  - Fields: name, json, schemaVersion, createdAt
  - Belongs to `App` and `Tenant`
  - Generation metadata: summary, generationMetadata, baselineJson, baselineSummary

Relationships:
- `App (1) -> (many) ToolContract`
- `App (1) -> (many) Dataset`
- `Tenant (1) -> (many) Dataset`

## API surface
- `GET /health`
- `GET /api/apps` (search + category filtering)
- `GET /api/apps/:slug`
- `POST /api/apps`
- `PUT /api/apps/:slug`
- `DELETE /api/apps/:slug`
- `GET /api/apps/:slug/contracts`
- `POST /api/apps/:slug/contracts`
- `GET /api/apps/:slug/datasets`
- `POST /api/apps/:slug/datasets`
- `POST /api/apps/:slug/datasets/generate`
- `POST /api/apps/:slug/datasets/:datasetId/clone`
- `POST /api/apps/:slug/datasets/:datasetId/reset`
- `GET /api/tenants`
- `POST /api/tenants`
- `GET /api/apps/:slug/registration`
- `ANY /mock/:appSlug/...`
- `GET|POST /mcp/:appSlug`

## UI pages
- `/apps` — directory view
- `/apps/[slug]` — app detail
- `/apps/[slug]/connect` — placeholder connection setup

## Testing strategy
- Vitest unit tests for shared schema and basic server/web smoke tests.

## Risks and open questions
- Extending preview manifests into a richer UI schema.
- Modeling tool contracts beyond the initial OpenAPI stub.

## Rollout/deployment notes
- Local Postgres via `docker compose`.
- `pnpm dev` runs Next.js and Fastify concurrently.
