import type { PrismaClient } from '@prisma/client';
import cookie from '@fastify/cookie';
import cors from '@fastify/cors';
import Fastify from 'fastify';
import { env, getAllowedOrigins } from './config/env.js';
import { prisma as defaultPrisma } from './lib/prisma.js';
import registerRoutes from './routes/index.js';

interface BuildAppOptions {
  prisma?: PrismaClient;
  logger?: boolean;
}

export function buildApp(options: BuildAppOptions = {}) {
  const app = Fastify({ logger: options.logger ?? true });
  const prisma = options.prisma ?? defaultPrisma;
  const shouldDisconnectPrisma = !options.prisma;

  app.decorate('prisma', prisma);

  const allowedOrigins = getAllowedOrigins();

  app.register(cookie, {
    hook: 'onRequest',
  });

  app.register(cors, {
    credentials: true,
    origin: (origin, callback) => {
      if (!origin) {
        callback(null, true);
        return;
      }

      if (allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }

      callback(new Error('Origin not allowed by CORS'), false);
    },
  });

  app.get('/health', async () => ({
    ok: true,
    now: new Date().toISOString(),
    env: env.NODE_ENV,
  }));

  app.register(registerRoutes);

  app.setErrorHandler((error, request, reply) => {
    request.log.error(error);
    if (!reply.sent) {
      reply.code(500).send({
        error: 'Internal server error',
      });
    }
  });

  app.addHook('onClose', async () => {
    if (shouldDisconnectPrisma) {
      await prisma.$disconnect();
    }
  });

  return app;
}
