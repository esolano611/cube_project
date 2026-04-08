import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { parseInput } from '../lib/http.js';
import { requireAuth } from '../lib/session.js';

const updateAccountSchema = z.object({
  displayName: z.string().trim().min(2).max(64),
});

export default async function accountRoutes(app: FastifyInstance): Promise<void> {
  app.patch('/', async (request, reply) => {
    const auth = await requireAuth(app.prisma, request, reply);
    if (!auth) {
      return;
    }

    const payload = parseInput(updateAccountSchema, request.body, reply);
    if (!payload) {
      return;
    }

    const user = await app.prisma.user.update({
      where: { id: auth.user.id },
      data: {
        displayName: payload.displayName,
      },
    });

    reply.send({
      user: {
        id: user.id,
        email: user.email,
        displayName: user.displayName,
      },
    });
  });
}
