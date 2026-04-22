import { z } from 'zod';

export const generateReviewSchema = z.object({
  body: z.object({
    code: z.string().min(1, 'Code is required'),
    mode: z.enum(['STUDENT', 'INTERVIEW', 'STARTUP', 'PRODUCTION', 'ENTERPRISE']),
    repositoryId: z.string().optional(),
    fileName: z.string().optional(),
  }),
});

export const reviewPrSchema = z.object({
  body: z.object({
    repositoryId: z.string().min(1),
    pullRequestId: z.number().int().positive(),
    mode: z.enum(['STUDENT', 'INTERVIEW', 'STARTUP', 'PRODUCTION', 'ENTERPRISE']),
  }),
});
