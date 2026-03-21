import { betterAuth } from 'better-auth';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import { emailOTP, openAPI } from 'better-auth/plugins';
import { createTransport } from 'nodemailer';
import type { PrismaService } from '../prisma.service';
import type { AppConfig } from '../config/app.config';

export function createAuth(prisma: PrismaService, config: AppConfig) {
  const smtpPort = config.smtp.port;
  const transporter = createTransport({
    host: config.smtp.host,
    port: smtpPort,
    secure: smtpPort === 465,
    ...(config.smtp.user && {
      auth: {
        user: config.smtp.user,
        pass: config.smtp.pass,
      },
    }),
  });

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
      useSecureCookies: config.betterAuth.url?.startsWith('https') ?? false,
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
            from: config.smtp.from,
            to: email,
            subject: 'Код подтверждения',
            text: `Ваш код: ${otp}`,
          });
        },
      }),
    ],
  });
}

export type Auth = ReturnType<typeof createAuth>;
