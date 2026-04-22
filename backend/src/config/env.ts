import { z } from 'zod';
import { logger } from '../utils/logger';

const envSchema = z.object({
  PORT: z.coerce.number().optional(),
  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),
  JWT_SECRET: z.string().min(1, 'JWT_SECRET is required'),
  JWT_REFRESH_SECRET: z.string().min(1, 'JWT_REFRESH_SECRET is required'),

  REDIS_URL: z.string().optional(),

  GROQ_API_KEY: z.string().optional(),
  GROQ_BASE_URL: z.string().optional(),
  GROQ_MODEL: z.string().optional(),

  OPENROUTER_API_KEY: z.string().optional(),
  OPENROUTER_BASE_URL: z.string().optional(),
  OPENROUTER_EMBEDDING_MODEL: z.string().optional(),

  PINECONE_API_KEY: z.string().optional(),
  PINECONE_INDEX: z.string().optional(),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const details = parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join(', ');
  throw new Error(`Invalid environment variables: ${details}`);
}

export const env = parsed.data;

// Optional integration warnings (non-fatal)
if (!env.PINECONE_API_KEY || !env.PINECONE_INDEX) {
  logger.warn('Pinecone disabled: missing API key or index');
}
if (!env.GROQ_API_KEY) {
  logger.warn('Groq disabled: missing API key');
}
if (!env.OPENROUTER_API_KEY) {
  logger.warn('OpenRouter disabled: missing API key');
}

