# ExecPlans

## 2026-01-16 — Fix Vercel build + API base defaults

### Goal
- Unblock Vercel builds by syncing `pnpm-lock.yaml` with workspace deps.
- Ensure the web app does not default to `http://localhost:3001` in production when `NEXT_PUBLIC_API_BASE_URL` is unset.

### Scope
- Update `pnpm-lock.yaml` to include missing server deps referenced by TypeScript build.
- Update web API base defaults (client: same-origin; server: use `VERCEL_URL` origin fallback).

### Status
- completed

## 2026-01-16 — Deploy `apps/server` to Vercel (serverless)

### Goal
- Make the Fastify API deployable on Vercel by running it as a Serverless Function (no `listen()`).

### Scope
- Add a Vercel Function entrypoint that adapts Fastify to `(req, res)`.
- Add `apps/server/vercel.json` routing all paths to that function.
- Make uploads use `UPLOADS_DIR` so Vercel can use `/tmp/uploads`.
- Avoid loading `.env.example` in production (forces real `DATABASE_URL` on Vercel).

### Status
- completed

## 2026-01-16 — Push initial codebase to GitHub

### Goal
- Publish the current local ConnectorHub workspace to the GitHub repository `rory-opanai/Connector-Hub`.

### Scope
- Initialize git repository (if missing)
- Ensure `.gitignore` prevents committing dependencies/build artifacts
- Create initial commit on `main`
- Add `origin` remote and push to GitHub

### Status
- completed
  - pushed `main` to `origin` (initial commit: `f182449`)

# ExecPlan Template

## Problem statement
- 

## Non-goals
- 

## Assumptions
- 

## Architecture overview
- 

## Milestones + checklists
### Milestone 0 — 
Checklist:
- [ ] 

Acceptance checks (run from repo root):
- `pnpm lint`
- `pnpm typecheck`
- `pnpm test`

### Milestone 1 — 
Checklist:
- [ ] 

Acceptance checks (run from repo root):
- `pnpm lint`
- `pnpm typecheck`
- `pnpm test`

## Data model
- 

## API surface
- 

## UI pages
- 

## Testing strategy
- 

## Risks and open questions
- 

## Rollout/deployment notes
- 

---

# ExecPlan — Connector Hub v0.1

## Problem statement
Deliver a functional v0.1 Connector Hub: a directory UI, admin workflows for creating mock apps, schema-aware dummy data generation, and MCP-ready endpoints so each mock app can be registered in ChatGPT.

## Non-goals
- Production-grade auth, billing, or real connector execution.
- Full widget runtime beyond preview manifests (initial renderer only).

## Assumptions
- TypeScript across web + server + shared packages.
- Web: Next.js (App Router) + Tailwind CSS.
- Server: Fastify + Prisma.
- Database: Postgres via Docker Compose (mapped to host `5433`).
- Shared schemas with Zod.
- v0.1 uses **no auth**; MCP registration lists Auth = None.
- MCP base URL: `https://demo.hub/mcp/{appSlug}` (local: `http://localhost:3001/mcp/{appSlug}`).

## Architecture overview
- Monorepo layout under `/apps` and `/packages` with shared schema + UI packages.
- Web app fetches typed data from the API and exposes admin workflows for mock app creation.
- Server exposes CRUD-lite endpoints for apps, tool contracts, datasets, tenants, and MCP/export endpoints.

## Milestones + checklists
### Milestone 0 — Repo scaffolding + shared schemas
Checklist:
- [x] Set up pnpm workspace config and root tooling (eslint, prettier, tsconfig base).
- [x] Create package skeletons for `apps/web`, `apps/server`, `packages/shared`, `packages/ui`.
- [x] Define shared Zod schemas and TypeScript types for App, ToolContract, Dataset, Tenant.
- [x] Document local dev commands and wire `pnpm lint/typecheck/test`.

Acceptance checks (run from repo root):
- `pnpm -w lint`
- `pnpm -w typecheck`
- `pnpm -w test`

### Milestone 1 — Postgres + Prisma + core APIs
Checklist:
- [x] Add Postgres + Prisma schema and seed data.
- [x] Implement API endpoints for apps list/detail with search + category filters.
- [x] Add CRUD-lite endpoints for tool contracts, datasets, and tenants.
- [x] Add API request/response examples in docs.

Acceptance checks (run from repo root):
- `pnpm -w test`
- `pnpm -w dev`

### Milestone 2 — Mock runtime service
Checklist:
- [x] Implement runtime route dispatcher (per-app base path).
- [x] Resolve tool contract definitions and dataset bindings.
- [x] Support mock responses based on dataset fixtures.
- [x] Add minimal observability logs for requests.

