process.loadEnvFile();

import { betterAuth } from 'better-auth';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import { emailOTP, openAPI } from 'better-auth/plugins';
import { PrismaClient } from '../../generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { createTransport } from 'nodemailer';

const smtpPort = parseInt(process.env.SMTP_PORT ?? '1025', 10);

const transporter = createTransport({
  host: process.env.SMTP_HOST || 'localhost',
  port: smtpPort,
  secure: smtpPort === 465,
  ...(process.env.SMTP_USER && {
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  }),
});

export const auth = betterAuth({
  secret: process.env.BETTER_AUTH_SECRET!,
  baseURL: process.env.BETTER_AUTH_URL,
  trustedOrigins:
    process.env.BETTER_AUTH_TRUSTED_ORIGINS?.split(',').map((s) => s.trim()) ??
    [],
  database: prismaAdapter(
    new PrismaClient({
      adapter: new PrismaPg({
        connectionString: process.env.DATABASE_URL!,
      }),
    }),
    {
      provider: 'postgresql',
    },
  ),
  emailAndPassword: {
    enabled: true,
  },
  rateLimit: {
    enabled: true,
    storage: 'database',
    customRules: {
      '/api/auth/sign-in/email': { window: 60, max: 5 },
      '/api/auth/sign-up/email': { window: 60, max: 3 },
      '/api/auth/email-otp/send-verification-otp': { window: 60, max: 3 },
    },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 days
    updateAge: 60 * 60 * 24, // refresh every 24 hours
  },
  advanced: {
    useSecureCookies: process.env.BETTER_AUTH_URL?.startsWith('https') ?? false,
    ipAddress: {
      ipAddressHeaders: ['x-forwarded-for', 'x-real-ip'],
    },
  },
  plugins: [
    // docs will be available at /api/auth/reference
    openAPI(),
    emailOTP({
      sendVerificationOTP: async ({ email, otp }) => {
        await transporter.sendMail({
          from: process.env.SMTP_FROM || 'noreply@app.local',
          to: email,
          subject: 'Код подтверждения',
          text: `Ваш код: ${otp}`,
        });
      },
    }),
  ],
});
