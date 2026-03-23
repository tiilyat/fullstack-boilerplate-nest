import { registerAs } from '@nestjs/config';

export const appConfig = registerAs('app', () => ({
  port: parseInt(process.env.PORT ?? '8000', 10),
  databaseUrl: process.env.DATABASE_URL,
  cors: {
    allowOrigins:
      process.env.CORS_ALLOW_ORIGINS?.split(',').map((s) => s.trim()) ?? [],
  },
}));
