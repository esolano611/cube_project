import type { FastifyReply } from 'fastify';
import type { ZodTypeAny } from 'zod';

export function parseInput<TSchema extends ZodTypeAny>(
  schema: TSchema,
  input: unknown,
  reply: FastifyReply,
): ReturnType<TSchema['parse']> | null {
  const parsed = schema.safeParse(input);
  if (!parsed.success) {
    reply.code(400).send({
      error: 'Validation failed',
      details: parsed.error.flatten(),
    });
    return null;
  }
  return parsed.data as ReturnType<TSchema['parse']>;
}
