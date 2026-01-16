# Connector Hub — Working Agreements

## Working agreements
- Use `pnpm` only; keep a single lockfile at repo root.
- Keep code formatted; run `pnpm format` before pushing.
- Keep lint clean; run `pnpm lint` for any touched package.
- Keep tests green; run `pnpm test` for any touched package.
- Use type checks where available; run `pnpm typecheck` for any touched package.
- Keep commits small and descriptive; prefer Conventional Commits (`feat:`, `fix:`, `chore:`) and avoid `WIP`.
- Do not merge or ship without an up-to-date ExecPlan in `.agent/PLANS.md` for non-trivial work.

## Repo structure (planned)
```
/apps
  /web            # Web dashboard
  /server         # API + runtime
/packages
  /shared         # Shared types, schemas, utilities
  /ui             # Reusable UI components
  /tooling        # Config presets and dev utilities
/.agent           # Execution plans and notes
/docs             # Additional project docs
```

## ExecPlan requirement
- Any non-trivial work must start with an ExecPlan in `.agent/PLANS.md`.
- Keep the active ExecPlan updated as work proceeds (status, decisions, scope changes).

## Local dev commands (to be created)
- `pnpm install`
- `pnpm dev`
- `pnpm build`
- `pnpm test`
- `pnpm lint`
- `pnpm format`
- `pnpm typecheck`
- `pnpm clean`