Acceptance checks (run from repo root):
- `pnpm -w lint`
- `pnpm -w typecheck`
- `pnpm -w test`

### Milestone 3 — Web dashboard (directory + detail pages)
Checklist:
- [x] Directory page with filters and app cards.
- [x] App detail page with preview hero + information table.
- [x] App detail page shows ChatGPT registration info + copyable MCP URL.
- [x] Dataset detail view with sample rows.
- [x] Seeded mock data viewable via API.

Acceptance checks (run from repo root):
- `pnpm -w lint`
- `pnpm -w typecheck`
- `pnpm -w test`

### Milestone 4 — Admin + dummy data workflows
Checklist:
- [x] Admin app CRUD (create/edit/delete) with icon upload or URL.
- [x] ToolContract onboarding wizard (OpenAPI upload + manual tools list).
- [x] Dataset management per app + tenant (create/edit/reset/clone).
- [x] Dummy data wizard (scenario/persona/scale/constraints) with schema-aware generation.
- [x] Store dataset generation metadata + summary.

Acceptance checks (run from repo root):
- `pnpm -w lint`
- `pnpm -w typecheck`
- `pnpm -w test`

### Milestone 5 — MCP server + registration export
Checklist:
- [x] MCP endpoints per app at `/mcp/{appSlug}` with tool discovery + invocation.
- [x] MCP tool invocation uses dataset-backed handlers.
- [x] Admin export panel + downloadable JSON bundle for ChatGPT registration.

Acceptance checks (run from repo root):
- `pnpm -w test`

### Milestone 6 — Preview manifest renderer + editor
Checklist:
- [ ] Declarative preview schema (cards, tables, kanban).
- [ ] Renderer in `packages/ui`.
- [ ] Admin editor with schema validation and live preview.

Acceptance checks (run from repo root):
- `pnpm -w test`

### Milestone 7 — Optional widget path
Checklist:
- [ ] `apps/widget` build for iframe-based widgets.
- [ ] Example widgets (CRM list, ticket queue, kanban).
- [ ] MCP registration for widget resources.

Acceptance checks (run from repo root):
- `pnpm -w test`

### Milestone 8 — Contract update workflow
Checklist:
- [ ] Upload new OpenAPI version + validation tests.
- [ ] Changelog summary (added/removed/changed endpoints).
- [ ] Snapshot tests per contract version.
- [ ] Dataset regeneration helpers for schema changes.

Acceptance checks (run from repo root):
- `pnpm -w test`

### Milestone 9 — Team usage readiness
Checklist:
- [ ] RBAC (Admin vs SE).
- [ ] Audit logs for contract/dataset changes.
- [ ] Rate limiting + request IDs.
- [ ] CI pipeline (lint/test/build).
- [ ] Deployment config + RUNBOOK.md.

Acceptance checks (run from repo root):
- `pnpm -w test`

## Data model
- App
  - id (uuid)
  - name (string)
  - slug (string)
  - description (string)
  - tagline (string | null)
  - category (string)
  - capabilities (string[])
  - iconUrl (string | null)
  - version (string)
  - privacyPolicyUrl (string | null)
  - termsUrl (string | null)
  - websiteUrl (string | null)
  - previewManifest (json | null)
  - isDemo (boolean)
  - internalNotes (string | null)
  - createdAt, updatedAt
- ToolContract
  - id (uuid)
  - appId (fk)
  - kind (openapi | mcp_tools | custom)
  - specJson (jsonb)
  - version (string)
  - createdAt
- Dataset
  - id (uuid)
  - appId (fk)
  - tenantId (fk)
  - name (string)
  - json (jsonb)
  - schemaVersion (string)
  - summary (string | null)
  - generationMetadata (jsonb | null)
  - createdAt
- Tenant
  - id (uuid)
  - name (string)
  - purpose (shared_demo | per_customer | per_se)
  - createdAt

## API surface
- `GET /health`
- `GET /api/apps` — list apps with `search` + `category` filters
- `GET /api/apps/:slug` — app detail

## UI pages
- `/apps` — directory of apps (cards, filters, categories)
- `/apps/[slug]` — app detail (preview + info)
- `/apps/[slug]/connect` — placeholder connection setup

## Testing strategy
- Vitest unit tests for shared schemas and minimal server/web smoke tests.

## Risks and open questions
- Expanding preview manifests into a full UI schema.
- Tool contract modeling beyond stub OpenAPI definitions.

## Rollout/deployment notes
- Local Postgres via Docker Compose.
- `pnpm dev` runs Next.js + Fastify concurrently.
