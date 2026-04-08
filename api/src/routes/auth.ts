import { Prisma } from '@prisma/client';
import argon2 from 'argon2';
import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { parseInput } from '../lib/http.js';
import { clearSession, getAuthContext, issueSession } from '../lib/session.js';
import { hashToken, normalizeEmail } from '../lib/security.js';
import { env } from '../config/env.js';

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(128),
  displayName: z.string().trim().min(2).max(64).optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(128),
});

export default async function authRoutes(app: FastifyInstance): Promise<void> {
  app.post('/register', async (request, reply) => {
    const payload = parseInput(registerSchema, request.body, reply);
    if (!payload) {
      return;
    }

    const email = normalizeEmail(payload.email);
    const displayName = payload.displayName ?? email.split('@')[0] ?? 'Cube Solver';
    const passwordHash = await argon2.hash(payload.password, { type: argon2.argon2id });

    try {
      const user = await app.prisma.$transaction(async (tx) => {
        const createdUser = await tx.user.create({
          data: {
            email,
            displayName,
            lastLoginAt: new Date(),
          },
        });

        await tx.userCredential.create({
          data: {
            userId: createdUser.id,
            passwordHash,
          },
        });

        await tx.userSettings.create({
          data: {
            userId: createdUser.id,
          },
        });

        return createdUser;
      });

      await issueSession(app.prisma, request, reply, user.id);

      reply.code(201).send({
        user: {
          id: user.id,
          email: user.email,
          displayName: user.displayName,
        },
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        reply.code(409).send({ error: 'Email already in use' });
        return;
      }
      throw error;
    }
  });

  app.post('/login', async (request, reply) => {
    const payload = parseInput(loginSchema, request.body, reply);
    if (!payload) {
      return;
    }

    const email = normalizeEmail(payload.email);
    const user = await app.prisma.user.findUnique({
      where: { email },
      include: { credentials: true },
    });

    if (!user || !user.credentials) {
      reply.code(401).send({ error: 'Invalid email or password' });
      return;
    }

    const validPassword = await argon2.verify(user.credentials.passwordHash, payload.password);
    if (!validPassword) {
      reply.code(401).send({ error: 'Invalid email or password' });
      return;
    }

    await app.prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    await issueSession(app.prisma, request, reply, user.id);

    reply.send({
      user: {
        id: user.id,
        email: user.email,
        displayName: user.displayName,
      },
    });
  });

  app.post('/logout', async (request, reply) => {
    const rawToken = request.cookies?.[env.SESSION_COOKIE_NAME];
    if (rawToken) {
      const tokenHash = hashToken(rawToken);
      await app.prisma.authSession.updateMany({
        where: {
          tokenHash,
          revokedAt: null,
        },
        data: {
          revokedAt: new Date(),
        },
      });
    }

    clearSession(reply);
    reply.send({ ok: true });
  });

  app.get('/me', async (request, reply) => {
    const context = await getAuthContext(app.prisma, request);
    if (!context) {
      reply.code(401).send({ error: 'Unauthorized' });
      return;
    }

    reply.send({ user: context.user });
  });
}
