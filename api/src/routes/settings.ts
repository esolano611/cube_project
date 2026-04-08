import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { parseInput } from '../lib/http.js';
import { requireAuth } from '../lib/session.js';

const updateSettingsSchema = z.object({
  notationPreference: z.string().trim().min(2).max(32).optional(),
  theme: z.enum(['system', 'light', 'dark']).optional(),
  soundEnabled: z.boolean().optional(),
});

export default async function settingsRoutes(app: FastifyInstance): Promise<void> {
  app.get('/', async (request, reply) => {
    const auth = await requireAuth(app.prisma, request, reply);
    if (!auth) {
      return;
    }

    const settings = await app.prisma.userSettings.upsert({
      where: { userId: auth.user.id },
      update: {},
      create: { userId: auth.user.id },
    });

    reply.send({ settings });
  });

  app.patch('/', async (request, reply) => {
    const auth = await requireAuth(app.prisma, request, reply);
    if (!auth) {
      return;
    }

    const payload = parseInput(updateSettingsSchema, request.body, reply);
    if (!payload) {
      return;
    }

    if (Object.keys(payload).length === 0) {
      reply.code(400).send({ error: 'At least one setting is required' });
      return;
    }

    const settings = await app.prisma.userSettings.upsert({
      where: { userId: auth.user.id },
      create: {
        userId: auth.user.id,
        ...payload,
      },
      update: payload,
    });

    reply.send({ settings });
  });
}
