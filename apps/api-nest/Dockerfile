FROM node:22-slim AS base
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN corepack enable

# ── Dependencies ──────────────────────────────
FROM base AS deps
WORKDIR /app
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/api-nest/package.json apps/api-nest/
RUN --mount=type=cache,target=/pnpm/store \
    pnpm install --frozen-lockfile --filter api-nest

# ── Build ─────────────────────────────────────
FROM deps AS build
WORKDIR /app
COPY apps/api-nest/ apps/api-nest/
RUN pnpm --filter api-nest exec prisma generate
RUN pnpm --filter api-nest run build

# ── Production ────────────────────────────────
FROM base AS runner
WORKDIR /app
ENV NODE_ENV=production

COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/apps/api-nest/node_modules ./apps/api-nest/node_modules
COPY --from=build /app/apps/api-nest/dist ./apps/api-nest/dist
COPY --from=build /app/apps/api-nest/generated ./apps/api-nest/generated
COPY --from=build /app/apps/api-nest/package.json ./apps/api-nest/

EXPOSE 8000
CMD ["node", "apps/api-nest/dist/main.js"]
