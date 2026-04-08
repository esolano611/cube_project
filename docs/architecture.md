# Architecture Overview

## Frontend

- `dictators-website/` is the active client.
- React Router routes:
  - `/` landing
  - `/simulator` cube simulator
  - `/login` / `/signup` account auth pages
  - `/solves` completed solve history
  - `/stats` personal summary stats
- `AuthProvider` bootstraps session state via `GET /api/auth/me`.
- Simulator autosaves progress to `cube_sessions` and can resume latest in-progress session.

## API

- `api/` runs Fastify + Prisma against PostgreSQL.
- Session model:
  - secure cookie (`sid`) stored in browser
  - hashed token stored in `auth_sessions`
- Credentials model:
  - password hashes only (Argon2id) in `user_credentials`
  - no raw secrets stored in the database

## Data Model

- `users`
- `user_credentials`
- `auth_sessions`
- `user_settings`
- `cube_sessions`
- `solve_records`

Cube payloads (`cube_state_json`, `move_history_json`, `scramble_json`, `solution_json`) use JSONB to avoid forcing a premature normalization of simulator state.

## Out of Scope (Current Phase)

- OAuth providers
- email verification/reset
- public profiles
- leaderboards/social sharing
- coach-mode deep analytics
