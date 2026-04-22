import { z } from 'zod';

export const securityScanSchema = z.object({
  body: z.object({
    code: z.string().min(1, 'Code is required'),
    repositoryId: z.string().optional(),
    fileName: z.string().optional(),
  }),
});
