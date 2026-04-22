import { z } from 'zod';

export const connectGitHubSchema = z.object({
  body: z.object({
    githubUrl: z.string().url('Invalid GitHub URL'),
    visibility: z.enum(['PUBLIC', 'PRIVATE']).optional(),
  }),
});

export const updateVisibilitySchema = z.object({
  body: z.object({
    visibility: z.enum(['PUBLIC', 'PRIVATE']),
  }),
});

export const updateTagsSchema = z.object({
  body: z.object({
    tags: z.array(z.string()),
  }),
});
