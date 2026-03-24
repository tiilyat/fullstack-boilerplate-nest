# CLAUDE.md — API

## Overview

NestJS 11 backend: Prisma ORM (multi-file schema) + PostgreSQL, Better Auth via `@thallesp/nestjs-better-auth`, Swagger docs, nestjs-pino logging.

## Architecture

```
src/
├── common/           # Shared infrastructure (filters, DTOs, middleware, utils)
├── config/           # App config + env validation
├── lib/              # Better Auth instance
├── health/           # Health check module
├── tasks/            # Reference CRUD module (Controller → Service → Repository)
├── prisma.service.ts # Global PrismaClient wrapper
└── main.ts           # Bootstrap

prisma/               # Multi-file schema (schema.prisma + auth.prisma) + migrations
generated/prisma/     # Generated Prisma client
```

## Build & Run

```bash
pnpm dev              # nest start --watch
pnpm build            # nest build
pnpm start:prod       # node dist/main
```

## Testing

```bash
pnpm test             # Jest unit tests
pnpm test:watch       # Watch mode
pnpm test:cov         # With coverage
pnpm test:e2e         # E2E tests (jest --config ./test/jest-e2e.json)
```

Test file naming: `*.spec.ts` (co-located with source files).

## Linting & Formatting

```bash
pnpm lint             # ESLint --fix
pnpm format           # Prettier --write
```

## Environment

### `.env` (see `.env.example`)

Required: `PORT`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `BETTER_AUTH_TRUSTED_ORIGINS`, `DATABASE_URL`, `CORS_ALLOW_ORIGINS`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_FROM`

Optional: `SMTP_USER`, `SMTP_PASS`

## Key Conventions

- **Module structure**: Controller → Service → Repository → PrismaService
  - Controller: HTTP layer, validation (`@Body`, `@Param`, `@Query`), Swagger decorators, auth via `@Session()`
  - Service: business logic, throws `NotFoundException` etc.
  - Repository: Prisma queries only, returns entity instances via `new Entity(row)`
- **Auth**: `@thallesp/nestjs-better-auth` protects all routes by default
  - `@AllowAnonymous()` — make a route public
  - `@OptionalAuth()` — auth is optional
  - `@Session() session: UserSession` — get current user
- **Entities**: constructor takes `Partial<T>` via `Object.assign`; `@Exclude()` hides fields from response (global `ClassSerializerInterceptor`)
- **Soft delete**: models with `deletedAt` column; repository `delete()` sets `deletedAt = new Date()`; all find/count queries filter `deletedAt: null`
- **Pagination**: `PaginationQueryDto` + `paginate()` utility; Swagger types via `createPaginatedResponseType(Entity)`
- **Error handling**: global `AllExceptionsFilter` maps Prisma errors (P2002→409, P2025→404, P2003/P2014→400) to uniform `{ statusCode, message, error, timestamp, path }`
- **Transactions**: `this.prisma.transaction(async (tx) => { ... })` with `PrismaTransaction` type
- **Config**: `ConfigModule` global + `registerAs` namespaces; env validated with `class-validator` at startup
- **Logging**: nestjs-pino — pino-pretty in dev, JSON in prod; request ID auto-attached via middleware
- **Multi-file Prisma schema**: app models in `schema.prisma`, auth models in `auth.prisma`, merged via `prisma.config.ts` with `schema: 'prisma/'`
- **PrismaModule is global** — no need to import it in feature modules
- **Body parsing disabled** at NestFactory level (`bodyParser: false`) — Better Auth needs raw request access

## Common Workflows

### Add a new module

1. Create `src/<name>/` with `<name>.module.ts`, `<name>.controller.ts`, `<name>.service.ts`, `<name>.repository.ts`
2. Add DTOs in `src/<name>/dto/` with `class-validator` decorators
3. Add entity in `src/<name>/entities/` with `@Exclude()` on sensitive fields; constructor: `Object.assign(this, partial)`
4. Add `deletedAt: null` filter to all find/count queries if model uses soft delete
5. Add list endpoint with `PaginationQueryDto` + `paginate()`
6. Import module in `app.module.ts`

### Generate Better Auth Prisma schema

```bash
pnpm generate:auth-schema
```

### Prisma workflow

```bash
pnpm dlx prisma migrate dev --name <migration_name>   # Create migration
pnpm dlx prisma generate                               # Regenerate client
```
