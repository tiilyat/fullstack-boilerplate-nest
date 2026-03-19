import { betterAuth } from 'better-auth';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import { openAPI } from 'better-auth/plugins';
import type { PrismaService } from '../prisma.service';
import type { AppConfig } from '../config/app.config';

export function createAuth(prisma: PrismaService, config: AppConfig) {
  return betterAuth({
    secret: config.betterAuth.secret,
    baseURL: config.betterAuth.url,
    trustedOrigins: config.betterAuth.trustedOrigins,
    database: prismaAdapter(prisma, {
      provider: 'postgresql',
    }),
    emailAndPassword: {
      enabled: true,
    },
    plugins: [
      // docs will be available at /api/auth/reference
      openAPI(),
    ],
  });
}

export type Auth = ReturnType<typeof createAuth>;
