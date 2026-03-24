# CLAUDE.md

## Project Overview

Fullstack monorepo: NestJS API + React (TanStack Router) frontend, managed by Turborepo and pnpm workspaces.

## Architecture

```
apps/
├── api/              # NestJS backend (Prisma, PostgreSQL, better-auth)
├── frontend/         # React 19 + Vite + TailwindCSS 4 + shadcn
```

Root-level:

- `turbo.json` — task pipeline (dev, build, lint, type-check, test)
- `docker-compose.yml` — PostgreSQL, MailHog, API, frontend
- `.husky/pre-commit` — runs `pnpm lint` and `pnpm type-check`

## Build & Run

```bash
# Install dependencies
pnpm install

# Start all apps in dev mode (API :8000, frontend :3000)
pnpm dev

# Production build
pnpm build

# Docker (PostgreSQL + MailHog + API + frontend)
docker compose up -d
```

## Linting & Formatting

```bash
# From root — runs lint in all apps via Turbo
pnpm lint
pnpm type-check
```

## Key Conventions

- **Monorepo packages** are in `apps/*`; cross-references use `workspace:*` protocol
