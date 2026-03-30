# CLAUDE.md — Frontend

## Overview

React 19 SPA: Vite 7, TanStack Router (file-based routing), TanStack Query, Zustand, Tailwind CSS 4, shadcn/ui (base-nova style).

## Architecture

```
src/
├── routes/           # TanStack Router file-based routes (auto code-split)
├── components/       # UI: ui/ (shadcn), auth/, tasks/, layout components
├── hooks/            # Auth hooks + queries/ (TanStack Query hooks per feature)
├── stores/           # Zustand stores (UI state)
├── lib/              # Auth client, query client, API adapters, utils
├── utils/            # HTTP client with interceptors
├── types/            # Shared types (re-exports from generated OpenAPI)
└── tests/            # Test utilities, MSW mocks, factories
```

## Build & Run

```bash
pnpm dev              # Vite dev server on :3000
pnpm build            # Production build
pnpm preview          # Preview production build
```

## Testing

```bash
pnpm test             # All tests (unit + browser), bail on first failure
pnpm test:unit        # Unit tests only (Vitest, node environment)
pnpm test:browser     # Browser tests (Vitest + Playwright Chromium)
```

Test file naming:

- `*.unit.test.ts` — unit tests
- `*.browser.test.tsx` — browser tests (rendered in real Chromium)

Test infrastructure (`src/tests/`):

- `createTestApp()` — full router + query client in MemoryHistory for page-level tests
- `renderComponentTest()` — minimal wrapper for component-level tests
- `test-extend-msw.ts` — Vitest fixture that auto-starts/stops MSW worker per test
- `factories/session.ts` — `createSession()` / `createAdminSession()` helpers
- `mocks/handlers/` — MSW handlers for Better Auth endpoints

## Linting & Formatting

```bash
pnpm check            # Prettier --write + oxlint + eslint (full pipeline)
pnpm lint             # oxlint + eslint --fix
pnpm format           # Prettier --check only
```

## Environment

### `.env` (see `.env.sample`)

Required: `VITE_API_URL`

## Key Conventions

- **Routing**: file-based via TanStack Router; `routeTree.gen.ts` is auto-generated — never edit manually
- **Auth guard**: implemented in route `beforeLoad` on layout groups (`_auth.tsx`, `_dashboard.tsx`), not a global wrapper
- **Server state**: TanStack Query; mutations update cache via `setQueryData` (optimistic), not `invalidateQueries`
- **Client state**: Zustand only for UI state (auth form wizard); no Redux, no Context for data
- **UI components**: shadcn/ui in `components/ui/` — do not edit these files manually; use `pnpm dlx shadcn@latest add <component>`
- **Styling**: Tailwind CSS 4 (vite plugin), CSS variables, `cn()` from `#/lib/utils`
- **Animations**: `motion/react` (AnimatePresence + motion.div)
- **Forms**: `@tanstack/react-form` for complex forms; plain controlled inputs for simple flows
- **Toasts**: `sonner` via `<Toaster>` in root layout

## Common Workflows

### Generate API types from running backend

```bash
# API must be running at localhost:8000
pnpm generate:api-types
```

### Add a new route

1. Create file in `src/routes/` following TanStack Router naming conventions
2. Use `createFileRoute('/path')({ component })` export
3. `routeTree.gen.ts` regenerates automatically on dev server

### Add a new query hook

1. Create `src/hooks/queries/use-<name>.ts`
2. Use `useQuery` / `useMutation` from `@tanstack/react-query`
3. For mutations, update cache via `queryClient.setQueryData` in `onSuccess`

### Add a shadcn component

```bash
pnpm dlx shadcn@latest add <component-name>
```

Components land in `src/components/ui/`.
