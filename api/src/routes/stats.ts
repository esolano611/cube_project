import type { FastifyInstance } from 'fastify';
import { requireAuth } from '../lib/session.js';

export default async function statsRoutes(app: FastifyInstance): Promise<void> {
  app.get('/summary', async (request, reply) => {
    const auth = await requireAuth(app.prisma, request, reply);
    if (!auth) {
      return;
    }

    const [totalSolves, aggregate, lastSolve] = await Promise.all([
      app.prisma.solveRecord.count({ where: { userId: auth.user.id } }),
      app.prisma.solveRecord.aggregate({
        where: { userId: auth.user.id },
        _avg: { durationMs: true },
        _min: { durationMs: true },
      }),
      app.prisma.solveRecord.findFirst({
        where: { userId: auth.user.id },
        orderBy: { completedAt: 'desc' },
      }),
    ]);

    reply.send({
      summary: {
        totalSolves,
        bestTimeMs: aggregate._min.durationMs ?? null,
        averageTimeMs: aggregate._avg.durationMs !== null ? Math.round(aggregate._avg.durationMs) : null,
        lastSolveAt: lastSolve ? lastSolve.completedAt.toISOString() : null,
      },
    });
  });
}
