import { describe, expect, it } from 'vitest';
import { buildApp } from '../src/app.js';

const SOLVED_STATE = {
  U: Array(9).fill('W'),
  R: Array(9).fill('R'),
  F: Array(9).fill('G'),
  D: Array(9).fill('Y'),
  L: Array(9).fill('O'),
  B: Array(9).fill('B'),
};

function createPrismaMock() {
  let idCounter = 0;
  const db = {
    users: [],
    userCredentials: [],
    userSettings: [],
    authSessions: [],
    cubeSessions: [],
    solveRecords: [],
  };

  const now = () => new Date();
  const nextId = () => `id_${++idCounter}`;
  const clone = (value) => structuredClone(value);

  const prisma = {
    user: {
      async create({ data }) {
        const user = {
          id: nextId(),
          email: data.email,
          displayName: data.displayName,
          createdAt: now(),
          updatedAt: now(),
          lastLoginAt: data.lastLoginAt ?? null,
        };
        db.users.push(user);
        return clone(user);
      },
      async findUnique({ where, include }) {
        const user = db.users.find((entry) => {
          if (where.id) return entry.id === where.id;
          if (where.email) return entry.email === where.email;
          return false;
        });
        if (!user) return null;
        if (include?.credentials) {
          const credentials = db.userCredentials.find((entry) => entry.userId === user.id) ?? null;
          return clone({ ...user, credentials });
        }
        return clone(user);
      },
      async update({ where, data }) {
        const user = db.users.find((entry) => entry.id === where.id);
        if (!user) throw new Error('User not found');
        Object.assign(user, data, { updatedAt: now() });
        return clone(user);
      },
    },
    userCredential: {
      async create({ data }) {
        const credential = {
          userId: data.userId,
          passwordHash: data.passwordHash,
          passwordUpdatedAt: now(),
        };
        db.userCredentials.push(credential);
        return clone(credential);
      },
    },
    userSettings: {
      async create({ data }) {
        const settings = {
          userId: data.userId,
          notationPreference: data.notationPreference ?? 'standard',
          theme: data.theme ?? 'system',
          soundEnabled: data.soundEnabled ?? true,
          createdAt: now(),
          updatedAt: now(),
        };
        db.userSettings.push(settings);
        return clone(settings);
      },
      async upsert({ where, create, update }) {
        let settings = db.userSettings.find((entry) => entry.userId === where.userId);
        if (!settings) {
          settings = {
            userId: create.userId,
            notationPreference: create.notationPreference ?? 'standard',
            theme: create.theme ?? 'system',
            soundEnabled: create.soundEnabled ?? true,
            createdAt: now(),
            updatedAt: now(),
          };
          db.userSettings.push(settings);
          return clone(settings);
        }

        Object.assign(settings, update, { updatedAt: now() });
        return clone(settings);
      },
    },
    authSession: {
      async create({ data }) {
        const session = {
          id: nextId(),
          userId: data.userId,
          tokenHash: data.tokenHash,
          expiresAt: data.expiresAt,
          createdAt: now(),
          lastSeenAt: null,
          revokedAt: null,
          userAgent: data.userAgent ?? null,
          ipAddress: data.ipAddress ?? null,
        };
        db.authSessions.push(session);
        return clone(session);
      },
      async findFirst({ where, include }) {
        const session = db.authSessions.find((entry) => {
          if (where.tokenHash && entry.tokenHash !== where.tokenHash) return false;
          if (where.revokedAt === null && entry.revokedAt !== null) return false;
          return true;
        });
        if (!session) return null;
        if (include?.user) {
          const user = db.users.find((entry) => entry.id === session.userId);
          return clone({ ...session, user });
        }
        return clone(session);
      },
      async update({ where, data }) {
        const session = db.authSessions.find((entry) => entry.id === where.id);
        if (!session) throw new Error('Session not found');
        Object.assign(session, data);
        return clone(session);
      },
      async updateMany({ where, data }) {
        let count = 0;
        for (const session of db.authSessions) {
          if (where.tokenHash && session.tokenHash !== where.tokenHash) continue;
          if (where.revokedAt === null && session.revokedAt !== null) continue;
          Object.assign(session, data);
          count += 1;
        }
        return { count };
      },
    },
    cubeSession: {
      async create({ data }) {
        const session = {
          id: nextId(),
          userId: data.userId,
          title: data.title ?? null,
          status: data.status ?? 'in_progress',
          cubeState: data.cubeState,
          moveHistory: data.moveHistory,
          scramble: data.scramble,
          timerMs: data.timerMs ?? 0,
          startedAt: now(),
          updatedAt: now(),
          completedAt: data.completedAt ?? null,
        };
        db.cubeSessions.push(session);
        return clone(session);
      },
      async findMany({ where, orderBy, take }) {
        let sessions = db.cubeSessions.filter((entry) => {
          if (where.userId && entry.userId !== where.userId) return false;
          if (where.status && entry.status !== where.status) return false;
          return true;
        });

        if (orderBy?.updatedAt === 'desc') {
          sessions = sessions.sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
        }

        return clone(sessions.slice(0, take ?? sessions.length));
      },
      async findFirst({ where }) {
        const session = db.cubeSessions.find((entry) => {
          if (where.id && entry.id !== where.id) return false;
          if (where.userId && entry.userId !== where.userId) return false;
          return true;
        });
        return session ? clone(session) : null;
      },
      async update({ where, data }) {
        const session = db.cubeSessions.find((entry) => entry.id === where.id);
        if (!session) throw new Error('Session not found');
        Object.assign(session, data, { updatedAt: now() });
        return clone(session);
      },
    },
    solveRecord: {
      async upsert({ where, create, update }) {
        let record = db.solveRecords.find((entry) => entry.sourceSessionId === where.sourceSessionId);
        if (!record) {
          record = {
            id: nextId(),
            userId: create.userId,
            sourceSessionId: create.sourceSessionId ?? null,
            mode: create.mode,
            durationMs: create.durationMs,
            moveCount: create.moveCount,
            scramble: create.scramble,
            solution: create.solution,
            completedAt: create.completedAt ?? now(),
          };
          db.solveRecords.push(record);
          return clone(record);
        }

        Object.assign(record, update);
        return clone(record);
      },
      async findMany({ where, orderBy, take }) {
        let records = db.solveRecords.filter((entry) => entry.userId === where.userId);
        if (orderBy?.completedAt === 'desc') {
          records = records.sort((a, b) => b.completedAt.getTime() - a.completedAt.getTime());
        }
        return clone(records.slice(0, take ?? records.length));
      },
      async count({ where }) {
        return db.solveRecords.filter((entry) => entry.userId === where.userId).length;
      },
      async aggregate({ where }) {
        const records = db.solveRecords.filter((entry) => entry.userId === where.userId);
        if (records.length === 0) {
          return {
            _avg: { durationMs: null },
            _min: { durationMs: null },
          };
        }

        const durations = records.map((entry) => entry.durationMs);
        const sum = durations.reduce((acc, value) => acc + value, 0);
        return {
          _avg: { durationMs: sum / durations.length },
          _min: { durationMs: Math.min(...durations) },
        };
      },
      async findFirst({ where, orderBy }) {
        let records = db.solveRecords.filter((entry) => entry.userId === where.userId);
        if (orderBy?.completedAt === 'desc') {
          records = records.sort((a, b) => b.completedAt.getTime() - a.completedAt.getTime());
        }
        return records[0] ? clone(records[0]) : null;
      },
    },
    async $transaction(callback) {
      return callback(prisma);
    },
    async $disconnect() {},
  };

  return prisma;
}

