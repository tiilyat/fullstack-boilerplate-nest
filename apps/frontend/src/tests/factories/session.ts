import type { Session } from '#/lib/auth'

type SessionOverrides = {
  session?: Partial<Session['session']>
  user?: Partial<Session['user']>
}

const defaultSession: Session = {
  session: {
    id: 'test-session-id',
    token: 'test-session-token',
    userId: 'test-user-id',
    expiresAt: new Date('2027-01-01T00:00:00.000Z'),
    createdAt: new Date('2026-01-01T00:00:00.000Z'),
    updatedAt: new Date('2026-01-01T00:00:00.000Z'),
    ipAddress: '127.0.0.1',
    userAgent: 'vitest-browser',
  },
  user: {
    id: 'test-user-id',
    email: 'test@example.com',
    name: 'Test User',
    emailVerified: true,
    image: null,
    createdAt: new Date('2026-01-01T00:00:00.000Z'),
    updatedAt: new Date('2026-01-01T00:00:00.000Z'),
    role: 'user',
    banned: false,
    banReason: null,
    banExpires: null,
  },
}

export function createSession(overrides: SessionOverrides = {}): Session {
  return {
    session: {
      ...defaultSession.session,
      ...overrides.session,
    },
    user: {
      ...defaultSession.user,
      ...overrides.user,
    },
  }
}

export function createAdminSession(overrides: SessionOverrides = {}): Session {
  return createSession({
    session: overrides.session,
    user: {
      role: 'admin',
      ...overrides.user,
    },
  })
}
