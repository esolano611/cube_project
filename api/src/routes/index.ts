import type { FastifyInstance } from 'fastify';
import accountRoutes from './account.js';
import authRoutes from './auth.js';
import cubeSessionRoutes from './cubeSessions.js';
import settingsRoutes from './settings.js';
import solveRecordRoutes from './solveRecords.js';
import statsRoutes from './stats.js';

export default async function registerRoutes(app: FastifyInstance): Promise<void> {
  app.register(authRoutes, { prefix: '/api/auth' });
  app.register(accountRoutes, { prefix: '/api/account' });
  app.register(settingsRoutes, { prefix: '/api/settings' });
  app.register(cubeSessionRoutes, { prefix: '/api/cube-sessions' });
  app.register(solveRecordRoutes, { prefix: '/api/solve-records' });
  app.register(statsRoutes, { prefix: '/api/stats' });
}
