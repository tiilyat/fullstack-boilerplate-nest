# CLAUDE.md — Fullstack Boilerplate

## Overview

A modern fullstack TypeScript application built as a Turbo monorepo with:

- **Backend**: NestJS
- **Frontend**: React + Vite
- **Monorepo**: Turbo + pnpm workspaces

```
├── apps/
│   ├── api/    # Backend (NestJS)
│   └── frontend/    # Frontend (React + Vite)
```

## Setup & Run

**Prerequisites**: Node.js 20.19+ or 22.12+, pnpm 10.11.0

```bash
# Install dependencies
pnpm install

# Set up environment files
cp apps/api/.env.example apps/api/.env
# Edit apps/api/.env with your values (BETTER_AUTH_SECRET, etc.)

# Run dev servers (both API and web)
pnpm dev

# Build all apps
pnpm build

# Run API only
cd apps/api && pnpm dev

# Run web only
cd apps/web && pnpm dev
```

### Before Committing

```bash
pnpm lint
pnpm type-check
```

## References

- See `apps/api/CLAUDE.md` for NestJS backend details
- See `apps/frontned/CLAUDE.md` for frontend-specific details
