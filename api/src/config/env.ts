import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(4011),
  DATABASE_URL: z
    .string()
    .min(1)
    .default('postgresql://postgres:postgres@localhost:5432/rubiks_app?schema=public'),
  FRONTEND_ORIGIN: z.string().default('http://localhost:5173'),
  SESSION_COOKIE_NAME: z.string().default('sid'),
  SESSION_TTL_DAYS: z.coerce.number().int().positive().default(14),
});

export const env = envSchema.parse(process.env);

export function getAllowedOrigins(): string[] {
  return env.FRONTEND_ORIGIN.split(',').map((entry) => entry.trim()).filter(Boolean);
}
