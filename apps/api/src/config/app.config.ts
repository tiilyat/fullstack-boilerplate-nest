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
  smtp: {
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT ?? '1025', 10),
    from: process.env.SMTP_FROM ?? 'noreply@app.local',
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
}));

export type AppConfig = ReturnType<typeof appConfig>;