describe('API routes', () => {
  it('supports register, me, and logout flows', async () => {
    const prisma = createPrismaMock();
    const app = buildApp({ prisma: prisma as never, logger: false });
    await app.ready();

    const registerResponse = await app.inject({
      method: 'POST',
      url: '/api/auth/register',
      payload: {
        email: 'solver@example.com',
        password: 'password123',
        displayName: 'Cube Hero',
      },
    });

    expect(registerResponse.statusCode).toBe(201);
    const cookie = registerResponse.cookies.find((entry) => entry.name === 'sid');
    expect(cookie?.value).toBeTruthy();

    const meResponse = await app.inject({
      method: 'GET',
      url: '/api/auth/me',
      cookies: { sid: cookie.value },
    });
    expect(meResponse.statusCode).toBe(200);
    expect(meResponse.json().user.email).toBe('solver@example.com');

    const logoutResponse = await app.inject({
      method: 'POST',
      url: '/api/auth/logout',
      cookies: { sid: cookie.value },
    });
    expect(logoutResponse.statusCode).toBe(200);

    const unauthorizedResponse = await app.inject({
      method: 'GET',
      url: '/api/auth/me',
      cookies: { sid: cookie.value },
    });
    expect(unauthorizedResponse.statusCode).toBe(401);

    await app.close();
  });

  it('stores a session, completes a solve, and returns summary stats', async () => {
    const prisma = createPrismaMock();
    const app = buildApp({ prisma: prisma as never, logger: false });
    await app.ready();

    const registerResponse = await app.inject({
      method: 'POST',
      url: '/api/auth/register',
      payload: {
        email: 'speedcubing@example.com',
        password: 'password123',
        displayName: 'Speed Cuber',
      },
    });

    const cookie = registerResponse.cookies.find((entry) => entry.name === 'sid');
    expect(cookie?.value).toBeTruthy();

    const createSessionResponse = await app.inject({
      method: 'POST',
      url: '/api/cube-sessions',
      cookies: { sid: cookie.value },
      payload: {
        title: 'Practice',
        status: 'in_progress',
        cubeState: SOLVED_STATE,
        moveHistory: ['R', 'U', "R'"],
        scramble: ['R', 'U'],
        timerMs: 18234,
      },
    });

    expect(createSessionResponse.statusCode).toBe(201);
    const createdSessionId = createSessionResponse.json().session.id;

    const completeResponse = await app.inject({
      method: 'POST',
      url: `/api/cube-sessions/${createdSessionId}/complete`,
      cookies: { sid: cookie.value },
      payload: {
        durationMs: 18234,
        moveCount: 3,
        mode: 'practice',
      },
    });
    expect(completeResponse.statusCode).toBe(200);

    const historyResponse = await app.inject({
      method: 'GET',
      url: '/api/solve-records?limit=10',
      cookies: { sid: cookie.value },
    });
    expect(historyResponse.statusCode).toBe(200);
    expect(historyResponse.json().solveRecords.length).toBe(1);

    const statsResponse = await app.inject({
      method: 'GET',
      url: '/api/stats/summary',
      cookies: { sid: cookie.value },
    });
    expect(statsResponse.statusCode).toBe(200);
    expect(statsResponse.json().summary.totalSolves).toBe(1);
    expect(statsResponse.json().summary.bestTimeMs).toBe(18234);

    await app.close();
  });
});
