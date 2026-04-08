# The Dictators Rubik's App

This repo now includes:

- `dictators-website/`: active React + Vite frontend
- `api/`: Fastify + Prisma + PostgreSQL API for accounts and solve persistence
- `backend/`: C++ cube-engine/skeleton work (not part of auth/database runtime)
- `frontend/`: legacy prototype folder

## Quick Start

1. Install dependencies:

```bash
npm install
npm run setup
```

2. Configure API environment:

```bash
cp api/.env.example api/.env
```

3. Set a working Postgres `DATABASE_URL` inside `api/.env`.

4. Generate Prisma client and apply migrations:

```bash
npm --prefix api run prisma:generate
npm --prefix api run prisma:deploy
```

5. Start frontend + API together:

```bash
npm run dev
```

This starts:

- frontend: `http://localhost:5173`
- API: `http://localhost:4011`

## Key Scripts

```bash
# root workspace
npm run dev
npm run build
npm run test
npm run dev:api
npm run dev:frontend

# api only
npm --prefix api run prisma:generate
npm --prefix api run prisma:migrate
npm --prefix api run test
```

## Auth + Data Features (Phase 1)

- Email/password account signup/login/logout
- Cookie-session auth (`HttpOnly`, `SameSite=Lax`, secure in production)
- User settings (`notation`, `theme`, `sound`)
- In-progress cube sessions (resume support)
- Completed solve history
- Personal summary stats (total solves, best time, average, last solve)

## API Routes

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/me`
- `PATCH /api/account`
- `GET /api/settings`
- `PATCH /api/settings`
- `GET /api/cube-sessions`
- `POST /api/cube-sessions`
- `GET /api/cube-sessions/:id`
- `PATCH /api/cube-sessions/:id`
- `POST /api/cube-sessions/:id/complete`
- `GET /api/solve-records`
- `GET /api/stats/summary`
