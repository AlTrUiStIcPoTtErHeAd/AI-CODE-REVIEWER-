import { z } from 'zod';

export const aiDetectionSchema = z.object({
  body: z.object({
    code: z.string().min(1, 'Code is required'),
    repositoryId: z.string().optional(),
  }),
});
