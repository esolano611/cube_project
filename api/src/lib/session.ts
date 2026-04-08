import type { AuthSession, PrismaClient, User } from '@prisma/client';
import type { FastifyReply, FastifyRequest } from 'fastify';
import { env } from '../config/env.js';
import { createSessionToken, hashToken } from './security.js';
import type { SessionUser } from '../types/contracts.js';

const SESSION_MAX_AGE_SECONDS = env.SESSION_TTL_DAYS * 24 * 60 * 60;

export interface AuthContext {
  sessionId: string;
  user: SessionUser;
}

function mapSessionUser(user: User): SessionUser {
  return {
    id: user.id,
    email: user.email,
    displayName: user.displayName,
  };
}

function sessionCookieOptions() {
  return {
    path: '/',
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: env.NODE_ENV === 'production',
    maxAge: SESSION_MAX_AGE_SECONDS,
  };
}

function getClientIp(request: FastifyRequest): string | null {
  const forwarded = request.headers['x-forwarded-for'];
  if (typeof forwarded === 'string') {
    return forwarded.split(',')[0]?.trim() ?? null;
  }
  return request.ip ?? null;
}

export async function issueSession(
  prisma: PrismaClient,
  request: FastifyRequest,
  reply: FastifyReply,
  userId: string,
): Promise<void> {
  const rawToken = createSessionToken();
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + SESSION_MAX_AGE_SECONDS * 1000);

  await prisma.authSession.create({
    data: {
      userId,
      tokenHash,
      expiresAt,
      userAgent: request.headers['user-agent'] ?? null,
      ipAddress: getClientIp(request),
    },
  });

  reply.setCookie(env.SESSION_COOKIE_NAME, rawToken, sessionCookieOptions());
}

export function clearSession(reply: FastifyReply): void {
  reply.clearCookie(env.SESSION_COOKIE_NAME, {
    path: '/',
    sameSite: 'lax',
    secure: env.NODE_ENV === 'production',
  });
}

function isSessionValid(session: AuthSession): boolean {
  if (session.revokedAt) {
    return false;
  }
  return session.expiresAt.getTime() > Date.now();
}

export async function getAuthContext(
  prisma: PrismaClient,
  request: FastifyRequest,
): Promise<AuthContext | null> {
  const rawToken = request.cookies?.[env.SESSION_COOKIE_NAME];
  if (!rawToken) {
    return null;
  }

  const tokenHash = hashToken(rawToken);
  const session = await prisma.authSession.findFirst({
    where: {
      tokenHash,
    },
    include: {
      user: true,
    },
  });

  if (!session || !isSessionValid(session)) {
    return null;
  }

  await prisma.authSession
    .update({
      where: { id: session.id },
      data: { lastSeenAt: new Date() },
    })
    .catch(() => undefined);

  return {
    sessionId: session.id,
    user: mapSessionUser(session.user),
  };
}

export async function requireAuth(
  prisma: PrismaClient,
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<AuthContext | null> {
  const context = await getAuthContext(prisma, request);
  if (!context) {
    reply.code(401).send({ error: 'Unauthorized' });
    return null;
  }
  return context;
}
