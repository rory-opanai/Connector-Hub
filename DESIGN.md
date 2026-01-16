# Design

## Problem statement
Deliver an App Store-style directory and detail experience for Connector Hub that feels curated, premium, and demo-ready.

## Non-goals
- Full production marketplace UX or advanced personalization.
- Interactive widget runtime (future milestone).

## Assumptions
- Next.js App Router with Tailwind CSS.
- Shared UI primitives in `packages/ui`.
- Preview content is driven by a stored preview manifest per app.

## Architecture overview
- `apps/web` composes shared UI primitives with app-specific layouts.
- Directory and detail pages fetch typed data from the server.
- Server-side search/filtering keeps results consistent with the API and avoids over-fetching.

## Milestones + checklists
- See `.agent/PLANS.md` for the active ExecPlan.

## Data model
- UI relies on `App` fields: name, slug, description, tagline, category, capabilities, iconUrl, version, previewManifest, privacy/terms URLs.

## API surface
- `GET /api/apps` supports `search` + `category` query params.
- `GET /api/apps/:slug` returns full app detail including preview manifest.

## UI pages
### Directory (`/apps`)
- Header: title, subtitle, right-aligned search input.
- Featured hero card with gradient background + CTA buttons.
- Category tabs/pills: For You, Productivity, Business, Dev Tools.
- Two-column list of app rows with icon, badge, description, chevron.
Component breakdown:
- `HeroCard` for the featured gradient card.
- `PageHeader` for title + search.
- `CategoryTabs` for filters.
- `AppRow` for each app row card.

### App detail (`/apps/[slug]`)
- Top-left: icon, name, tagline.
- Top-right: Connect or Start chat button (derived from capabilities).
- Secondary CTA: Populate dummy data (links to admin dataset wizard).
- Hero preview region rendered from preview manifest.
- Overview and capabilities blocks.
- Information table: category, capabilities, website, version, privacy policy, terms.
- ChatGPT registration panel: MCP URL, auth type, icon URL, app identifier.
Component breakdown:
- `PreviewHero` for manifest-driven hero previews.
- `LinkButton` for primary call-to-action.

### Connection setup (`/apps/[slug]/connect`)
- Placeholder page for future auth/connect flows.

### Admin (`/admin`)
- App list + create form.
- App detail with links to contracts, datasets, registration bundle.
- Tool contract wizard (OpenAPI or custom schema).
- Dataset wizard with generation inputs + JSON editor.

## Testing strategy
- Smoke tests for shared utilities and server health check.

## Risks and open questions
- Preview manifest schema will expand for richer layouts.
- Long-term plan for app-specific theming.

## Data generation UX and safety notes
- Dataset wizard collects scenario, persona/company, scale, optional constraints, and optional deterministic seed.
- Generation uses the app's ToolContract schema (custom `entities` + fields) to keep outputs aligned with real-world shapes (e.g., Jira tickets/sprints, Salesforce accounts/opportunities).
- Guardrails: max record counts by scale, deterministic seed option, and avoid real PII (use synthetic data).

## Rollout/deployment notes
- Use seeded demo data to validate visuals during early iterations.
