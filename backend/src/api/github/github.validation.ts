import { z } from 'zod';

export const connectGitHubSchema = z.object({
  body: z.object({
    code: z.string().min(1, 'OAuth code is required'),
  }),
});

export const webhookSchema = z.object({
  // Webhook body is dynamic but we can validate headers if needed via middleware
  body: z.any(),
});
