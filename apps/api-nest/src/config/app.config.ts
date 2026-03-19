import { registerAs } from '@nestjs/config';

export const appConfig = registerAs('app', () => ({
  port: parseInt(process.env.PORT ?? '8000', 10),
  databaseUrl: process.env.DATABASE_URL,
  betterAuth: {
    secret: process.env.BETTER_AUTH_SECRET,
    url: process.env.BETTER_AUTH_URL,
    trustedOrigins:
      process.env.BETTER_AUTH_TRUSTED_ORIGINS?.split(',').map((s) =>
        s.trim(),
      ) ?? [],
  },
  cors: {
    allowOrigins:
      process.env.CORS_ALLOW_ORIGINS?.split(',').map((s) => s.trim()) ?? [],
  },
}));

export type AppConfig = ReturnType<typeof appConfig>;
